DROP TABLE IF EXISTS public.leaderboard CASCADE;
DROP TABLE IF EXISTS public.quiz_attempts CASCADE;
DROP TABLE IF EXISTS public.quiz_questions CASCADE;

-- 1. Quiz Questions Table
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.legal_categories(id),
  issue_id uuid references public.legal_issues(id),
  source_chunk_id uuid references public.legal_chunks(id),

  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text,
  option_d text,
  correct_option text not null check (correct_option in ('A','B','C','D')),

  explanation text,
  difficulty text not null default 'easy' check (difficulty in ('easy','medium','hard')),
  tags text[] not null default '{}',

  published_on date,
  is_active boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

CREATE INDEX IF NOT EXISTS quiz_questions_active_idx
  ON public.quiz_questions (is_active, published_on);

CREATE INDEX IF NOT EXISTS quiz_questions_scope_idx
  ON public.quiz_questions (category_id, issue_id);

CREATE INDEX IF NOT EXISTS quiz_questions_text_trgm_idx
  ON public.quiz_questions using gin (question_text gin_trgm_ops);

ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read active questions" ON public.quiz_questions
    FOR SELECT USING (is_active = true);

-- 2. Quiz Attempts Table
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  quiz_date date not null,
  question_id uuid not null references public.quiz_questions(id) on delete cascade,

  selected_option text not null check (selected_option in ('A','B','C','D')),
  is_correct boolean not null,
  points_awarded int not null default 0,

  answered_at timestamptz not null default now(),
  unique (user_id, quiz_date, question_id)
);

CREATE INDEX IF NOT EXISTS quiz_attempts_user_date_idx
  ON public.quiz_attempts (user_id, quiz_date);

CREATE INDEX IF NOT EXISTS quiz_attempts_date_idx
  ON public.quiz_attempts (quiz_date);

ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own attempts" ON public.quiz_attempts
    FOR SELECT USING (user_id = auth.uid());
-- Only edge function should insert properly via RPC

-- 3. Leaderboard Table
CREATE TABLE IF NOT EXISTS public.leaderboard (
  id uuid primary key default gen_random_uuid(),
  period text not null check (period in ('daily','weekly','all_time')),
  period_start date,
  user_id uuid not null references auth.users(id) on delete cascade,
  points int not null default 0,
  updated_at timestamptz not null default now(),
  unique (period, period_start, user_id)
);

CREATE INDEX IF NOT EXISTS leaderboard_period_points_idx
  ON public.leaderboard (period, period_start, points desc);

ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read leaderboards" ON public.leaderboard
    FOR SELECT USING (true);

-- 4. RPC for submitting quiz attempts
CREATE OR REPLACE FUNCTION public.submit_quiz_answers(
    p_quiz_date date,
    p_answers jsonb
) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid;
    v_answer record;
    v_is_correct boolean;
    v_points_awarded int;
    v_total_points int := 0;
    v_daily_bonus int := 0;
    v_question_count int;
    v_correct_count int := 0;
    
    v_week_start_local timestamp;
    v_isodow int;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    v_question_count := jsonb_array_length(p_answers);
    
    FOR v_answer IN SELECT * FROM jsonb_to_recordset(p_answers) AS x(question_id uuid, selected_option text)
    LOOP
        -- Check if attempt already exists
        IF EXISTS (SELECT 1 FROM public.quiz_attempts WHERE user_id = v_user_id AND quiz_date = p_quiz_date AND question_id = v_answer.question_id) THEN
            CONTINUE;
        END IF;

        -- Check correctness
        SELECT (correct_option = v_answer.selected_option) INTO v_is_correct
        FROM public.quiz_questions
        WHERE id = v_answer.question_id;

        IF v_is_correct THEN
            v_points_awarded := 1;
            v_correct_count := v_correct_count + 1;
        ELSE
            v_points_awarded := 0;
        END IF;

        INSERT INTO public.quiz_attempts(user_id, quiz_date, question_id, selected_option, is_correct, points_awarded)
        VALUES (v_user_id, p_quiz_date, v_answer.question_id, v_answer.selected_option, v_is_correct, v_points_awarded);

        v_total_points := v_total_points + v_points_awarded;
    END LOOP;

    -- Bonus if all correct and not 0 questions
    IF v_question_count > 0 AND v_correct_count = v_question_count THEN
        v_daily_bonus := 2;
        v_total_points := v_total_points + v_daily_bonus;
    END IF;

    -- Update Daily Leaderboard
    IF v_total_points > 0 THEN
        INSERT INTO public.leaderboard(period, period_start, user_id, points, updated_at)
        VALUES ('daily', p_quiz_date, v_user_id, v_total_points, now())
        ON CONFLICT (period, period_start, user_id)
        DO UPDATE SET points = leaderboard.points + excluded.points, updated_at = now();

        -- Update Weekly Leaderboard
        v_isodow := extract(isodow from (p_quiz_date::timestamp));
        v_week_start_local := p_quiz_date::timestamp - ((v_isodow - 1) * interval '1 day');

        INSERT INTO public.leaderboard(period, period_start, user_id, points, updated_at)
        VALUES ('weekly', v_week_start_local::date, v_user_id, v_total_points, now())
        ON CONFLICT (period, period_start, user_id)
        DO UPDATE SET points = leaderboard.points + excluded.points, updated_at = now();
        
        -- Update All Time
        INSERT INTO public.leaderboard(period, period_start, user_id, points, updated_at)
        VALUES ('all_time', null, v_user_id, v_total_points, now())
        ON CONFLICT (period, period_start, user_id)
        DO UPDATE SET points = leaderboard.points + excluded.points, updated_at = now();
    END IF;

    RETURN json_build_object(
        'total_earned', v_total_points,
        'bonus_awarded', v_daily_bonus,
        'correct_count', v_correct_count
    );
END;
$$;

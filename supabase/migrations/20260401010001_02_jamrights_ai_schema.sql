DROP TABLE IF EXISTS public.intent_transitions CASCADE;
DROP TABLE IF EXISTS public.unanswered_questions CASCADE;
DROP TABLE IF EXISTS public.qa_cache CASCADE;
DROP TABLE IF EXISTS public.prompt_events CASCADE;
DROP TABLE IF EXISTS public.user_plans CASCADE;
DROP TABLE IF EXISTS public.plans CASCADE;

-- 1. Plans Table
CREATE TABLE IF NOT EXISTS public.plans (
  plan_code text primary key check (plan_code in ('free','paid')),
  weekly_prompt_limit int not null,
  display_name text not null,
  created_at timestamptz not null default now()
);

-- Basic Plans
INSERT INTO public.plans(plan_code, weekly_prompt_limit, display_name)
VALUES
  ('free', 20, 'Free'),
  ('paid', 50, 'Paid')
ON CONFLICT (plan_code) DO UPDATE
SET weekly_prompt_limit = excluded.weekly_prompt_limit,
    display_name = excluded.display_name;

-- 2. User Plans
CREATE TABLE IF NOT EXISTS public.user_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan_code text not null references public.plans(plan_code),
  status text not null default 'active' check (status in ('active','canceled','past_due')),
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

CREATE INDEX IF NOT EXISTS user_plans_plan_idx
  ON public.user_plans (plan_code, status);

ALTER TABLE public.user_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own plan" ON public.user_plans
    FOR SELECT USING (auth.uid() = user_id);

-- 3. Prompt Events
CREATE TABLE IF NOT EXISTS public.prompt_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.legal_categories(id),
  issue_id uuid references public.legal_issues(id),

  -- Conversation/session
  session_id uuid not null,                -- client-generated per chat-open
  turn_index int not null default 0,       -- increment client-side or in RPC

  -- Input
  raw_text text not null,
  normalized_text text not null,
  pii_redacted boolean not null default false,

  -- Matching results (free tier)
  match_kind text,                         -- e.g. 'qa_cache','chunk','clarify','none'
  matched_qa_id uuid,
  matched_chunk_id uuid,
  match_score real,                        -- similarity score if available
  intent text,                             -- your internal intent label
  suggested_intents text[] not null default '{}',

  -- Billing/quotas
  points int not null default 1 check (points = 1),
  created_at timestamptz not null default now()
);

CREATE INDEX IF NOT EXISTS prompt_events_user_time_idx
  ON public.prompt_events (user_id, created_at desc);

CREATE INDEX IF NOT EXISTS prompt_events_issue_time_idx
  ON public.prompt_events (issue_id, created_at desc);

CREATE INDEX IF NOT EXISTS prompt_events_session_turn_idx
  ON public.prompt_events (session_id, turn_index);

ALTER TABLE public.prompt_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own prompt history" ON public.prompt_events
    FOR SELECT USING (auth.uid() = user_id);

-- 4. QA Cache
CREATE TABLE IF NOT EXISTS public.qa_cache (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.legal_issues(id) on delete cascade,

  display_question text not null,
  normalized_question text not null,
  answer text not null,
  source_chunk_id uuid references public.legal_chunks(id),
  source_notes jsonb,

  status text not null default 'approved' check (status in ('draft','approved','rejected')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  times_used int not null default 0,
  last_used_at timestamptz
);

CREATE INDEX IF NOT EXISTS qa_cache_issue_status_idx
  ON public.qa_cache (issue_id, status);

CREATE INDEX IF NOT EXISTS qa_cache_norm_trgm_idx
  ON public.qa_cache USING gin (normalized_question gin_trgm_ops);

CREATE INDEX IF NOT EXISTS qa_cache_times_used_idx
  ON public.qa_cache (times_used desc);

ALTER TABLE public.qa_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read approved cache" ON public.qa_cache
    FOR SELECT USING (status = 'approved');

-- 5. Unanswered Questions
CREATE TABLE IF NOT EXISTS public.unanswered_questions (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid references public.legal_issues(id) on delete set null,

  normalized_text text not null,
  example_texts jsonb not null default '[]'::jsonb,
  example_count int not null default 1,

  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),

  reason text,
  status text not null default 'open' check (status in ('open','in_review','resolved','ignored')),
  resolved_by uuid references auth.users(id),
  resolved_qa_id uuid references public.qa_cache(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS unanswered_issue_norm_unique
  ON public.unanswered_questions (issue_id, normalized_text);

CREATE INDEX IF NOT EXISTS unanswered_open_idx
  ON public.unanswered_questions (status, last_seen_at desc);

ALTER TABLE public.unanswered_questions ENABLE ROW LEVEL SECURITY;
-- Insert via edge function only

-- 6. Intent Transitions
CREATE TABLE IF NOT EXISTS public.intent_transitions (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid references public.legal_issues(id) on delete cascade,

  from_intent text not null,
  to_intent text not null,
  transition_count int not null default 0,
  last_seen_at timestamptz not null default now(),
  unique (issue_id, from_intent, to_intent)
);

CREATE INDEX IF NOT EXISTS intent_transitions_rank_idx
  ON public.intent_transitions (issue_id, from_intent, transition_count desc);

ALTER TABLE public.intent_transitions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read intent transitions" ON public.intent_transitions
    FOR SELECT USING (true);

-- 7. API RPC for Prompt Point Consumption
CREATE OR REPLACE FUNCTION public.consume_prompt_point(
  p_session_id uuid,
  p_category_slug text,
  p_issue_slug text,
  p_raw_text text,
  p_normalized_text text,
  p_pii_redacted boolean,
  p_match_kind text,
  p_matched_qa_id uuid,
  p_matched_chunk_id uuid,
  p_match_score real,
  p_intent text,
  p_suggested_intents text[]
)
RETURNS TABLE (
  allowed boolean,
  plan_code text,
  limit_weekly int,
  used_this_week int,
  remaining_this_week int,
  week_resets_at timestamptz,
  prompt_event_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_plan text;
  v_limit int;

  v_local_now timestamp;
  v_isodow int;
  v_week_start_local timestamp;
  v_week_start_utc timestamptz;
  v_week_end_utc timestamptz;

  v_used int;
  v_remaining int;

  v_category_id uuid;
  v_issue_id uuid;
  v_event_id uuid;
BEGIN
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  -- Plan lookup (default free)
  select coalesce(up.plan_code, 'free')
    into v_plan
  from public.user_plans up
  where up.user_id = v_user_id;

  select p.weekly_prompt_limit
    into v_limit
  from public.plans p
  where p.plan_code = v_plan;

  v_local_now := now() at time zone 'America/Jamaica';
  v_isodow := extract(isodow from v_local_now);

  v_week_start_local := date_trunc('day', v_local_now) - ((v_isodow - 1) * interval '1 day');
  v_week_start_utc := v_week_start_local at time zone 'America/Jamaica';
  v_week_end_utc := (v_week_start_local + interval '7 days') at time zone 'America/Jamaica';

  select coalesce(sum(points), 0)
    into v_used
  from public.prompt_events pe
  where pe.user_id = v_user_id
    and pe.created_at >= v_week_start_utc
    and pe.created_at < v_week_end_utc;

  v_remaining := greatest(v_limit - v_used, 0);

  if v_used >= v_limit then
    allowed := false;
    plan_code := v_plan;
    limit_weekly := v_limit;
    used_this_week := v_used;
    remaining_this_week := 0;
    week_resets_at := v_week_end_utc;
    prompt_event_id := null;
    return next;
    return;
  end if;

  select lc.id into v_category_id
  from public.legal_categories lc
  where lc.slug = p_category_slug and lc.is_active = true;

  select li.id into v_issue_id
  from public.legal_issues li
  where li.slug = p_issue_slug and li.is_active = true;

  insert into public.prompt_events(
    user_id, category_id, issue_id,
    session_id, raw_text, normalized_text, pii_redacted,
    match_kind, matched_qa_id, matched_chunk_id, match_score,
    intent, suggested_intents, points
  )
  values (
    v_user_id, v_category_id, v_issue_id,
    p_session_id, p_raw_text, p_normalized_text, p_pii_redacted,
    p_match_kind, p_matched_qa_id, p_matched_chunk_id, p_match_score,
    p_intent, coalesce(p_suggested_intents,'{}'), 1
  )
  returning id into v_event_id;

  allowed := true;
  plan_code := v_plan;
  limit_weekly := v_limit;
  used_this_week := v_used + 1;
  remaining_this_week := v_limit - (v_used + 1);
  week_resets_at := v_week_end_utc;
  prompt_event_id := v_event_id;
  return next;
END;
$$;

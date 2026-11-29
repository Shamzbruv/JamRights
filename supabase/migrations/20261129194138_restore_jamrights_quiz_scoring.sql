revoke all on public.quiz_questions from anon, authenticated;
revoke all on public.leaderboard from anon, authenticated;
grant select (period, period_start, points) on public.leaderboard to authenticated;
revoke execute on function public.get_daily_quiz(date, integer) from public, anon;
grant execute on function public.get_daily_quiz(date, integer) to authenticated;

create or replace function public.submit_quiz_answers(p_quiz_date date, p_answers jsonb)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  account uuid := auth.uid();
  today date := (now() at time zone 'America/Jamaica')::date;
  expected_ids uuid[];
  submitted_count int;
  correct_count int;
  bonus int;
  total int;
  inserted_count int;
  saved_count int;
begin
  if account is null then
    raise exception 'Sign in to submit an answer' using errcode = '42501';
  end if;

  if p_quiz_date is distinct from today then
    raise exception 'Reload the quiz for today' using errcode = '22023';
  end if;

  select array_agg(q.id) into expected_ids from public.get_daily_quiz(today, 3) as q;
  if expected_ids is null or jsonb_typeof(p_answers) is distinct from 'array' then
    raise exception 'The daily quiz requires answers for its published questions' using errcode = '22023';
  end if;
  if jsonb_array_length(p_answers) <> cardinality(expected_ids) then
    raise exception 'Answer all questions in today’s quiz' using errcode = '22023';
  end if;

  select count(distinct answer.question_id) into submitted_count
  from jsonb_to_recordset(p_answers) as answer(question_id uuid, selected_option text)
  join public.quiz_questions question on question.id = answer.question_id
  where answer.question_id = any(expected_ids)
    and case answer.selected_option
      when 'A' then question.option_a
      when 'B' then question.option_b
      when 'C' then question.option_c
      when 'D' then question.option_d
    end is not null;

  if submitted_count <> cardinality(expected_ids) then
    raise exception 'Check your answers and try again' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(account::text, 0));

  insert into public.quiz_attempts (user_id, quiz_date, question_id, selected_option, is_correct, points_awarded)
  select account, today, q.id, answer.selected_option, q.correct_option = answer.selected_option,
    (q.correct_option = answer.selected_option)::integer
  from jsonb_to_recordset(p_answers) as answer(question_id uuid, selected_option text)
  join public.quiz_questions q on q.id = answer.question_id
  on conflict (user_id, quiz_date, question_id) do nothing;
  get diagnostics inserted_count = row_count;

  select count(*) filter (where is_correct), count(*) into correct_count, saved_count
  from public.quiz_attempts
  where user_id = account and quiz_date = today and question_id = any(expected_ids);

  bonus := case when correct_count = saved_count then 2 else 0 end;
  total := correct_count + bonus;

  if inserted_count > 0 then
    insert into public.leaderboard (period, period_start, user_id, points)
    values ('daily', today, account, total)
    on conflict (period, period_start, user_id)
    do update set points = excluded.points, updated_at = now();
  end if;

  return json_build_object(
    'total_earned', total,
    'bonus_awarded', bonus,
    'correct_count', correct_count,
    'already_submitted', inserted_count = 0
  );
end;
$$;

revoke execute on function public.submit_quiz_answers(date, jsonb) from public, anon;
grant execute on function public.submit_quiz_answers(date, jsonb) to authenticated;

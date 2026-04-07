-- 1. Match against QA Cache
CREATE OR REPLACE FUNCTION public.match_cached_answer(
  p_issue_id uuid,
  p_query text,
  p_threshold real
)
RETURNS TABLE (
  id uuid,
  display_question text,
  normalized_question text,
  answer text,
  similarity real,
  times_used int
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    qc.id,
    qc.display_question,
    qc.normalized_question,
    qc.answer,
    similarity(qc.normalized_question, p_query) as similarity,
    qc.times_used
  FROM public.qa_cache qc
  WHERE qc.issue_id = p_issue_id
    AND qc.status = 'approved'
    AND similarity(qc.normalized_question, p_query) > p_threshold
  ORDER BY similarity(qc.normalized_question, p_query) DESC
  LIMIT 1;
$$;

-- 2. Match against Legal Chunks
CREATE OR REPLACE FUNCTION public.match_chunk_content(
  p_issue_id uuid,
  p_query text,
  p_threshold real
)
RETURNS TABLE (
  id uuid,
  content text,
  answer text,
  similarity real
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    lc.id,
    lc.content,
    lc.answer,
    greatest(similarity(lc.content, p_query), coalesce(similarity(lc.answer, p_query), 0)) as similarity
  FROM public.legal_chunks lc
  WHERE lc.issue_id = p_issue_id
    AND (
      similarity(lc.content, p_query) > p_threshold
      OR similarity(lc.answer, p_query) > p_threshold
    )
  ORDER BY greatest(similarity(lc.content, p_query), coalesce(similarity(lc.answer, p_query), 0)) DESC
  LIMIT 1;
$$;

-- 3. Get Daily Quiz
CREATE OR REPLACE FUNCTION public.get_daily_quiz(
  p_quiz_date date,
  p_limit int
)
RETURNS TABLE (
  id uuid,
  category_id uuid,
  issue_id uuid,
  question_text text,
  option_a text,
  option_b text,
  option_c text,
  option_d text,
  difficulty text,
  tags text[]
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    q.id,
    q.category_id,
    q.issue_id,
    q.question_text,
    q.option_a,
    q.option_b,
    q.option_c,
    q.option_d,
    q.difficulty,
    q.tags
  FROM public.quiz_questions q
  WHERE q.is_active = true
    AND q.published_on <= p_quiz_date
  ORDER BY q.published_on DESC, q.id
  LIMIT p_limit;
$$;

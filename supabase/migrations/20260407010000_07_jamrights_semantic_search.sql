-- 1. Enable the vector extension
CREATE EXTENSION IF NOT EXISTS vector schema public;

-- 2. Add embedding vectors (384 dimensions matching Xenova bge-small-en-v1.5)
ALTER TABLE public.legal_chunks ADD COLUMN IF NOT EXISTS embedding vector(384);
ALTER TABLE public.qa_cache ADD COLUMN IF NOT EXISTS embedding vector(384);

-- 3. Create Hierarchical Navigable Small World (HNSW) indexes for ultra-fast semantic routing
CREATE INDEX IF NOT EXISTS idx_legal_chunks_embedding 
ON public.legal_chunks USING hnsw (embedding vector_cosine_ops)
WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_qa_cache_embedding 
ON public.qa_cache USING hnsw (embedding vector_cosine_ops);

-- 4. Create the Semantic Matching RPC for Chunks
-- We use (<=>) which is Cosine Distance. Lower distance means higher similarity.
-- 1 - distance = similarity (1.0 is exact match)
CREATE OR REPLACE FUNCTION public.match_chunk_semantic(
  p_issue_id uuid,
  p_embedding vector(384),
  p_threshold real
)
RETURNS TABLE (
  id uuid,
  content text,
  answer text,
  similarity real
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    lc.id,
    lc.content,
    lc.answer,
    1 - (lc.embedding <=> p_embedding) as similarity
  FROM public.legal_chunks lc
  WHERE lc.issue_id = p_issue_id 
    AND lc.is_active = true
    AND lc.embedding IS NOT NULL
    AND 1 - (lc.embedding <=> p_embedding) >= p_threshold
  ORDER BY lc.embedding <=> p_embedding
  LIMIT 1;
END;
$$;

-- 5. Create the Semantic Matching RPC for QA Cache
CREATE OR REPLACE FUNCTION public.match_cached_answer_semantic(
  p_issue_id uuid,
  p_embedding vector(384),
  p_threshold real
)
RETURNS TABLE (
  id uuid,
  answer text,
  similarity float,
  times_used int
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    qa.id,
    qa.answer,
    1 - (qa.embedding <=> p_embedding) as similarity,
    qa.times_used
  FROM public.qa_cache qa
  WHERE qa.issue_id = p_issue_id 
    AND qa.is_active = true
    AND qa.embedding IS NOT NULL
    AND 1 - (qa.embedding <=> p_embedding) >= p_threshold
  ORDER BY qa.embedding <=> p_embedding
  LIMIT 1;
END;
$$;

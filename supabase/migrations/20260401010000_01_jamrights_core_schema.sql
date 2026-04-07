-- Enable fuzzy search extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS fuzzystrmatch;

DROP TABLE IF EXISTS public.legal_chunks CASCADE;
DROP TABLE IF EXISTS public.legal_issues CASCADE;
DROP TABLE IF EXISTS public.legal_categories CASCADE;

-- 1. Create Legal Categories Table
CREATE TABLE IF NOT EXISTS public.legal_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,                 -- e.g. 'property', 'family'
  title text not null,
  description text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS
ALTER TABLE public.legal_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read active categories" ON public.legal_categories
    FOR SELECT USING (is_active = true);

CREATE INDEX IF NOT EXISTS legal_categories_active_idx
  ON public.legal_categories (is_active, sort_order);

-- 2. Create Legal Issues Table
CREATE TABLE IF NOT EXISTS public.legal_issues (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.legal_categories(id) on delete cascade,
  slug text not null,                        -- e.g. 'eviction', 'child-rights'
  title text not null,
  summary text,
  is_urgent boolean not null default false,
  is_active boolean not null default true,
  content_version int not null default 1,    -- bump when content materially changes
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category_id, slug)
);

-- RLS
ALTER TABLE public.legal_issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read active issues" ON public.legal_issues
    FOR SELECT USING (is_active = true);

CREATE INDEX IF NOT EXISTS legal_issues_category_idx
  ON public.legal_issues (category_id, is_active);

CREATE INDEX IF NOT EXISTS legal_issues_urgent_idx
  ON public.legal_issues (is_urgent, is_active);

-- 3. Create Legal Chunks Table
-- Chunk types: 'overview', 'bullet', 'faq_q', 'faq_a', 'resource'
CREATE TABLE IF NOT EXISTS public.legal_chunks (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.legal_issues(id) on delete cascade,
  chunk_type text not null check (chunk_type in ('overview','bullet','faq_q','faq_a','resource')),
  chunk_key text,                            -- optional stable key like 'faq:0:q'
  position int not null default 0,           -- sorting within the issue
  title text,                                -- for resources or headings
  content text not null,                     -- searchable text
  answer text,                               -- for FAQs: store answer alongside question chunks if desired
  source_url text,                           -- for resources
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS
ALTER TABLE public.legal_chunks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read active chunks" ON public.legal_chunks
    FOR SELECT USING (is_active = true);

-- Fast per-issue lookup
CREATE INDEX IF NOT EXISTS legal_chunks_issue_type_idx
  ON public.legal_chunks (issue_id, chunk_type, position)
  WHERE is_active;

-- Trigram index for fuzzy text search on content
CREATE INDEX IF NOT EXISTS legal_chunks_content_trgm_idx
  ON public.legal_chunks USING gin (content gin_trgm_ops);

-- Optional: search answers too
CREATE INDEX IF NOT EXISTS legal_chunks_answer_trgm_idx
  ON public.legal_chunks USING gin (answer gin_trgm_ops)
  WHERE answer IS NOT NULL;

-- Phase 2: RAG Knowledge Base & Rate Limiting Foundation
-- Embedding model: Supabase gte-small (384 dimensions, normalized)
-- Note: Exact vector search is used initially (no ANN index needed for small/medium datasets).

CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Knowledge Chunks Table
CREATE TABLE IF NOT EXISTS public.portfolio_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  section text NOT NULL,
  content text NOT NULL,
  content_hash text NOT NULL UNIQUE,
  embedding vector(384) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS and deny all direct anonymous/authenticated table access
ALTER TABLE public.portfolio_documents ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.portfolio_documents FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.portfolio_documents TO service_role;

-- 2. Restricted Cosine Similarity Retrieval RPC
CREATE OR REPLACE FUNCTION public.match_portfolio_docs(
  query_embedding vector(384),
  match_threshold double precision DEFAULT 0.35,
  match_count integer DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  source text,
  section text,
  content text,
  similarity double precision
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    d.id,
    d.source,
    d.section,
    d.content,
    1 - (d.embedding <=> query_embedding) AS similarity
  FROM public.portfolio_documents d
  WHERE 1 - (d.embedding <=> query_embedding) >= match_threshold
  ORDER BY d.embedding <=> query_embedding ASC
  LIMIT GREATEST(1, LEAST(match_count, 20));
$$;

REVOKE ALL ON FUNCTION public.match_portfolio_docs(vector(384), double precision, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.match_portfolio_docs(vector(384), double precision, integer) TO service_role;

-- 3. Atomic Database-Backed Rate Limiting Foundation
CREATE TABLE IF NOT EXISTS public.chat_rate_limits (
  ip_hash text PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 1
);

ALTER TABLE public.chat_rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.chat_rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.chat_rate_limits TO service_role;

CREATE OR REPLACE FUNCTION public.check_and_increment_rate_limit(
  p_ip_hash text,
  p_window_seconds integer DEFAULT 60,
  p_max_requests integer DEFAULT 15
)
RETURNS TABLE (
  allowed boolean,
  remaining integer,
  reset_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := now();
  v_window_start timestamptz;
  v_count integer;
BEGIN
  INSERT INTO public.chat_rate_limits (ip_hash, window_start, request_count)
  VALUES (p_ip_hash, v_now, 1)
  ON CONFLICT (ip_hash) DO UPDATE
  SET
    request_count = CASE
      WHEN public.chat_rate_limits.window_start + make_interval(secs => p_window_seconds) <= v_now
      THEN 1
      ELSE public.chat_rate_limits.request_count + 1
    END,
    window_start = CASE
      WHEN public.chat_rate_limits.window_start + make_interval(secs => p_window_seconds) <= v_now
      THEN v_now
      ELSE public.chat_rate_limits.window_start
    END
  RETURNING window_start, request_count INTO v_window_start, v_count;

  RETURN QUERY SELECT
    (v_count <= p_max_requests) AS allowed,
    GREATEST(0, p_max_requests - v_count) AS remaining,
    (v_window_start + make_interval(secs => p_window_seconds)) AS reset_at;
END;
$$;

REVOKE ALL ON FUNCTION public.check_and_increment_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_increment_rate_limit(text, integer, integer) TO service_role;

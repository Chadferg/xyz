-- Function to search for documents matching a query embedding and optional metadata filter
create or replace function match_qs_documents (
  query_embedding vector(1536), -- Assuming OpenAI embedding dimension, adjust if needed
  match_threshold float,
  filter jsonb default '{}'
) returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    a_02025_qs_vector.id,
    a_02025_qs_vector.content,
    a_02025_qs_vector.metadata,
    1 - (a_02025_qs_vector.embedding <=> query_embedding) as similarity
  from a_02025_qs_vector
  where a_02025_qs_vector.metadata @> filter -- Match documents that contain the filter metadata
    and 1 - (a_02025_qs_vector.embedding <=> query_embedding) > match_threshold
  order by similarity desc;
$$;

-- Example Usage:
-- select * from match_qs_documents(
--   '[0.1, 0.2, ...]', -- Replace with your actual query embedding vector
--   0.7,             -- Replace with your desired similarity threshold
--   '{"source": "report_xyz"}' -- Optional: Replace with your metadata filter
-- );

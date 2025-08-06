CREATE TABLE "a_01750_legal_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);

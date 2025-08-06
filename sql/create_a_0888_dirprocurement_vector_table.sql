CREATE TABLE "a_00888_dirprocurement_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);

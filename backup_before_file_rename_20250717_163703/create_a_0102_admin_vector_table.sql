CREATE TABLE "a_0102_admin_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);

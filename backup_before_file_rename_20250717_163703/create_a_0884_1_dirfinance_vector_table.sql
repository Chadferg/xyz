CREATE TABLE "a_0884_1_dirfinance_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);

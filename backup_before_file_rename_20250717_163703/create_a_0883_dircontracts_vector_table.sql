CREATE TABLE "a_0883_dircontracts_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);

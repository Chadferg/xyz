CREATE TABLE "email_chad.furguson@constructai.biz" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);

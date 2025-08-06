CREATE OR REPLACE FUNCTION public.get_email_data(
    search_sender_email text DEFAULT NULL,
    search_recipient_email text DEFAULT NULL,
    search_subject text DEFAULT NULL,
    search_body text DEFAULT NULL,
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    message_id text,
    thread_id text,
    sender_email text,
    sender_name text,
    to_recipients text,
    subject text,
    body text,
    received_at timestamp with time zone
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        e.id,
        e.message_id,
        e.thread_id,
        e.sender_email,
        e.sender_name,
        e.to_recipients,
        e.subject,
        e.body,
        e.received_at
    FROM
        public.email_data e
    WHERE
        (search_sender_email IS NULL OR e.sender_email ILIKE '%' || search_sender_email || '%') AND
        (search_recipient_email IS NULL OR e.to_recipients ILIKE '%' || search_recipient_email || '%') AND
        (search_subject IS NULL OR e.subject ILIKE '%' || search_subject || '%') AND
        (search_body IS NULL OR e.body ILIKE '%' || search_body || '%')
    ORDER BY
        e.received_at DESC
    LIMIT match_count;
END;
$$;

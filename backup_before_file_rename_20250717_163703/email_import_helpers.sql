-- Email Import Helper Functions
-- Provides utilities for importing emails when only email addresses are available

-- Function to get or create a user by email
CREATE OR REPLACE FUNCTION get_or_create_user_by_email(
    p_email VARCHAR(255),
    p_is_active BOOLEAN DEFAULT false
) RETURNS UUID AS $$
DECLARE
    v_user_id UUID;
BEGIN
    -- First try to find existing user
    SELECT user_id INTO v_user_id 
    FROM user_management
    WHERE email = p_email
    LIMIT 1;

    -- If not found, create a minimal user record
    IF v_user_id IS NULL THEN
        INSERT INTO user_management (
            email,
            is_active,
            created_at,
            updated_at
        ) VALUES (
            p_email,
            p_is_active,
            NOW(),
            NOW()
        ) RETURNING user_id INTO v_user_id;
        
        RAISE NOTICE 'Created new user % for email %', v_user_id, p_email;
    END IF;

    RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to import an email with automatic user resolution
CREATE OR REPLACE FUNCTION import_email_with_user_resolution(
    p_sender_email VARCHAR(255),
    p_recipient_email VARCHAR(255),
    p_subject TEXT,
    p_body_text TEXT,
    p_body_html TEXT,
    p_sent_date TIMESTAMP WITH TIME ZONE,
    p_other_fields JSONB DEFAULT '{}'
) RETURNS UUID AS $$
DECLARE
    v_sender_user_id UUID;
    v_recipient_user_id UUID;
    v_email_id UUID;
BEGIN
    -- Resolve sender user
    v_sender_user_id := get_or_create_user_by_email(p_sender_email);
    
    -- Resolve recipient user (owner of the email)
    v_recipient_user_id := get_or_create_user_by_email(p_recipient_email);
    
    -- Insert the email record
    INSERT INTO emails (
        user_id,
        account_id,
        sender_email,
        recipient_email,
        subject,
        body_text,
        body_html,
        sent_date,
        received_date,
        provider_data
    ) VALUES (
        v_recipient_user_id,
        -- Use a default account ID or lookup based on user
        (SELECT id FROM user_email_accounts WHERE user_id = v_recipient_user_id LIMIT 1),
        p_sender_email,
        p_recipient_email,
        p_subject,
        p_body_text,
        p_body_html,
        p_sent_date,
        NOW(),
        p_other_fields
    ) RETURNING id INTO v_email_id;

    RETURN v_email_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a view to identify imported emails with placeholder users
CREATE OR REPLACE VIEW imported_emails_with_placeholder_users AS
SELECT 
    e.id AS email_id,
    e.subject,
    e.sender_email,
    e.recipient_email,
    e.sent_date,
    u.user_id,
    u.email AS user_email,
    u.active AS user_active,
    CASE WHEN u.created_at = u.updated_at THEN true ELSE false END AS is_placeholder_user
FROM 
    emails e
JOIN 
    user_management u ON e.user_id = u.user_id
WHERE 
    u.active = false
ORDER BY 
    e.sent_date DESC;

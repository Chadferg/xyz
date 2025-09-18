-- Create exec_sql RPC function for automated SQL execution
-- ONLY run this if you have admin privileges on Supabase

CREATE OR REPLACE FUNCTION public.exec_sql(sql_statement text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    result jsonb := '{"status": "error"}';
BEGIN
    -- Only allow safe operations that can't harm the database
    -- NOTE: This is a potentially dangerous operation in production!
    -- Only enable this temporarily during development.

    -- Check for dangerous operations
    IF sql_statement ~* '(DROP|DELETE|TRUNCATE).*CASCADE' THEN
        RAISE EXCEPTION 'Dangerous SQL operation not allowed through exec_sql: %', sql_statement;
    END IF;

    -- Check for SELECT statements (safe for read-only)
    IF sql_statement ~* '^\s*SELECT\b.*\bFROM\b' THEN
        -- Execute SELECT and return results
        EXECUTE 'SELECT to_jsonb(result) FROM (' || sql_statement || ') AS result LIMIT 1'
        INTO result;
        result := jsonb_build_object('status', 'success', 'data', result);

    -- Check for safe DDL/DML operations (only allow for our specific tables)
    ELSIF sql_statement ~* '^(CREATE|ALTER|DROP).*INDEX.*form_completions|UPDATE.*form_completions|INSERT.*form_completions'
          OR sql_statement ~* 'CREATE TABLE.*form_completions'
          OR sql_statement ~* '^COMMENT ON.*' THEN

        -- Execute safe DDL/DML operations
        BEGIN
            EXECUTE sql_statement;
            result := jsonb_build_object('status', 'success', 'message', 'SQL executed successfully');
        EXCEPTION
            WHEN OTHERS THEN
                result := jsonb_build_object('status', 'error', 'message', SQLERRM, 'sql_state', SQLSTATE);
        END;

    ELSE
        -- Reject unsafe operations
        result := jsonb_build_object('status', 'error', 'message', 'Operation not permitted for security reasons');
    END IF;

    RETURN result;

EXCEPTION
    WHEN OTHERS THEN
        RETURN jsonb_build_object(
            'status', 'error',
            'message', SQLERRM,
            'sql_state', SQLSTATE,
            'hint', 'Only specific safe SQL operations are allowed through this function'
        );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.exec_sql(text) TO authenticated;

-- Comment for documentation
COMMENT ON FUNCTION public.exec_sql(text) IS 'Safely execute limited SQL statements for form_completions operations';

-- Test the function (run this manually to verify)
-- SELECT public.exec_sql('SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = ''public''');

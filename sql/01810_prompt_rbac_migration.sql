-- RBAC Migration for Prompts Table
-- Adds role-based access control fields to existing prompts table

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Add RBAC columns to existing prompts table (if they don't exist)
DO $$
BEGIN
    -- Add role_type column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_name = 'prompts' AND column_name = 'role_type') THEN
        ALTER TABLE public.prompts ADD COLUMN role_type TEXT DEFAULT 'user';

        -- Add constraint for role_type
        ALTER TABLE public.prompts ADD CONSTRAINT chk_role_type
            CHECK (role_type IN ('system', 'user'));
    END IF;

    -- Add access_permissions column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_name = 'prompts' AND column_name = 'access_permissions') THEN
        ALTER TABLE public.prompts ADD COLUMN access_permissions JSONB DEFAULT '{}';
    END IF;

    -- Add created_by column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_name = 'prompts' AND column_name = 'created_by') THEN
        ALTER TABLE public.prompts ADD COLUMN created_by TEXT;
    END IF;
END $$;

-- Create RBAC indexes (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_prompts_role_type ON public.prompts(role_type);
CREATE INDEX IF NOT EXISTS idx_prompts_created_by ON public.prompts(created_by);

-- Ensure updated_at trigger exists (handle existing triggers safely)
DROP TRIGGER IF EXISTS update_prompts_updated_at ON public.prompts;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_prompts_updated_at
    BEFORE UPDATE ON public.prompts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Update existing prompts to have proper RBAC settings
-- Set all existing prompts as 'user' prompts by default
UPDATE public.prompts
SET role_type = 'system'
WHERE name ILIKE '%system%' OR name ILIKE '%admin%' OR name ILIKE '%dev%' OR name ILIKE '%internal%'
   AND role_type != 'system';

-- Default all remaining prompts to 'user' type
UPDATE public.prompts
SET role_type = 'user'
WHERE role_type IS NULL OR role_type NOT IN ('system', 'user');

-- Set default access permissions for system prompts
UPDATE public.prompts
SET access_permissions = '{
    "dev_can_access": true,
    "user_can_edit": false,
    "user_can_create": false,
    "user_can_delete": false,
    "dev_can_modify_permissions": true
}'::jsonb
WHERE role_type = 'system';

-- Set default access permissions for user prompts
UPDATE public.prompts
SET access_permissions = '{
    "dev_can_access": true,
    "user_can_edit": true,
    "user_can_create": true,
    "user_can_delete": false,
    "dev_can_modify_permissions": true
}'::jsonb
WHERE role_type = 'user';

-- Update comments for the new RBAC fields
COMMENT ON COLUMN public.prompts.role_type IS 'Type of prompt: system (dev-only) or user (accessible to end users)';
COMMENT ON COLUMN public.prompts.access_permissions IS 'JSON object defining granular access permissions for different user roles';
COMMENT ON COLUMN public.prompts.created_by IS 'User ID of the prompt creator (for ownership tracking)';

-- Optional: Create a view for easier querying with RBAC info
CREATE OR REPLACE VIEW public.prompts_with_rbac AS
SELECT
    p.*,
    CASE
        WHEN p.role_type = 'system' THEN 'System-level prompt (developers only)'
        WHEN p.role_type = 'user' THEN 'User-facing prompt (available to end users)'
        ELSE 'Unknown role type'
    END as role_description,
    (p.access_permissions->>'dev_can_access')::boolean as dev_can_access,
    (p.access_permissions->>'user_can_edit')::boolean as user_can_edit,
    (p.access_permissions->>'user_can_create')::boolean as user_can_create,
    (p.access_permissions->>'user_can_delete')::boolean as user_can_delete
FROM public.prompts p;

-- Grant permissions on the view
GRANT SELECT ON public.prompts_with_rbac TO authenticated;

-- Output migration summary
DO $$
DECLARE
    system_count INTEGER;
    user_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO system_count FROM public.prompts WHERE role_type = 'system';
    SELECT COUNT(*) INTO user_count FROM public.prompts WHERE role_type = 'user';

    RAISE NOTICE 'RBAC Migration Summary:';
    RAISE NOTICE '====================';
    RAISE NOTICE 'Total prompts: %', (system_count + user_count);
    RAISE NOTICE 'System prompts: %', system_count;
    RAISE NOTICE 'User prompts: %', user_count;
    RAISE NOTICE 'Migration completed successfully!';
END $$;

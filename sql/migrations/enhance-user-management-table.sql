-- Comprehensive User Management Table Enhancement
-- Adds name, contact, profile, and authentication fields
-- Safe migration that preserves existing data

-- First, let's check the current structure and add our enhancements
BEGIN;

-- Add name-related columns
ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS first_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS last_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS display_name VARCHAR(200),
ADD COLUMN IF NOT EXISTS full_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS preferred_name VARCHAR(100);

-- Add contact information
ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
ADD COLUMN IF NOT EXISTS mobile VARCHAR(20),
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS city VARCHAR(100),
ADD COLUMN IF NOT EXISTS state_province VARCHAR(100),
ADD COLUMN IF NOT EXISTS postal_code VARCHAR(20),
ADD COLUMN IF NOT EXISTS country VARCHAR(100);

-- Add professional profile fields
ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS job_title VARCHAR(200),
ADD COLUMN IF NOT EXISTS department VARCHAR(100),
ADD COLUMN IF NOT EXISTS division VARCHAR(100),
ADD COLUMN IF NOT EXISTS cost_center VARCHAR(50),
ADD COLUMN IF NOT EXISTS manager_id UUID REFERENCES user_management(user_id),
ADD COLUMN IF NOT EXISTS employee_id VARCHAR(50),
ADD COLUMN IF NOT EXISTS hire_date DATE,
ADD COLUMN IF NOT EXISTS employment_type VARCHAR(50) DEFAULT 'full_time',
ADD COLUMN IF NOT EXISTS security_clearance VARCHAR(50);

-- Add authentication and security fields
ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255),
ADD COLUMN IF NOT EXISTS password_salt VARCHAR(255),
ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS login_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS account_locked_until TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS password_reset_expires TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS email_verification_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS two_factor_secret VARCHAR(255);

-- Add profile and personalization fields
ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS timezone VARCHAR(50) DEFAULT 'UTC',
ADD COLUMN IF NOT EXISTS locale VARCHAR(10) DEFAULT 'en_US',
ADD COLUMN IF NOT EXISTS theme_preference VARCHAR(20) DEFAULT 'system',
ADD COLUMN IF NOT EXISTS notification_preferences JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS user_preferences JSONB DEFAULT '{}';

-- Add system and audit fields
ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS last_activity TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS session_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS session_expires TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS privacy_policy_accepted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS data_retention_policy VARCHAR(50) DEFAULT 'standard',
ADD COLUMN IF NOT EXISTS account_deletion_requested_at TIMESTAMPTZ;

-- Add business-specific fields
ALTER TABLE user_management 
ADD COLUMN IF NOT EXISTS contractor_company VARCHAR(200),
ADD COLUMN IF NOT EXISTS consultant_rate DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS billing_currency VARCHAR(3) DEFAULT 'USD',
ADD COLUMN IF NOT EXISTS project_access_level VARCHAR(50) DEFAULT 'standard',
ADD COLUMN IF NOT EXISTS disciplines JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS certifications JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS emergency_contact JSONB DEFAULT '{}';

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_management_full_name ON user_management(full_name);
CREATE INDEX IF NOT EXISTS idx_user_management_department ON user_management(department);
CREATE INDEX IF NOT EXISTS idx_user_management_job_title ON user_management(job_title);
CREATE INDEX IF NOT EXISTS idx_user_management_manager_id ON user_management(manager_id);
CREATE INDEX IF NOT EXISTS idx_user_management_employee_id ON user_management(employee_id);
CREATE INDEX IF NOT EXISTS idx_user_management_last_login ON user_management(last_login);
CREATE INDEX IF NOT EXISTS idx_user_management_employment_type ON user_management(employment_type);
CREATE INDEX IF NOT EXISTS idx_user_management_contractor_company ON user_management(contractor_company);

-- Create a function to automatically generate full_name from first_name and last_name
CREATE OR REPLACE FUNCTION update_full_name()
RETURNS TRIGGER AS $$
BEGIN
    -- Generate full_name from first_name and last_name
    NEW.full_name := CASE 
        WHEN NEW.first_name IS NOT NULL AND NEW.last_name IS NOT NULL THEN 
            NEW.first_name || ' ' || NEW.last_name
        WHEN NEW.first_name IS NOT NULL THEN 
            NEW.first_name
        WHEN NEW.last_name IS NOT NULL THEN 
            NEW.last_name
        ELSE 
            NULL
    END;
    
    -- Update the updated_at timestamp
    NEW.updated_at := CURRENT_TIMESTAMP;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update full_name
DROP TRIGGER IF EXISTS trigger_update_full_name ON user_management;
CREATE TRIGGER trigger_update_full_name
    BEFORE INSERT OR UPDATE OF first_name, last_name ON user_management
    FOR EACH ROW
    EXECUTE FUNCTION update_full_name();

-- Migrate existing data: derive names from employer field where possible
UPDATE user_management 
SET 
    display_name = CASE 
        WHEN employer IS NOT NULL AND employer != '' THEN employer
        ELSE NULL
    END,
    job_title = CASE 
        WHEN role IS NOT NULL AND role != '' THEN 
            CASE role
                WHEN 'admin' THEN 'System Administrator'
                WHEN 'manager' THEN 'Project Manager'
                WHEN 'user' THEN 'Project User'
                ELSE INITCAP(role)
            END
        ELSE 'User'
    END,
    employment_type = CASE 
        WHEN employer LIKE '%PTY%' OR employer LIKE '%Ltd%' OR employer LIKE '%Company%' THEN 'contractor'
        ELSE 'employee'
    END,
    contractor_company = CASE 
        WHEN employer LIKE '%PTY%' OR employer LIKE '%Ltd%' OR employer LIKE '%Company%' THEN employer
        ELSE NULL
    END,
    email_verified = true, -- Assume existing users have verified emails
    terms_accepted_at = created_at, -- Assume they accepted terms when created
    timezone = 'Africa/Johannesburg', -- Default for South African project
    locale = 'en_ZA'
WHERE true;

-- Try to derive first_name and last_name from email addresses where possible
UPDATE user_management 
SET 
    first_name = CASE 
        WHEN email LIKE '%.%@%' THEN 
            INITCAP(SPLIT_PART(SPLIT_PART(email, '@', 1), '.', 1))
        ELSE NULL
    END,
    last_name = CASE 
        WHEN email LIKE '%.%@%' THEN 
            INITCAP(SPLIT_PART(SPLIT_PART(email, '@', 1), '.', 2))
        ELSE NULL
    END
WHERE first_name IS NULL 
AND last_name IS NULL 
AND email LIKE '%.%@%';

-- Create a view for easy user profile access
CREATE OR REPLACE VIEW user_profiles AS
SELECT 
    user_id,
    email,
    COALESCE(display_name, full_name, first_name || ' ' || last_name, first_name, last_name) as name,
    first_name,
    last_name,
    full_name,
    display_name,
    job_title,
    department,
    division,
    phone,
    mobile,
    address,
    city,
    country,
    employer,
    contractor_company,
    employment_type,
    role,
    active,
    status,
    last_login,
    created_at,
    updated_at,
    avatar_url,
    timezone,
    locale,
    email_verified,
    two_factor_enabled
FROM user_management
WHERE active = true AND status = 'active';

-- Add some helpful comments
COMMENT ON TABLE user_management IS 'Comprehensive user management table with profile, contact, auth, and business fields';
COMMENT ON COLUMN user_management.full_name IS 'Auto-generated from first_name + last_name via trigger';
COMMENT ON COLUMN user_management.display_name IS 'User preferred display name, overrides full_name';
COMMENT ON COLUMN user_management.employment_type IS 'employee, contractor, consultant, intern, etc.';
COMMENT ON COLUMN user_management.disciplines IS 'JSON array of engineering disciplines user works in';
COMMENT ON COLUMN user_management.project_access_level IS 'standard, elevated, restricted, admin';
COMMENT ON COLUMN user_management.user_preferences IS 'JSON object for user UI/UX preferences';
COMMENT ON COLUMN user_management.notification_preferences IS 'JSON object for email/push notification settings';

COMMIT;

-- Show sample of enhanced data after migration
SELECT 
    user_id,
    email,
    first_name,
    last_name,
    full_name,
    display_name,
    job_title,
    department,
    employment_type,
    contractor_company,
    email_verified,
    created_at
FROM user_management 
LIMIT 5;

-- Display summary of enhancement
SELECT 
    COUNT(*) as total_users,
    COUNT(first_name) as users_with_first_name,
    COUNT(last_name) as users_with_last_name,
    COUNT(full_name) as users_with_full_name,
    COUNT(display_name) as users_with_display_name,
    COUNT(job_title) as users_with_job_title,
    COUNT(CASE WHEN employment_type = 'contractor' THEN 1 END) as contractors,
    COUNT(CASE WHEN employment_type = 'employee' THEN 1 END) as employees
FROM user_management;

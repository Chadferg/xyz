-- Enhanced Contributors Table Migration
-- Add missing GitHub fields and standardize column names

-- First, let's add the missing columns that GitHub provides
ALTER TABLE contributors 
ADD COLUMN IF NOT EXISTS github_id INTEGER,
ADD COLUMN IF NOT EXISTS github_login TEXT,
ADD COLUMN IF NOT EXISTS display_name TEXT,
ADD COLUMN IF NOT EXISTS company TEXT,
ADD COLUMN IF NOT EXISTS location TEXT,
ADD COLUMN IF NOT EXISTS blog TEXT,
ADD COLUMN IF NOT EXISTS twitter_username TEXT,
ADD COLUMN IF NOT EXISTS public_repos INTEGER,
ADD COLUMN IF NOT EXISTS public_gists INTEGER,
ADD COLUMN IF NOT EXISTS followers INTEGER,
ADD COLUMN IF NOT EXISTS following INTEGER,
ADD COLUMN IF NOT EXISTS hireable BOOLEAN,
ADD COLUMN IF NOT EXISTS github_created_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS github_updated_at TIMESTAMP WITH TIME ZONE;

-- Add unique constraints for GitHub fields (only if they don't exist)
DO $$ 
BEGIN
    -- Add github_id unique constraint if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'contributors_github_id_unique'
    ) THEN
        ALTER TABLE contributors ADD CONSTRAINT contributors_github_id_unique UNIQUE (github_id);
    END IF;
    
    -- Add github_login unique constraint if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'contributors_github_login_unique'
    ) THEN
        ALTER TABLE contributors ADD CONSTRAINT contributors_github_login_unique UNIQUE (github_login);
    END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_contributors_github_id ON contributors(github_id);
CREATE INDEX IF NOT EXISTS idx_contributors_github_login ON contributors(github_login);
CREATE INDEX IF NOT EXISTS idx_contributors_email ON contributors(email);

-- Update existing records to populate github_login from github_username if needed
UPDATE contributors 
SET github_login = github_username 
WHERE github_login IS NULL AND github_username IS NOT NULL;

-- Update display_name from name if needed
UPDATE contributors 
SET display_name = name 
WHERE display_name IS NULL AND name IS NOT NULL;

COMMENT ON TABLE contributors IS 'Enhanced contributors table with full GitHub integration';
COMMENT ON COLUMN contributors.github_id IS 'GitHub user ID (unique identifier)';
COMMENT ON COLUMN contributors.github_login IS 'GitHub username/login';
COMMENT ON COLUMN contributors.display_name IS 'Display name (GitHub name or fallback to login)';
COMMENT ON COLUMN contributors.company IS 'Company from GitHub profile';
COMMENT ON COLUMN contributors.location IS 'Location from GitHub profile';
COMMENT ON COLUMN contributors.blog IS 'Blog/website URL from GitHub profile';
COMMENT ON COLUMN contributors.twitter_username IS 'Twitter username from GitHub profile';
COMMENT ON COLUMN contributors.hireable IS 'Whether user is available for hire';
COMMENT ON COLUMN contributors.github_created_at IS 'When GitHub account was created';
COMMENT ON COLUMN contributors.github_updated_at IS 'When GitHub profile was last updated';

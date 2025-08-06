-- Migration to fix contributor_id foreign key constraint
-- Changes contributors.id from SERIAL to UUID to match contributor_assignments.contributor_id

BEGIN;

-- First create the contributor_assignments table if it doesn't exist
CREATE TABLE IF NOT EXISTS contributor_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contributor_id UUID NOT NULL,
  page_id UUID NOT NULL,
  branch_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'assigned',
  assigned_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Then drop the foreign key constraint if it exists
ALTER TABLE contributor_assignments 
DROP CONSTRAINT IF EXISTS contributor_assignments_contributor_id_fkey;

-- Add temporary column to store UUIDs
ALTER TABLE contributors 
ADD COLUMN temp_id UUID DEFAULT gen_random_uuid();

-- Update all foreign key references to use the new UUID
UPDATE contributor_assignments ca
SET contributor_id = c.temp_id
FROM contributors c
WHERE ca.contributor_id::text = c.id::text;

-- Drop the old primary key
ALTER TABLE contributors 
DROP CONSTRAINT contributors_pkey;

-- Drop the old id column
ALTER TABLE contributors 
DROP COLUMN id;

-- Rename temp_id to id and make it primary key
ALTER TABLE contributors 
RENAME COLUMN temp_id TO id;

ALTER TABLE contributors 
ADD PRIMARY KEY (id);

-- Recreate the foreign key constraint with proper types
ALTER TABLE contributor_assignments
ADD CONSTRAINT contributor_assignments_contributor_id_fkey
FOREIGN KEY (contributor_id) REFERENCES contributors(id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_contributor_assignments_contributor ON contributor_assignments(contributor_id);
CREATE INDEX IF NOT EXISTS idx_contributor_assignments_page ON contributor_assignments(page_id);

COMMIT;

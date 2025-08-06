-- Create the contributor_assignments table with proper schema
CREATE TABLE IF NOT EXISTS contributor_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contributor_id UUID NOT NULL,
  page_id UUID NOT NULL,
  branch_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'assigned',
  assigned_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  
  -- Foreign key constraints will be added after contributors table is migrated
  -- CONSTRAINT contributor_assignments_contributor_id_fkey 
  -- FOREIGN KEY (contributor_id) REFERENCES contributors(id),
  -- CONSTRAINT contributor_assignments_page_id_fkey
  -- FOREIGN KEY (page_id) REFERENCES pages(page_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_contributor_assignments_contributor ON contributor_assignments(contributor_id);
CREATE INDEX IF NOT EXISTS idx_contributor_assignments_page ON contributor_assignments(page_id);
CREATE INDEX IF NOT EXISTS idx_contributor_assignments_status ON contributor_assignments(status);

-- Enable Row Level Security
ALTER TABLE contributor_assignments ENABLE ROW LEVEL SECURITY;

-- Add RLS policies
CREATE POLICY "Allow authenticated users to read contributor_assignments" 
ON contributor_assignments
FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to insert contributor_assignments" 
ON contributor_assignments
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to update contributor_assignments" 
ON contributor_assignments
FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to delete contributor_assignments" 
ON contributor_assignments
FOR DELETE USING (auth.role() = 'authenticated');

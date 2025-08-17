-- Add page_precedence column to organization_collaborations table
ALTER TABLE organization_collaborations 
ADD COLUMN IF NOT EXISTS page_precedence TEXT DEFAULT 'host';

-- Add comment for documentation
COMMENT ON COLUMN organization_collaborations.page_precedence IS 'Determines which organization''s pages take precedence when there are conflicts: ''host'' or ''collaborator''';

-- Update existing records to have the default value explicitly
UPDATE organization_collaborations 
SET page_precedence = 'host' 
WHERE page_precedence IS NULL;

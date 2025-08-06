-- Add company_id and organization_id columns to a_00900_doccontrol_documents table
-- This enables proper filtering on the document control page

-- Add the columns
ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id),
ADD COLUMN IF NOT EXISTS organization_id UUID;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_doccontrol_documents_company_id 
ON a_00900_doccontrol_documents(company_id);

CREATE INDEX IF NOT EXISTS idx_doccontrol_documents_organization_id 
ON a_00900_doccontrol_documents(organization_id);

-- Add composite index for filtering by both company and organization
CREATE INDEX IF NOT EXISTS idx_doccontrol_documents_company_org 
ON a_00900_doccontrol_documents(company_id, organization_id);

-- Add comments to document the purpose
COMMENT ON COLUMN a_00900_doccontrol_documents.company_id IS 'Links document to specific company for filtering';
COMMENT ON COLUMN a_00900_doccontrol_documents.organization_id IS 'Links document to specific organization for filtering';

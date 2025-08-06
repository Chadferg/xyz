-- Add category_id column to documents table
ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN category_id UUID REFERENCES document_categories(id);

-- Create index for performance
CREATE INDEX idx_doccontrol_category_id ON a_00900_doccontrol_documents(category_id);

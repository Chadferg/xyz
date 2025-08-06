-- Create the core documents table
CREATE TABLE a_00900_doccontrol_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_extension TEXT,
    uploaded_by UUID REFERENCES auth.users (id), -- Assuming auth.users exists
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    -- current_version_id UUID REFERENCES a_00900_doccontrol_document_versions (id), -- Add FK later if needed due to circular dependency
    discipline TEXT NOT NULL, -- Consider FK to disciplines table
    page_number TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'draft', -- e.g., 'draft', 'under review', 'approved', 'archived'
    metadata_table_id UUID -- Links to the specific discipline's data table (FK managed application-side or via trigger)
);

-- Enable Row Level Security for the documents table
ALTER TABLE a_00900_doccontrol_documents ENABLE ROW LEVEL SECURITY;

-- Policy for selecting documents: Users can see documents if they are admin
-- TODO: Implement discipline-based access control using user_role_assignments or other relevant tables
CREATE POLICY select_documents ON a_00900_doccontrol_documents FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
);

-- Policy for inserting documents: Users can insert documents if they are admin
-- TODO: Implement discipline-based access control for inserts
CREATE POLICY insert_documents ON a_00900_doccontrol_documents FOR INSERT WITH CHECK (
    auth.uid() = uploaded_by
    AND EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
);

-- Policy for updating documents: Users can update their own documents or if they are admin
-- TODO: Implement discipline-based access control for updates
CREATE POLICY update_documents ON a_00900_doccontrol_documents FOR UPDATE USING (
    auth.uid() = uploaded_by
    OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
) WITH CHECK (
    auth.uid() = uploaded_by
    OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
);

-- Policy for deleting documents: Users can delete their own documents or if they are admin
-- TODO: Implement discipline-based access control for deletes
CREATE POLICY delete_documents ON a_00900_doccontrol_documents FOR DELETE USING (
    auth.uid() = uploaded_by
    OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
);


-- Create the document versions table
CREATE TABLE a_00900_doccontrol_document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents (id),
    version_number INTEGER NOT NULL,
    file_path TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    uploaded_by UUID REFERENCES auth.users (id), -- Assuming auth.users exists
    changes_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security for the document versions table
ALTER TABLE a_00900_doccontrol_document_versions ENABLE ROW LEVEL SECURITY;

-- Policy for selecting document versions: Users can see versions of documents they can access (if they are admin)
-- TODO: Implement discipline-based access control for selecting versions
CREATE POLICY select_document_versions ON a_00900_doccontrol_document_versions FOR SELECT USING (
    document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for inserting document versions: Users can insert versions for documents they own or if they are admin
-- TODO: Implement discipline-based access control for inserting versions
CREATE POLICY insert_document_versions ON a_00900_doccontrol_document_versions FOR INSERT WITH CHECK (
    document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for updating document versions: Users can update versions of documents they own or if they are admin
-- TODO: Implement discipline-based access control for updating versions
CREATE POLICY update_document_versions ON a_00900_doccontrol_document_versions FOR UPDATE USING (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
) WITH CHECK (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for deleting document versions: Users can delete versions of documents they own or if they are admin
-- TODO: Implement discipline-based access control for deleting versions
CREATE POLICY delete_document_versions ON a_00900_doccontrol_document_versions FOR DELETE USING (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);


-- Create the discipline-specific metadata table for Document Control (0900)
CREATE TABLE a_00900_doccontrol_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents (id),
    -- Add specific fields for 0900 Document Control documents here
    transmittal_number TEXT,
    revision_code TEXT,
    -- Add other relevant fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security for the 0900 doccontrol data table
ALTER TABLE a_00900_doccontrol_data ENABLE ROW LEVEL SECURITY;

-- Policy for selecting 0900 doccontrol data: Users can see data for documents they can access (if they are admin)
-- TODO: Implement discipline-based access control for selecting 0900 data
CREATE POLICY select_0900_data ON a_00900_doccontrol_data FOR SELECT USING (
    document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for inserting 0900 doccontrol data: Users can insert data for documents they own or if they are admin
-- TODO: Implement discipline-based access control for inserting 0900 data
CREATE POLICY insert_0900_data ON a_00900_doccontrol_data FOR INSERT WITH CHECK (
    document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for updating 0900 doccontrol data: Users can update data for documents they own or if they are admin
-- TODO: Implement discipline-based access control for updating 0900 data
CREATE POLICY update_0900_data ON a_00900_doccontrol_data FOR UPDATE USING (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
) WITH CHECK (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for deleting 0900 doccontrol data: Users can delete data for documents they own or if they are admin
-- TODO: Implement discipline-based access control for deleting 0900 data
CREATE POLICY delete_0900_data ON a_00900_doccontrol_data FOR DELETE USING (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);


-- Create a disciplines lookup table (optional but recommended)
CREATE TABLE disciplines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    page_number TEXT UNIQUE NOT NULL -- e.g., '0102', '0900'
);

-- Enable Row Level Security for the disciplines table
ALTER TABLE disciplines ENABLE ROW LEVEL SECURITY;

-- Policy for disciplines: All authenticated users can read the list of disciplines
CREATE POLICY select_disciplines ON disciplines FOR SELECT USING (auth.role() = 'authenticated');

-- Policy for disciplines: Only admins can insert, update, or delete disciplines
CREATE POLICY manage_disciplines ON disciplines USING (EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin'));

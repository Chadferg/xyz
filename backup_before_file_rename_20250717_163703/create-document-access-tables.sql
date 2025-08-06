-- Document Access Control Tables
-- This script creates the necessary tables for managing user access to documents

-- Table to store document access permissions
CREATE TABLE IF NOT EXISTS document_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id TEXT NOT NULL, -- Reference to the document (could be from various sources)
    document_type VARCHAR(50) NOT NULL, -- Type of document (pdf, docx, text, etc.)
    document_source VARCHAR(50) NOT NULL, -- Source system (flowise, local, etc.)
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    granted_by UUID NOT NULL REFERENCES auth.users(id), -- Who granted the access
    access_level VARCHAR(20) NOT NULL DEFAULT 'read', -- read, write, admin
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE, -- Optional expiration
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique access per user per document
    UNIQUE(document_id, user_id, document_source)
);

-- Table to store department-level access permissions
CREATE TABLE IF NOT EXISTS document_department_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id TEXT NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    document_source VARCHAR(50) NOT NULL,
    department VARCHAR(50) NOT NULL, -- Department name
    access_level VARCHAR(20) NOT NULL DEFAULT 'read',
    granted_by UUID NOT NULL REFERENCES auth.users(id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique access per department per document
    UNIQUE(document_id, department, document_source)
);

-- Table to store role-level access permissions
CREATE TABLE IF NOT EXISTS document_role_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id TEXT NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    document_source VARCHAR(50) NOT NULL,
    role VARCHAR(50) NOT NULL, -- Role name
    access_level VARCHAR(20) NOT NULL DEFAULT 'read',
    granted_by UUID NOT NULL REFERENCES auth.users(id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique access per role per document
    UNIQUE(document_id, role, document_source)
);

-- Table to track document metadata for access control
CREATE TABLE IF NOT EXISTS document_metadata (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id TEXT NOT NULL,
    document_source VARCHAR(50) NOT NULL,
    title TEXT,
    description TEXT,
    file_type VARCHAR(20),
    file_size BIGINT,
    uploaded_by UUID REFERENCES auth.users(id),
    company_id UUID REFERENCES companies(id),
    project_id UUID REFERENCES projects(id),
    contract_id UUID REFERENCES contracts(id),
    department VARCHAR(50),
    classification VARCHAR(20) DEFAULT 'internal', -- public, internal, confidential, restricted
    tags TEXT[], -- Array of tags for categorization
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique metadata per document per source
    UNIQUE(document_id, document_source)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_document_access_user_id ON document_access(user_id);
CREATE INDEX IF NOT EXISTS idx_document_access_document_id ON document_access(document_id);
CREATE INDEX IF NOT EXISTS idx_document_access_document_source ON document_access(document_source);
CREATE INDEX IF NOT EXISTS idx_document_access_expires_at ON document_access(expires_at) WHERE expires_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_document_dept_access_dept ON document_department_access(department);
CREATE INDEX IF NOT EXISTS idx_document_dept_access_document_id ON document_department_access(document_id);

CREATE INDEX IF NOT EXISTS idx_document_role_access_role ON document_role_access(role);
CREATE INDEX IF NOT EXISTS idx_document_role_access_document_id ON document_role_access(document_id);

CREATE INDEX IF NOT EXISTS idx_document_metadata_uploaded_by ON document_metadata(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_document_metadata_company_id ON document_metadata(company_id);
CREATE INDEX IF NOT EXISTS idx_document_metadata_department ON document_metadata(department);
CREATE INDEX IF NOT EXISTS idx_document_metadata_classification ON document_metadata(classification);

-- Row Level Security Policies

-- Enable RLS on all tables
ALTER TABLE document_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_department_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_role_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_metadata ENABLE ROW LEVEL SECURITY;

-- Document Access Policies
CREATE POLICY "Users can view their own document access" ON document_access
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view access they granted" ON document_access
    FOR SELECT USING (auth.uid() = granted_by);

CREATE POLICY "Admins can view all document access" ON document_access
    FOR SELECT USING (
        auth.uid() IN (
            SELECT user_id FROM user_roles WHERE role_name = 'admin'
        )
    );

CREATE POLICY "Users can grant access to documents they uploaded" ON document_access
    FOR INSERT WITH CHECK (
        auth.uid() IN (
            SELECT uploaded_by FROM document_metadata 
            WHERE document_id = document_access.document_id 
            AND document_source = document_access.document_source
        )
    );

CREATE POLICY "Admins can grant any document access" ON document_access
    FOR INSERT WITH CHECK (
        auth.uid() IN (
            SELECT user_id FROM user_roles WHERE role_name = 'admin'
        )
    );

-- Document Department Access Policies
CREATE POLICY "Users can view department access for their department" ON document_department_access
    FOR SELECT USING (
        department IN (
            SELECT COALESCE(
                (SELECT role FROM user_profiles WHERE id = auth.uid()),
                'admin'
            )
        )
    );

CREATE POLICY "Admins can view all department access" ON document_department_access
    FOR SELECT USING (
        auth.uid() IN (
            SELECT user_id FROM user_roles WHERE role_name = 'admin'
        )
    );

CREATE POLICY "Users can grant department access to documents they uploaded" ON document_department_access
    FOR INSERT WITH CHECK (
        auth.uid() IN (
            SELECT uploaded_by FROM document_metadata 
            WHERE document_id = document_department_access.document_id 
            AND document_source = document_department_access.document_source
        )
    );

-- Document Role Access Policies
CREATE POLICY "Users can view role access for their role" ON document_role_access
    FOR SELECT USING (
        role IN (
            SELECT role FROM user_profiles WHERE id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all role access" ON document_role_access
    FOR SELECT USING (
        auth.uid() IN (
            SELECT user_id FROM user_roles WHERE role_name = 'admin'
        )
    );

-- Document Metadata Policies
CREATE POLICY "Users can view metadata for documents they have access to" ON document_metadata
    FOR SELECT USING (
        -- User has direct access
        document_id IN (
            SELECT document_id FROM document_access 
            WHERE user_id = auth.uid() 
            AND document_source = document_metadata.document_source
            AND (expires_at IS NULL OR expires_at > NOW())
        )
        OR
        -- User has department access
        department IN (
            SELECT COALESCE(
                (SELECT role FROM user_profiles WHERE id = auth.uid()),
                'admin'
            )
        )
        OR
        -- User has role access
        document_id IN (
            SELECT dra.document_id FROM document_role_access dra
            JOIN user_profiles up ON up.role = dra.role
            WHERE up.id = auth.uid()
            AND dra.document_source = document_metadata.document_source
            AND (dra.expires_at IS NULL OR dra.expires_at > NOW())
        )
        OR
        -- User uploaded the document
        uploaded_by = auth.uid()
        OR
        -- User is admin
        auth.uid() IN (
            SELECT user_id FROM user_roles WHERE role_name = 'admin'
        )
    );

CREATE POLICY "Users can insert metadata for documents they upload" ON document_metadata
    FOR INSERT WITH CHECK (uploaded_by = auth.uid());

CREATE POLICY "Users can update metadata for documents they uploaded" ON document_metadata
    FOR UPDATE USING (uploaded_by = auth.uid());

-- Functions for access control

-- Function to check if user has access to a document
CREATE OR REPLACE FUNCTION user_has_document_access(
    p_user_id UUID,
    p_document_id TEXT,
    p_document_source VARCHAR(50),
    p_access_level VARCHAR(20) DEFAULT 'read'
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_role TEXT;
    user_dept TEXT;
BEGIN
    -- Get user role and department
    SELECT role INTO user_role FROM user_profiles WHERE id = p_user_id;
    
    -- Map role to department (simplified mapping)
    user_dept := CASE 
        WHEN user_role LIKE '%admin%' THEN 'admin'
        WHEN user_role LIKE '%hr%' THEN 'hr'
        WHEN user_role LIKE '%finance%' THEN 'finance'
        WHEN user_role LIKE '%construction%' THEN 'construction'
        WHEN user_role LIKE '%engineering%' THEN 'engineering'
        WHEN user_role LIKE '%safety%' THEN 'safety'
        WHEN user_role LIKE '%procurement%' THEN 'procurement'
        WHEN user_role LIKE '%quality%' THEN 'quality'
        WHEN user_role LIKE '%it%' THEN 'it'
        ELSE 'admin'
    END;
    
    -- Check direct user access
    IF EXISTS (
        SELECT 1 FROM document_access 
        WHERE user_id = p_user_id 
        AND document_id = p_document_id 
        AND document_source = p_document_source
        AND (expires_at IS NULL OR expires_at > NOW())
    ) THEN
        RETURN TRUE;
    END IF;
    
    -- Check department access
    IF EXISTS (
        SELECT 1 FROM document_department_access 
        WHERE department = user_dept
        AND document_id = p_document_id 
        AND document_source = p_document_source
        AND (expires_at IS NULL OR expires_at > NOW())
    ) THEN
        RETURN TRUE;
    END IF;
    
    -- Check role access
    IF EXISTS (
        SELECT 1 FROM document_role_access 
        WHERE role = user_role
        AND document_id = p_document_id 
        AND document_source = p_document_source
        AND (expires_at IS NULL OR expires_at > NOW())
    ) THEN
        RETURN TRUE;
    END IF;
    
    -- Check if user uploaded the document
    IF EXISTS (
        SELECT 1 FROM document_metadata 
        WHERE uploaded_by = p_user_id
        AND document_id = p_document_id 
        AND document_source = p_document_source
    ) THEN
        RETURN TRUE;
    END IF;
    
    -- Check if user is admin
    IF EXISTS (
        SELECT 1 FROM user_roles 
        WHERE user_id = p_user_id AND role_name = 'admin'
    ) THEN
        RETURN TRUE;
    END IF;
    
    RETURN FALSE;
END;
$$;

-- Function to get accessible documents for a user
CREATE OR REPLACE FUNCTION get_user_accessible_documents(
    p_user_id UUID,
    p_document_source VARCHAR(50) DEFAULT NULL
)
RETURNS TABLE (
    document_id TEXT,
    document_source VARCHAR(50),
    title TEXT,
    description TEXT,
    file_type VARCHAR(20),
    access_level VARCHAR(20),
    access_source VARCHAR(20) -- 'direct', 'department', 'role', 'owner'
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_role TEXT;
    user_dept TEXT;
BEGIN
    -- Get user role and department
    SELECT role INTO user_role FROM user_profiles WHERE id = p_user_id;
    
    -- Map role to department
    user_dept := CASE 
        WHEN user_role LIKE '%admin%' THEN 'admin'
        WHEN user_role LIKE '%hr%' THEN 'hr'
        WHEN user_role LIKE '%finance%' THEN 'finance'
        WHEN user_role LIKE '%construction%' THEN 'construction'
        WHEN user_role LIKE '%engineering%' THEN 'engineering'
        WHEN user_role LIKE '%safety%' THEN 'safety'
        WHEN user_role LIKE '%procurement%' THEN 'procurement'
        WHEN user_role LIKE '%quality%' THEN 'quality'
        WHEN user_role LIKE '%it%' THEN 'it'
        ELSE 'admin'
    END;
    
    -- Return documents with access information
    RETURN QUERY
    WITH accessible_docs AS (
        -- Direct user access
        SELECT 
            da.document_id,
            da.document_source,
            dm.title,
            dm.description,
            dm.file_type,
            da.access_level,
            'direct'::VARCHAR(20) as access_source
        FROM document_access da
        JOIN document_metadata dm ON da.document_id = dm.document_id 
            AND da.document_source = dm.document_source
        WHERE da.user_id = p_user_id
        AND (da.expires_at IS NULL OR da.expires_at > NOW())
        AND (p_document_source IS NULL OR da.document_source = p_document_source)
        
        UNION
        
        -- Department access
        SELECT 
            dda.document_id,
            dda.document_source,
            dm.title,
            dm.description,
            dm.file_type,
            dda.access_level,
            'department'::VARCHAR(20) as access_source
        FROM document_department_access dda
        JOIN document_metadata dm ON dda.document_id = dm.document_id 
            AND dda.document_source = dm.document_source
        WHERE dda.department = user_dept
        AND (dda.expires_at IS NULL OR dda.expires_at > NOW())
        AND (p_document_source IS NULL OR dda.document_source = p_document_source)
        
        UNION
        
        -- Role access
        SELECT 
            dra.document_id,
            dra.document_source,
            dm.title,
            dm.description,
            dm.file_type,
            dra.access_level,
            'role'::VARCHAR(20) as access_source
        FROM document_role_access dra
        JOIN document_metadata dm ON dra.document_id = dm.document_id 
            AND dra.document_source = dm.document_source
        WHERE dra.role = user_role
        AND (dra.expires_at IS NULL OR dra.expires_at > NOW())
        AND (p_document_source IS NULL OR dra.document_source = p_document_source)
        
        UNION
        
        -- Owner access
        SELECT 
            dm.document_id,
            dm.document_source,
            dm.title,
            dm.description,
            dm.file_type,
            'admin'::VARCHAR(20) as access_level,
            'owner'::VARCHAR(20) as access_source
        FROM document_metadata dm
        WHERE dm.uploaded_by = p_user_id
        AND (p_document_source IS NULL OR dm.document_source = p_document_source)
    )
    SELECT DISTINCT 
        ad.document_id,
        ad.document_source,
        ad.title,
        ad.description,
        ad.file_type,
        ad.access_level,
        ad.access_source
    FROM accessible_docs ad
    ORDER BY ad.document_id;
END;
$$;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

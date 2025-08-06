-- ============================================================================
-- DOCUMENT NUMBERING SYSTEM
-- ============================================================================
-- This system provides auto-generation of document numbers based on:
-- - Document type per discipline
-- - Organization-specific numbering patterns
-- - Configurable numbering methodologies

-- ============================================================================
-- 1. DOCUMENT TYPES BY DISCIPLINE TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS document_types_by_discipline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    discipline_code VARCHAR(10) NOT NULL, -- e.g., '00435', '00850', '01200'
    discipline_name VARCHAR(255) NOT NULL, -- e.g., 'Contracts Post Award', 'Civil Engineering'
    document_type VARCHAR(100) NOT NULL, -- e.g., 'Claim', 'Site Instruction', 'Variation'
    document_type_code VARCHAR(10) NOT NULL, -- e.g., 'CL', 'SI', 'VN'
    numbering_pattern TEXT NOT NULL, -- e.g., '{doc_type}-{package_no}-{discipline}', '{contract_no}-{unique_doc_no}-{discipline}'
    numbering_explanation TEXT NOT NULL, -- Human readable explanation of the pattern
    organization_id VARCHAR(255) NOT NULL, -- Links to organization config
    company_id INTEGER REFERENCES companies(id), -- Links to specific company
    is_active BOOLEAN DEFAULT TRUE,
    auto_increment_start INTEGER DEFAULT 1, -- Starting number for auto-increment
    auto_increment_current INTEGER DEFAULT 1, -- Current auto-increment value
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    -- Ensure unique combinations per organization/company
    UNIQUE(discipline_code, document_type, organization_id, company_id)
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_doc_types_discipline_org 
ON document_types_by_discipline(discipline_code, organization_id, company_id);

CREATE INDEX IF NOT EXISTS idx_doc_types_active 
ON document_types_by_discipline(is_active) WHERE is_active = TRUE;

-- ============================================================================
-- 2. DOCUMENT NUMBERING SEQUENCES TABLE
-- ============================================================================
-- Tracks the current sequence numbers for each document type
CREATE TABLE IF NOT EXISTS document_numbering_sequences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_type_id UUID REFERENCES document_types_by_discipline(id) ON DELETE CASCADE,
    sequence_key VARCHAR(255) NOT NULL, -- e.g., 'CL-PKG001-00435', 'CONTRACT123-00850'
    current_number INTEGER DEFAULT 1,
    last_generated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(document_type_id, sequence_key)
);

-- ============================================================================
-- 3. TEMPORARY UPLOADS TABLE
-- ============================================================================
-- Tracks temporary document uploads that auto-delete after specified weeks
CREATE TABLE IF NOT EXISTS temporary_uploads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id VARCHAR(255) NOT NULL, -- Reference to the actual document
    document_type VARCHAR(100) NOT NULL,
    discipline_code VARCHAR(10) NOT NULL,
    organization_id VARCHAR(255) NOT NULL,
    company_id INTEGER REFERENCES companies(id),
    user_id UUID REFERENCES auth.users(id),
    file_path TEXT,
    file_name VARCHAR(255),
    file_size INTEGER,
    mime_type VARCHAR(100),
    auto_delete_weeks INTEGER DEFAULT 4, -- Default 4 weeks
    expires_at TIMESTAMPTZ NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Add indexes for cleanup operations
CREATE INDEX IF NOT EXISTS idx_temp_uploads_expires 
ON temporary_uploads(expires_at) WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_temp_uploads_user_org 
ON temporary_uploads(user_id, organization_id, company_id);

-- ============================================================================
-- 4. DOCUMENT NUMBERING METHODOLOGIES TABLE
-- ============================================================================
-- Configurable numbering methodologies per organization
CREATE TABLE IF NOT EXISTS document_numbering_methodologies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id VARCHAR(255) NOT NULL,
    company_id INTEGER REFERENCES companies(id),
    methodology_name VARCHAR(100) NOT NULL, -- e.g., 'Standard EPCM', 'Mining Project', 'Construction'
    methodology_description TEXT,
    default_pattern TEXT NOT NULL, -- Default pattern for new document types
    pattern_variables JSONB DEFAULT '{}'::jsonb, -- Available variables and their descriptions
    is_default BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    UNIQUE(organization_id, company_id, methodology_name)
);

-- ============================================================================
-- 5. FUNCTIONS FOR DOCUMENT NUMBER GENERATION
-- ============================================================================

-- Function to generate next document number
CREATE OR REPLACE FUNCTION generate_document_number(
    p_discipline_code VARCHAR(10),
    p_document_type VARCHAR(100),
    p_organization_id VARCHAR(255),
    p_company_id INTEGER,
    p_context JSONB DEFAULT '{}'::jsonb
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_doc_type_record RECORD;
    v_sequence_key TEXT;
    v_current_number INTEGER;
    v_generated_number TEXT;
    v_pattern TEXT;
    v_doc_type_code TEXT;
BEGIN
    -- Get document type configuration
    SELECT * INTO v_doc_type_record
    FROM document_types_by_discipline
    WHERE discipline_code = p_discipline_code
    AND document_type = p_document_type
    AND organization_id = p_organization_id
    AND company_id = p_company_id
    AND is_active = TRUE;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Document type not found: % for discipline % in org % company %', 
            p_document_type, p_discipline_code, p_organization_id, p_company_id;
    END IF;
    
    -- Build sequence key based on pattern
    v_pattern := v_doc_type_record.numbering_pattern;
    v_doc_type_code := v_doc_type_record.document_type_code;
    
    -- Create sequence key (simplified - can be enhanced based on pattern complexity)
    v_sequence_key := format('%s-%s-%s', v_doc_type_code, p_discipline_code, COALESCE(p_context->>'package_no', 'DEFAULT'));
    
    -- Get or create sequence
    INSERT INTO document_numbering_sequences (document_type_id, sequence_key, current_number)
    VALUES (v_doc_type_record.id, v_sequence_key, v_doc_type_record.auto_increment_start)
    ON CONFLICT (document_type_id, sequence_key) 
    DO UPDATE SET 
        current_number = document_numbering_sequences.current_number + 1,
        last_generated_at = NOW()
    RETURNING current_number INTO v_current_number;
    
    -- If no conflict, get the current number
    IF v_current_number IS NULL THEN
        SELECT current_number INTO v_current_number
        FROM document_numbering_sequences
        WHERE document_type_id = v_doc_type_record.id
        AND sequence_key = v_sequence_key;
    END IF;
    
    -- Generate the document number based on pattern
    -- This is a simplified version - can be enhanced for complex patterns
    v_generated_number := format('%s%03d-%s', 
        v_doc_type_code, 
        v_current_number, 
        p_discipline_code
    );
    
    -- Add context variables if provided
    IF p_context ? 'package_no' THEN
        v_generated_number := format('%s-PKG%s', v_generated_number, p_context->>'package_no');
    END IF;
    
    IF p_context ? 'contract_no' THEN
        v_generated_number := format('CONTRACT%s-%s', p_context->>'contract_no', v_generated_number);
    END IF;
    
    RETURN v_generated_number;
END;
$$;

-- Function to cleanup expired temporary uploads
CREATE OR REPLACE FUNCTION cleanup_expired_temporary_uploads()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_deleted_count INTEGER := 0;
BEGIN
    -- Mark expired uploads as deleted
    UPDATE temporary_uploads
    SET is_deleted = TRUE,
        deleted_at = NOW()
    WHERE expires_at < NOW()
    AND is_deleted = FALSE;
    
    GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
    
    -- Note: Audit logging removed for compatibility
    -- Could be added back when audit_logs table is available
    
    RETURN v_deleted_count;
END;
$$;

-- ============================================================================
-- 6. TRIGGERS AND AUTOMATION
-- ============================================================================

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_document_types_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_document_types_timestamp
    BEFORE UPDATE ON document_types_by_discipline
    FOR EACH ROW
    EXECUTE FUNCTION update_document_types_updated_at();

CREATE TRIGGER update_methodologies_timestamp
    BEFORE UPDATE ON document_numbering_methodologies
    FOR EACH ROW
    EXECUTE FUNCTION update_document_types_updated_at();

-- Trigger to set expires_at for temporary uploads
CREATE OR REPLACE FUNCTION set_temporary_upload_expiry()
RETURNS TRIGGER AS $$
BEGIN
    NEW.expires_at = NOW() + (NEW.auto_delete_weeks || ' weeks')::INTERVAL;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER set_temp_upload_expiry
    BEFORE INSERT ON temporary_uploads
    FOR EACH ROW
    EXECUTE FUNCTION set_temporary_upload_expiry();

-- ============================================================================
-- 7. ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE document_types_by_discipline ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_numbering_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE temporary_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_numbering_methodologies ENABLE ROW LEVEL SECURITY;

-- Policies for document_types_by_discipline
CREATE POLICY "Users can view document types"
ON document_types_by_discipline FOR SELECT
USING (TRUE); -- Simplified: allow all authenticated users to view

CREATE POLICY "Admins can manage document types"
ON document_types_by_discipline FOR ALL
USING (TRUE); -- Simplified: allow all authenticated users to manage

-- Policies for temporary_uploads
CREATE POLICY "Users can view their own temporary uploads"
ON temporary_uploads FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can create temporary uploads"
ON temporary_uploads FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Policies for document_numbering_sequences
CREATE POLICY "Users can view sequences"
ON document_numbering_sequences FOR SELECT
USING (TRUE); -- Simplified: allow all authenticated users to view

-- Policies for document_numbering_methodologies
CREATE POLICY "Users can view methodologies"
ON document_numbering_methodologies FOR SELECT
USING (TRUE); -- Simplified: allow all authenticated users to view

CREATE POLICY "Users can manage methodologies"
ON document_numbering_methodologies FOR ALL
USING (TRUE); -- Simplified: allow all authenticated users to manage

-- ============================================================================
-- 8. SEED DATA - DEFAULT DOCUMENT TYPES
-- ============================================================================

-- Insert default methodologies
INSERT INTO document_numbering_methodologies (
    organization_id, 
    methodology_name, 
    methodology_description,
    default_pattern,
    pattern_variables,
    is_default,
    is_active
) VALUES 
(
    'org-organisations-epcm-uuid',
    'Standard EPCM',
    'Standard Engineering, Procurement, Construction Management numbering',
    '{doc_type_code}{sequence:03d}-{discipline_code}',
    '{"doc_type_code": "Document type abbreviation", "sequence": "Auto-incrementing number", "discipline_code": "Discipline identifier", "package_no": "Package number", "contract_no": "Contract number"}'::jsonb,
    TRUE,
    TRUE
),
(
    'org-organisations-all-uuid',
    'Generic Template',
    'Generic document numbering for all organization types',
    '{doc_type_code}{sequence:03d}-{discipline_code}',
    '{"doc_type_code": "Document type abbreviation", "sequence": "Auto-incrementing number", "discipline_code": "Discipline identifier"}'::jsonb,
    TRUE,
    TRUE
);

-- Insert default document types for Contracts Post Award (00435)
INSERT INTO document_types_by_discipline (
    discipline_code,
    discipline_name,
    document_type,
    document_type_code,
    numbering_pattern,
    numbering_explanation,
    organization_id,
    company_id
) VALUES 
-- Contracts Post Award document types
('00435', 'Contracts Post Award', 'Claim', 'CL', 'CL{sequence:03d}-{discipline_code}', 'Claim documents: CL001-00435, CL002-00435, etc.', 'org-organisations-epcm-uuid', 1),
('00435', 'Contracts Post Award', 'Contract Agreement', 'CA', 'CA{sequence:03d}-{discipline_code}', 'Contract agreements: CA001-00435, CA002-00435, etc.', 'org-organisations-epcm-uuid', 1),
('00435', 'Contracts Post Award', 'Correspondence', 'CO', 'CO{sequence:03d}-{discipline_code}', 'Correspondence: CO001-00435, CO002-00435, etc.', 'org-organisations-epcm-uuid', 1),
('00435', 'Contracts Post Award', 'Minutes of Meeting', 'MM', 'MM{sequence:03d}-{discipline_code}', 'Meeting minutes: MM001-00435, MM002-00435, etc.', 'org-organisations-epcm-uuid', 1),
('00435', 'Contracts Post Award', 'Request for Quotation', 'RFQ', 'RFQ{sequence:03d}-{discipline_code}', 'RFQ documents: RFQ001-00435, RFQ002-00435, etc.', 'org-organisations-epcm-uuid', 1),
('00435', 'Contracts Post Award', 'Site Instruction', 'SI', 'SI{sequence:03d}-{discipline_code}', 'Site instructions: SI001-00435, SI002-00435, etc.', 'org-organisations-epcm-uuid', 1),
('00435', 'Contracts Post Award', 'Variation Notice', 'VN', 'VN{sequence:03d}-{discipline_code}', 'Variation notices: VN001-00435, VN002-00435, etc.', 'org-organisations-epcm-uuid', 1),

-- Civil Engineering document types (00850)
('00850', 'Civil Engineering', 'Drawing', 'DRG', 'DRG{sequence:03d}-{discipline_code}', 'Civil drawings: DRG001-00850, DRG002-00850, etc.', 'org-organisations-epcm-uuid', 1),
('00850', 'Civil Engineering', 'Specification', 'SPEC', 'SPEC{sequence:03d}-{discipline_code}', 'Civil specifications: SPEC001-00850, SPEC002-00850, etc.', 'org-organisations-epcm-uuid', 1),
('00850', 'Civil Engineering', 'Calculation', 'CALC', 'CALC{sequence:03d}-{discipline_code}', 'Civil calculations: CALC001-00850, CALC002-00850, etc.', 'org-organisations-epcm-uuid', 1),
('00850', 'Civil Engineering', 'Report', 'RPT', 'RPT{sequence:03d}-{discipline_code}', 'Civil reports: RPT001-00850, RPT002-00850, etc.', 'org-organisations-epcm-uuid', 1),

-- Mechanical Engineering document types (00870)
('00870', 'Mechanical Engineering', 'Drawing', 'DRG', 'DRG{sequence:03d}-{discipline_code}', 'Mechanical drawings: DRG001-00870, DRG002-00870, etc.', 'org-organisations-epcm-uuid', 1),
('00870', 'Mechanical Engineering', 'Specification', 'SPEC', 'SPEC{sequence:03d}-{discipline_code}', 'Mechanical specifications: SPEC001-00870, SPEC002-00870, etc.', 'org-organisations-epcm-uuid', 1),
('00870', 'Mechanical Engineering', 'Data Sheet', 'DS', 'DS{sequence:03d}-{discipline_code}', 'Data sheets: DS001-00870, DS002-00870, etc.', 'org-organisations-epcm-uuid', 1),

-- Electrical Engineering document types (00860)
('00860', 'Electrical Engineering', 'Drawing', 'DRG', 'DRG{sequence:03d}-{discipline_code}', 'Electrical drawings: DRG001-00860, DRG002-00860, etc.', 'org-organisations-epcm-uuid', 1),
('00860', 'Electrical Engineering', 'Specification', 'SPEC', 'SPEC{sequence:03d}-{discipline_code}', 'Electrical specifications: SPEC001-00860, SPEC002-00860, etc.', 'org-organisations-epcm-uuid', 1),
('00860', 'Electrical Engineering', 'Schedule', 'SCH', 'SCH{sequence:03d}-{discipline_code}', 'Electrical schedules: SCH001-00860, SCH002-00860, etc.', 'org-organisations-epcm-uuid', 1);

-- Create a view for easy document type lookup
CREATE OR REPLACE VIEW v_document_types_lookup AS
SELECT 
    dt.id,
    dt.discipline_code,
    dt.discipline_name,
    dt.document_type,
    dt.document_type_code,
    dt.numbering_pattern,
    dt.numbering_explanation,
    dt.organization_id,
    dt.company_id,
    c.name as company_name,
    dt.is_active,
    dt.auto_increment_current,
    COALESCE(seq.current_number, dt.auto_increment_start) as next_number
FROM document_types_by_discipline dt
LEFT JOIN companies c ON dt.company_id = c.id
LEFT JOIN document_numbering_sequences seq ON seq.document_type_id = dt.id
WHERE dt.is_active = TRUE;

-- Grant necessary permissions
GRANT SELECT ON v_document_types_lookup TO authenticated;
GRANT EXECUTE ON FUNCTION generate_document_number TO authenticated;
GRANT EXECUTE ON FUNCTION cleanup_expired_temporary_uploads TO service_role;

-- Create a scheduled job to cleanup expired temporary uploads (requires pg_cron extension)
-- This would typically be set up separately in the database
-- SELECT cron.schedule('cleanup-temp-uploads', '0 2 * * *', 'SELECT cleanup_expired_temporary_uploads();');

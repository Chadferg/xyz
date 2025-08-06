-- Update document numbering system to use UUID company IDs
-- This migration updates all tables and functions to work with UUID company IDs

-- Step 1: Update document_types_by_discipline table
ALTER TABLE document_types_by_discipline 
DROP CONSTRAINT IF EXISTS document_types_by_discipline_company_id_fkey;

ALTER TABLE document_types_by_discipline 
ALTER COLUMN company_id TYPE UUID USING company_id::text::uuid;

ALTER TABLE document_types_by_discipline 
ADD CONSTRAINT document_types_by_discipline_company_id_fkey 
FOREIGN KEY (company_id) REFERENCES companies(id);

-- Step 2: Update temporary_uploads table
ALTER TABLE temporary_uploads 
DROP CONSTRAINT IF EXISTS temporary_uploads_company_id_fkey;

ALTER TABLE temporary_uploads 
ALTER COLUMN company_id TYPE UUID USING company_id::text::uuid;

ALTER TABLE temporary_uploads 
ADD CONSTRAINT temporary_uploads_company_id_fkey 
FOREIGN KEY (company_id) REFERENCES companies(id);

-- Step 3: Update document_numbering_methodologies table
ALTER TABLE document_numbering_methodologies 
DROP CONSTRAINT IF EXISTS document_numbering_methodologies_company_id_fkey;

ALTER TABLE document_numbering_methodologies 
ALTER COLUMN company_id TYPE UUID USING company_id::text::uuid;

ALTER TABLE document_numbering_methodologies 
ADD CONSTRAINT document_numbering_methodologies_company_id_fkey 
FOREIGN KEY (company_id) REFERENCES companies(id);

-- Step 4: Update the generate_document_number function to accept UUID
CREATE OR REPLACE FUNCTION generate_document_number(
    p_discipline_code VARCHAR(10),
    p_document_type VARCHAR(100),
    p_organization_id VARCHAR(255),
    p_company_id UUID,  -- Changed from INTEGER to UUID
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

-- Step 5: Update the view to work with UUID company IDs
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

-- Step 6: Update existing seed data to use the first UUID company
-- Get the first company UUID and update the seed data
DO $$
DECLARE
    first_company_uuid UUID;
BEGIN
    -- Get the first company UUID
    SELECT id INTO first_company_uuid FROM companies ORDER BY name LIMIT 1;
    
    IF first_company_uuid IS NOT NULL THEN
        -- Update existing document types to use the first company UUID
        UPDATE document_types_by_discipline 
        SET company_id = first_company_uuid 
        WHERE company_id IS NOT NULL;
        
        -- Update existing methodologies to use the first company UUID
        UPDATE document_numbering_methodologies 
        SET company_id = first_company_uuid 
        WHERE company_id IS NOT NULL;
        
        -- Update existing temporary uploads to use the first company UUID
        UPDATE temporary_uploads 
        SET company_id = first_company_uuid 
        WHERE company_id IS NOT NULL;
    END IF;
END $$;

-- Step 7: Grant permissions
GRANT SELECT ON v_document_types_lookup TO authenticated;
GRANT EXECUTE ON FUNCTION generate_document_number TO authenticated;

-- Verification queries
SELECT 'Document numbering system updated for UUID company IDs' as status;
SELECT 'Sample document types with UUID company IDs:' as info;
SELECT discipline_code, document_type, company_id, company_name 
FROM v_document_types_lookup 
LIMIT 5;

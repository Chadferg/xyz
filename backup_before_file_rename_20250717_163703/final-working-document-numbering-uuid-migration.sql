-- Final working migration for document numbering system to use UUID company IDs
-- This handles all edge cases including UUID MIN function issues

-- Step 1: Check if document numbering tables exist and have data
DO $$
BEGIN
    RAISE NOTICE 'Starting document numbering UUID migration...';
    
    -- Check if tables exist
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'document_types_by_discipline') THEN
        RAISE NOTICE 'document_types_by_discipline table exists';
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'temporary_uploads') THEN
        RAISE NOTICE 'temporary_uploads table exists';
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'document_numbering_methodologies') THEN
        RAISE NOTICE 'document_numbering_methodologies table exists';
    END IF;
END $$;

-- Step 2: Handle document_types_by_discipline table
DO $$
DECLARE
    first_company_uuid UUID;
    uuid_literal TEXT;
BEGIN
    -- Get the first company UUID
    SELECT id INTO first_company_uuid FROM companies ORDER BY name LIMIT 1;
    
    IF first_company_uuid IS NULL THEN
        RAISE EXCEPTION 'No companies found with UUID IDs. Please run the companies UUID migration first.';
    END IF;
    
    -- Convert UUID to string literal for use in dynamic SQL
    uuid_literal := quote_literal(first_company_uuid::text);
    
    RAISE NOTICE 'Using company UUID: %', first_company_uuid;
    
    -- Check if document_types_by_discipline table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'document_types_by_discipline') THEN
        -- Drop foreign key constraint if it exists
        IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
                  WHERE constraint_name = 'document_types_by_discipline_company_id_fkey') THEN
            ALTER TABLE document_types_by_discipline 
            DROP CONSTRAINT document_types_by_discipline_company_id_fkey;
            RAISE NOTICE 'Dropped document_types_by_discipline foreign key constraint';
        END IF;
        
        -- Drop unique constraint temporarily if it exists
        IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
                  WHERE constraint_name = 'document_types_by_discipline_discipline_code_document_type__key') THEN
            ALTER TABLE document_types_by_discipline 
            DROP CONSTRAINT document_types_by_discipline_discipline_code_document_type__key;
            RAISE NOTICE 'Dropped unique constraint temporarily';
        END IF;
        
        -- Check current column type
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                  WHERE table_name = 'document_types_by_discipline' 
                  AND column_name = 'company_id' 
                  AND data_type = 'integer') THEN
            
            -- Remove duplicates using ROW_NUMBER() instead of MIN() with UUID
            DELETE FROM document_types_by_discipline 
            WHERE id IN (
                SELECT id FROM (
                    SELECT id, 
                           ROW_NUMBER() OVER (
                               PARTITION BY discipline_code, document_type, organization_id 
                               ORDER BY created_at ASC
                           ) as rn
                    FROM document_types_by_discipline
                ) ranked
                WHERE rn > 1
            );
            
            RAISE NOTICE 'Removed duplicate document types';
            
            -- Use dynamic SQL to change the column type with the UUID literal
            EXECUTE format('ALTER TABLE document_types_by_discipline ALTER COLUMN company_id TYPE UUID USING %s::UUID', uuid_literal);
            
            RAISE NOTICE 'Updated document_types_by_discipline company_id to UUID';
        ELSE
            RAISE NOTICE 'document_types_by_discipline.company_id is already UUID or does not exist';
        END IF;
        
        -- Re-add unique constraint
        ALTER TABLE document_types_by_discipline 
        ADD CONSTRAINT document_types_by_discipline_discipline_code_document_type__key 
        UNIQUE (discipline_code, document_type, organization_id, company_id);
        
        -- Re-add foreign key constraint
        ALTER TABLE document_types_by_discipline 
        ADD CONSTRAINT document_types_by_discipline_company_id_fkey 
        FOREIGN KEY (company_id) REFERENCES companies(id);
    END IF;
END $$;

-- Step 3: Handle temporary_uploads table
DO $$
DECLARE
    first_company_uuid UUID;
    uuid_literal TEXT;
BEGIN
    -- Get the first company UUID
    SELECT id INTO first_company_uuid FROM companies ORDER BY name LIMIT 1;
    uuid_literal := quote_literal(first_company_uuid::text);
    
    -- Check if temporary_uploads table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'temporary_uploads') THEN
        -- Drop foreign key constraint if it exists
        IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
                  WHERE constraint_name = 'temporary_uploads_company_id_fkey') THEN
            ALTER TABLE temporary_uploads 
            DROP CONSTRAINT temporary_uploads_company_id_fkey;
            RAISE NOTICE 'Dropped temporary_uploads foreign key constraint';
        END IF;
        
        -- Check current column type
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                  WHERE table_name = 'temporary_uploads' 
                  AND column_name = 'company_id' 
                  AND data_type = 'integer') THEN
            
            -- Use dynamic SQL to change the column type
            EXECUTE format('ALTER TABLE temporary_uploads ALTER COLUMN company_id TYPE UUID USING %s::UUID', uuid_literal);
            
            RAISE NOTICE 'Updated temporary_uploads company_id to UUID';
        ELSE
            RAISE NOTICE 'temporary_uploads.company_id is already UUID or does not exist';
        END IF;
        
        -- Re-add foreign key constraint
        ALTER TABLE temporary_uploads 
        ADD CONSTRAINT temporary_uploads_company_id_fkey 
        FOREIGN KEY (company_id) REFERENCES companies(id);
    END IF;
END $$;

-- Step 4: Handle document_numbering_methodologies table
DO $$
DECLARE
    first_company_uuid UUID;
    uuid_literal TEXT;
BEGIN
    -- Get the first company UUID
    SELECT id INTO first_company_uuid FROM companies ORDER BY name LIMIT 1;
    uuid_literal := quote_literal(first_company_uuid::text);
    
    -- Check if document_numbering_methodologies table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'document_numbering_methodologies') THEN
        -- Drop foreign key constraint if it exists
        IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
                  WHERE constraint_name = 'document_numbering_methodologies_company_id_fkey') THEN
            ALTER TABLE document_numbering_methodologies 
            DROP CONSTRAINT document_numbering_methodologies_company_id_fkey;
            RAISE NOTICE 'Dropped document_numbering_methodologies foreign key constraint';
        END IF;
        
        -- Drop unique constraint temporarily if it exists
        IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
                  WHERE constraint_name = 'document_numbering_methodologies_organization_id_company_i_key') THEN
            ALTER TABLE document_numbering_methodologies 
            DROP CONSTRAINT document_numbering_methodologies_organization_id_company_i_key;
            RAISE NOTICE 'Dropped methodologies unique constraint temporarily';
        END IF;
        
        -- Check current column type
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                  WHERE table_name = 'document_numbering_methodologies' 
                  AND column_name = 'company_id' 
                  AND data_type = 'integer') THEN
            
            -- Remove duplicates using ROW_NUMBER()
            DELETE FROM document_numbering_methodologies 
            WHERE id IN (
                SELECT id FROM (
                    SELECT id, 
                           ROW_NUMBER() OVER (
                               PARTITION BY organization_id, methodology_name 
                               ORDER BY created_at ASC
                           ) as rn
                    FROM document_numbering_methodologies
                ) ranked
                WHERE rn > 1
            );
            
            -- Use dynamic SQL to change the column type
            EXECUTE format('ALTER TABLE document_numbering_methodologies ALTER COLUMN company_id TYPE UUID USING %s::UUID', uuid_literal);
            
            RAISE NOTICE 'Updated document_numbering_methodologies company_id to UUID';
        ELSE
            RAISE NOTICE 'document_numbering_methodologies.company_id is already UUID or does not exist';
        END IF;
        
        -- Re-add unique constraint
        ALTER TABLE document_numbering_methodologies 
        ADD CONSTRAINT document_numbering_methodologies_organization_id_company_i_key 
        UNIQUE (organization_id, company_id, methodology_name);
        
        -- Re-add foreign key constraint
        ALTER TABLE document_numbering_methodologies 
        ADD CONSTRAINT document_numbering_methodologies_company_id_fkey 
        FOREIGN KEY (company_id) REFERENCES companies(id);
    END IF;
END $$;

-- Step 5: Drop existing function and create new one with UUID parameter
DROP FUNCTION IF EXISTS generate_document_number(VARCHAR(10), VARCHAR(100), VARCHAR(255), INTEGER, JSONB);
DROP FUNCTION IF EXISTS generate_document_number(VARCHAR(10), VARCHAR(100), VARCHAR(255), UUID, JSONB);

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

-- Step 6: Update the view to work with UUID company IDs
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

-- Step 7: Grant permissions
GRANT SELECT ON v_document_types_lookup TO authenticated;
GRANT EXECUTE ON FUNCTION generate_document_number TO authenticated;

-- Verification
SELECT 'Document numbering system migration completed' as status;
SELECT 'Companies in system:' as info;
SELECT id, name FROM companies LIMIT 3;

-- Check if document types exist and show sample
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM document_types_by_discipline LIMIT 1) THEN
        RAISE NOTICE 'Sample document types with UUID company IDs:';
    ELSE
        RAISE NOTICE 'No document types found - you may need to populate the document numbering system';
    END IF;
END $$;

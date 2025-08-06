-- Drop existing generate_document_number functions to resolve conflicts
DROP FUNCTION IF EXISTS generate_document_number(TEXT, TEXT, TEXT, INTEGER, JSONB);
DROP FUNCTION IF EXISTS generate_document_number(TEXT, TEXT, TEXT, INTEGER);
DROP FUNCTION IF EXISTS generate_document_number;

-- Now create the correct function
CREATE OR REPLACE FUNCTION generate_document_number(
    p_discipline_code TEXT,
    p_document_type TEXT,
    p_organization_id TEXT,
    p_company_id INTEGER,
    p_context JSONB DEFAULT '{}'::jsonb
)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    doc_config RECORD;
    next_sequence INTEGER;
    generated_number TEXT;
    padded_sequence TEXT;
BEGIN
    -- Get document type configuration
    SELECT *
    INTO doc_config
    FROM document_types_by_discipline
    WHERE discipline_code = p_discipline_code
      AND document_type = p_document_type
      AND organization_id = p_organization_id
      AND company_id = p_company_id
      AND is_active = true;

    -- Check if configuration exists
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Document type configuration not found for discipline: %, type: %, org: %, company: %', 
            p_discipline_code, p_document_type, p_organization_id, p_company_id;
    END IF;

    -- Get and increment the sequence number
    UPDATE document_types_by_discipline
    SET auto_increment_current = auto_increment_current + 1
    WHERE id = doc_config.id
    RETURNING auto_increment_current INTO next_sequence;

    -- Pad the sequence number to 3 digits
    padded_sequence := LPAD(next_sequence::TEXT, 3, '0');

    -- Generate the document number by replacing placeholders
    generated_number := doc_config.numbering_pattern;
    generated_number := REPLACE(generated_number, '{sequence}', padded_sequence);
    generated_number := REPLACE(generated_number, '{discipline_code}', p_discipline_code);

    -- Handle context-based replacements
    IF p_context ? 'package_no' THEN
        generated_number := REPLACE(generated_number, '{package_no}', p_context->>'package_no');
    END IF;

    IF p_context ? 'contract_no' THEN
        generated_number := REPLACE(generated_number, '{contract_no}', p_context->>'contract_no');
    END IF;

    IF p_context ? 'project_id' THEN
        generated_number := REPLACE(generated_number, '{project_id}', p_context->>'project_id');
    END IF;

    RETURN generated_number;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Error generating document number: %', SQLERRM;
END;
$$;

-- Test the function
SELECT generate_document_number(
    '00435',
    'Minutes of Meeting',
    'org-organisations-epcm-uuid',
    5,
    '{"project_id": "27"}'::jsonb
) AS test_result;

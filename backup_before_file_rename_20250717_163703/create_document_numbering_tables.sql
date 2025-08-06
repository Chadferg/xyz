-- Document Types Table
CREATE TABLE IF NOT EXISTS document_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discipline_code VARCHAR(5) NOT NULL,
  document_type VARCHAR(100) NOT NULL,
  organization_id UUID NOT NULL,
  numbering_pattern TEXT NOT NULL,
  sequence_number INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  UNIQUE(discipline_code, document_type, organization_id)
);

-- Numbering Methodologies Table
CREATE TABLE IF NOT EXISTS numbering_methodologies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  organization_id UUID NOT NULL,
  pattern_template TEXT NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Numbering Patterns Table
CREATE TABLE IF NOT EXISTS numbering_patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  organization_id UUID NOT NULL,
  pattern TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Numbering Configuration Table
CREATE TABLE IF NOT EXISTS numbering_config (
  organization_id UUID PRIMARY KEY,
  config JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Temporary Uploads Table
CREATE TABLE IF NOT EXISTS temporary_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  organization_id UUID,
  company_id UUID,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type VARCHAR(100) NOT NULL,
  document_type VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

-- Document Number Sequence Table
CREATE TABLE IF NOT EXISTS document_number_sequences (
  discipline_code VARCHAR(5) NOT NULL,
  document_type VARCHAR(100) NOT NULL,
  organization_id UUID NOT NULL,
  current_value INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (discipline_code, document_type, organization_id)
);

-- Function to generate document numbers
CREATE OR REPLACE FUNCTION generate_document_number(
  p_discipline_code VARCHAR(5),
  p_document_type VARCHAR(100),
  p_organization_id UUID,
  p_context JSONB DEFAULT '{}'
) RETURNS TEXT AS $$
DECLARE
  v_pattern TEXT;
  v_doc_number TEXT;
  v_sequence INTEGER;
  v_year TEXT := TO_CHAR(CURRENT_DATE, 'YYYY');
  v_month TEXT := TO_CHAR(CURRENT_DATE, 'MM');
  v_day TEXT := TO_CHAR(CURRENT_DATE, 'DD');
  v_org_code TEXT;
  v_contract_no TEXT;
  v_package_no TEXT;
BEGIN
  -- Get the numbering pattern for this document type
  SELECT numbering_pattern INTO v_pattern
  FROM document_types
  WHERE discipline_code = p_discipline_code
    AND document_type = p_document_type
    AND organization_id = p_organization_id;

  IF v_pattern IS NULL THEN
    RAISE EXCEPTION 'No numbering pattern found for discipline: %, document type: %, organization: %',
      p_discipline_code, p_document_type, p_organization_id;
  END IF;

  -- Get next sequence number
  INSERT INTO document_number_sequences (discipline_code, document_type, organization_id, current_value)
  VALUES (p_discipline_code, p_document_type, p_organization_id, 1)
  ON CONFLICT (discipline_code, document_type, organization_id)
  DO UPDATE SET current_value = document_number_sequences.current_value + 1
  RETURNING current_value INTO v_sequence;

  -- Extract context values
  v_org_code := COALESCE(p_context->>'org_code', '');
  v_contract_no := COALESCE(p_context->>'contract_no', '');
  v_package_no := COALESCE(p_context->>'package_no', '');

  -- Generate the document number by replacing placeholders
  v_doc_number := v_pattern;
  v_doc_number := REPLACE(v_doc_number, '{year}', v_year);
  v_doc_number := REPLACE(v_doc_number, '{month}', v_month);
  v_doc_number := REPLACE(v_doc_number, '{day}', v_day);
  v_doc_number := REPLACE(v_doc_number, '{discipline}', p_discipline_code);
  v_doc_number := REPLACE(v_doc_number, '{doc_type}', p_document_type);
  v_doc_number := REPLACE(v_doc_number, '{org_code}', v_org_code);
  v_doc_number := REPLACE(v_doc_number, '{sequence}', LPAD(v_sequence::TEXT, 3, '0'));
  v_doc_number := REPLACE(v_doc_number, '{contract}', v_contract_no);
  v_doc_number := REPLACE(v_doc_number, '{package}', v_package_no);

  RETURN v_doc_number;
END;
$$ LANGUAGE plpgsql;

-- Function to preview document numbers
CREATE OR REPLACE FUNCTION preview_document_number(
  p_discipline_code VARCHAR(5),
  p_document_type VARCHAR(100),
  p_organization_id UUID,
  p_context JSONB DEFAULT '{}'
) RETURNS JSONB AS $$
DECLARE
  v_pattern TEXT;
  v_samples JSONB;
  v_year TEXT := TO_CHAR(CURRENT_DATE, 'YYYY');
  v_month TEXT := TO_CHAR(CURRENT_DATE, 'MM');
  v_day TEXT := TO_CHAR(CURRENT_DATE, 'DD');
  v_org_code TEXT;
  v_contract_no TEXT;
  v_package_no TEXT;
BEGIN
  -- Get the numbering pattern for this document type
  SELECT numbering_pattern INTO v_pattern
  FROM document_types
  WHERE discipline_code = p_discipline_code
    AND document_type = p_document_type
    AND organization_id = p_organization_id;

  IF v_pattern IS NULL THEN
    RAISE EXCEPTION 'No numbering pattern found for discipline: %, document type: %, organization: %',
      p_discipline_code, p_document_type, p_organization_id;
  END IF;

  -- Extract context values
  v_org_code := COALESCE(p_context->>'org_code', '');
  v_contract_no := COALESCE(p_context->>'contract_no', '');
  v_package_no := COALESCE(p_context->>'package_no', '');

  -- Generate sample numbers
  v_samples := jsonb_build_array(
    REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
      v_pattern,
      '{year}', v_year),
      '{month}', v_month),
      '{day}', v_day),
      '{discipline}', p_discipline_code),
      '{doc_type}', p_document_type),
      '{org_code}', v_org_code),
      '{sequence}', '001'),
      '{contract}', v_contract_no),
      '{package}', v_package_no),
    REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
      v_pattern,
      '{year}', v_year),
      '{month}', v_month),
      '{day}', v_day),
      '{discipline}', p_discipline_code),
      '{doc_type}', p_document_type),
      '{org_code}', v_org_code),
      '{sequence}', '002'),
      '{contract}', v_contract_no),
      '{package}', v_package_no),
    REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
      v_pattern,
      '{year}', v_year),
      '{month}', v_month),
      '{day}', v_day),
      '{discipline}', p_discipline_code),
      '{doc_type}', p_document_type),
      '{org_code}', v_org_code),
      '{sequence}', '003'),
      '{contract}', v_contract_no),
      '{package}', v_package_no)
  );

  RETURN jsonb_build_object(
      'pattern', v_pattern,
      'samples', v_samples,
      'placeholders', jsonb_build_object(
        'year', v_year,
        'month', v_month,
        'day', v_day,
        'discipline', p_discipline_code,
        'doc_type', p_document_type,
        'org_code', v_org_code,
        'contract', v_contract_no,
        'package', v_package_no
      )
    );
END;
$$ LANGUAGE plpgsql;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_document_types_org ON document_types(organization_id);
CREATE INDEX IF NOT EXISTS idx_document_types_discipline ON document_types(discipline_code);
CREATE INDEX IF NOT EXISTS idx_temporary_uploads_user ON temporary_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_temporary_uploads_expires ON temporary_uploads(expires_at);

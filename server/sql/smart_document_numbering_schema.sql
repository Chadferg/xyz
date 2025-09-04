/**
 * Smart Document Numbering System Database Schema
 * Advanced intelligent document numbering with rules engine
 *
 * Features:
 * - Flexible pattern templates with variables
 * - Intelligent sequence management with reset rules
 * - Multi-level context-aware numbering
 * - Compliance-ready audit trails
 * - Performance-optimized concurrent numbering
 * - Rule inheritance and cascading
 * - Integration with existing document system
 */

-- =============================================
-- SMART DOCUMENT NUMBERING TABLES
-- =============================================

-- Document numbering rules and configurations
CREATE TABLE IF NOT EXISTS document_numbering_rules (
  id BIGSERIAL PRIMARY KEY,
  rule_name VARCHAR(200) NOT NULL,
  rule_description TEXT,
  organization_id BIGINT,
  discipline_code VARCHAR(10),
  document_type VARCHAR(100),
  is_global BOOLEAN DEFAULT false, -- Apply to all organizations if true
  is_default BOOLEAN DEFAULT false, -- Default rule for discipline/type

  -- Pattern template system
  numbering_pattern TEXT NOT NULL, -- Template: "{DISC}-{TYPE}-{SEQ:000}"

  -- Sequence configuration
  sequence_format VARCHAR(50) DEFAULT '000', -- 000, 00, ####, AA, A
  sequence_length INTEGER DEFAULT 3,
  sequence_start INTEGER DEFAULT 1,
  sequence_increment INTEGER DEFAULT 1,

  -- Auto-increment and reset rules
  auto_increment BOOLEAN DEFAULT true,
  reset_on_year BOOLEAN DEFAULT false,
  reset_on_month BOOLEAN DEFAULT false,
  reset_on_day BOOLEAN DEFAULT false,
  reset_on_organization BOOLEAN DEFAULT true,
  reset_on_discipline BOOLEAN DEFAULT false,
  reset_on_document_type BOOLEAN DEFAULT false,

  -- Validation and constraints
  allow_duplicates BOOLEAN DEFAULT false,
  uniqueness_scope VARCHAR(50) DEFAULT 'organization', -- global, organization, discipline, type
  maximum_sequence INTEGER, -- Cap on sequence number

  -- Integration with routing workflows
  routing_template_id BIGINT REFERENCES document_routing_templates(id),

  -- Status and metadata
  is_active BOOLEAN DEFAULT true,
  priority INTEGER DEFAULT 100, -- Higher priority rules are evaluated first
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Numbering variables (dynamic values for templates)
CREATE TABLE IF NOT EXISTS numbering_variables (
  id BIGSERIAL PRIMARY KEY,
  rule_id BIGINT REFERENCES document_numbering_rules(id) ON DELETE CASCADE,
  variable_name VARCHAR(100) NOT NULL, -- DISC, TYPE, SEQ, YEAR, MONTH, etc.
  variable_type VARCHAR(50) NOT NULL, -- static, dynamic, sequence, date
  default_value TEXT,
  value_expression TEXT, -- SQL expression or computation logic
  position INTEGER NOT NULL, -- Order in pattern
  overwrite_allowed BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Document numbering sequences (current counters)
CREATE TABLE IF NOT EXISTS numbering_sequences (
  id BIGSERIAL PRIMARY KEY,
  rule_id BIGINT REFERENCES document_numbering_rules(id),
  context_hash VARCHAR(100) NOT NULL, -- SHA256 hash of context variables

  -- Current sequence state
  last_sequence INTEGER DEFAULT 0,
  last_used_at TIMESTAMPTZ,
  last_used_by UUID REFERENCES users(id),

  -- Reset tracking
  reset_year INTEGER,
  reset_month INTEGER,
  reset_day INTEGER,
  reset_hour INTEGER,
  sequence_cycle INTEGER DEFAULT 1, -- For handling sequence wrapping

  -- Performance optimization
  sequence_lock TIMESTAMPTZ, -- Prevent concurrent modifications
  lock_timeout_seconds INTEGER DEFAULT 30,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(rule_id, context_hash)
);

-- Generated document numbers (complete audit trail)
CREATE TABLE IF NOT EXISTS generated_numbers (
  id BIGSERIAL PRIMARY KEY,
  document_id BIGINT REFERENCES a_00900_doccontrol_documents(id),
  version_id BIGINT REFERENCES a_00900_doccontrol_document_versions(id),

  -- Numbering rule that generated this
  rule_id BIGINT REFERENCES document_numbering_rules(id),
  rule_applied_at TIMESTAMPTZ DEFAULT NOW(),

  -- Generated number and context
  document_number VARCHAR(300) NOT NULL,
  original_number_hash VARCHAR(64), -- SHA256 for duplicate detection
  context_snapshot JSONB, -- Complete context at generation time

  -- Generation metadata
  generated_by UUID REFERENCES users(id),
  generated_ip_address INET,
  user_agent TEXT,
  generation_method VARCHAR(50) DEFAULT 'api', -- api, batch, manual

  -- Compliance and audit
  compliance_flags JSONB,
  audit_notes TEXT,

  generated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(document_number, rule_id) -- Prevent duplicate numbers per rule
);

-- Numbering preview and simulation
CREATE TABLE IF NOT EXISTS numbering_previews (
  id BIGSERIAL PRIMARY KEY,
  rule_id BIGINT REFERENCES document_numbering_rules(id),
  context_data JSONB,
  preview_count INTEGER DEFAULT 1,
  preview_numbers TEXT[],
  previewed_by UUID REFERENCES users(id),
  previewed_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '1 hour')
);

-- Numbering batch operations
CREATE TABLE IF NOT EXISTS numbering_batch_jobs (
  id BIGSERIAL PRIMARY KEY,
  job_name VARCHAR(200) NOT NULL,
  rule_id BIGINT REFERENCES document_numbering_rules(id),
  organization_id BIGINT,

  -- Batch parameter context
  context_base JSONB,
  batch_size INTEGER NOT NULL,
  reservation_size INTEGER DEFAULT 100, -- Reserve blocks of numbers

  -- Execution status
  status VARCHAR(50) DEFAULT 'pending', -- pending, running, completed, failed, cancelled
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,

  -- Results
  numbers_generated INTEGER DEFAULT 0,
  numbers_reserved INTEGER DEFAULT 0,
  reserved_numbers INTEGER[][], -- Array of [start, end] ranges

  -- Error handling
  errors JSONB,
  error_count INTEGER DEFAULT 0,

  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SMART NUMBERING INDEXES
-- =============================================

-- Core lookup indexes
CREATE INDEX IF NOT EXISTS idx_numbering_rules_active ON document_numbering_rules(is_active);
CREATE INDEX IF NOT EXISTS idx_numbering_rules_priority ON document_numbering_rules(is_active, priority DESC, discipline_code, document_type);
CREATE INDEX IF NOT EXISTS idx_numbering_rules_lookup ON document_numbering_rules(organization_id, discipline_code, document_type, is_active);

-- Sequence management indexes
CREATE INDEX IF NOT EXISTS idx_sequences_rule_hash ON numbering_sequences(rule_id, context_hash);
CREATE INDEX IF NOT EXISTS idx_sequences_last_used ON numbering_sequences(last_used_at);
CREATE INDEX IF NOT EXISTS idx_sequences_reset ON numbering_sequences(reset_year, reset_month, reset_day);

-- Audit and history indexes
CREATE INDEX IF NOT EXISTS idx_generated_numbers_rule ON generated_numbers(rule_id, generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_generated_numbers_doc ON generated_numbers(document_id);
CREATE INDEX IF NOT EXISTS idx_generated_numbers_hash ON generated_numbers(original_number_hash);

-- Performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_generated_numbers_number ON generated_numbers(document_number);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_generated_numbers_created ON generated_numbers(generated_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_batch_jobs_status ON numbering_batch_jobs(status, created_at);

-- =============================================
-- SMART NUMBERING FUNCTIONS
-- =============================================

-- Function to get next sequence number with intelligent handling
CREATE OR REPLACE FUNCTION fn_get_next_sequence(
  p_rule_id BIGINT,
  p_context_hash VARCHAR(100),
  p_reset_year INTEGER DEFAULT NULL,
  p_reset_month INTEGER DEFAULT NULL,
  p_reset_day INTEGER DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
  v_sequence_record RECORD;
  v_next_sequence INTEGER;
  v_reset_needed BOOLEAN := false;
  v_lock_timeout TIMESTAMP;
BEGIN
  -- Set lock to prevent concurrent access
  v_lock_timeout := NOW() + INTERVAL '30 seconds';

  -- Check if reset is needed (using rule's reset configuration)
  SELECT
    CASE
      WHEN r.reset_on_year AND ns.reset_year != EXTRACT(YEAR FROM NOW()) THEN true
      WHEN r.reset_on_month AND ns.reset_month != EXTRACT(MONTH FROM NOW()) THEN true
      WHEN r.reset_on_day AND ns.reset_day != EXTRACT(DAY FROM NOW()) THEN true
      ELSE false
    END as reset_needed,
    ns.*,
    r.sequence_start,
    r.reset_on_year,
    r.reset_on_month,
    r.reset_on_day
  INTO v_sequence_record
  FROM numbering_sequences ns
  JOIN document_numbering_rules r ON r.id = ns.rule_id
  WHERE ns.rule_id = p_rule_id AND ns.context_hash = p_context_hash;

  -- If record doesn't exist or reset needed, create/update
  IF NOT FOUND OR v_sequence_record.reset_needed THEN
    -- Handle reset scenario
    IF FOUND AND v_sequence_record.reset_needed THEN
      v_next_sequence := v_sequence_record.sequence_start;
    ELSE
      v_next_sequence := COALESCE(v_sequence_record.sequence_start, 1);
    END IF;

    -- Upsert sequence record
    INSERT INTO numbering_sequences (
      rule_id, context_hash, last_sequence,
      reset_year, reset_month, reset_day,
      last_used_at, sequence_lock
    ) VALUES (
      p_rule_id,
      p_context_hash,
      v_next_sequence - 1, -- -1 because we'll increment it
      COALESCE(p_reset_year, EXTRACT(YEAR FROM NOW())::INTEGER),
      COALESCE(p_reset_month, EXTRACT(MONTH FROM NOW())::INTEGER),
      COALESCE(p_reset_day, EXTRACT(DAY FROM NOW())::INTEGER),
      NOW(),
      v_lock_timeout
    ) ON CONFLICT (rule_id, context_hash) DO UPDATE SET
      last_sequence = CASE
        WHEN EXCLUDED.reset_year != numbering_sequences.reset_year AND document_numbering_rules.reset_on_year THEN document_numbering_rules.sequence_start
        WHEN EXCLUDED.reset_month != numbering_sequences.reset_month AND document_numbering_rules.reset_on_month THEN document_numbering_rules.sequence_start
        WHEN EXCLUDED.reset_day != numbering_sequences.reset_day AND document_numbering_rules.reset_on_day THEN document_numbering_rules.sequence_start
        ELSE EXCLUDED.last_sequence
      END,
      reset_year = EXCLUDED.reset_year,
      reset_month = EXCLUDED.reset_month,
      reset_day = EXCLUDED.reset_day,
      last_used_at = EXCLUDED.last_used_at,
      updated_at = NOW()
    FROM document_numbering_rules
    WHERE document_numbering_rules.id = p_rule_id;

  END IF;

  -- Now get and increment the sequence
  UPDATE numbering_sequences
  SET
    last_sequence = last_sequence + (
      SELECT sequence_increment FROM document_numbering_rules WHERE id = p_rule_id
    ),
    last_used_at = NOW(),
    updated_at = NOW()
  WHERE rule_id = p_rule_id AND context_hash = p_context_hash
  RETURNING last_sequence INTO v_next_sequence;

  -- Clear the lock
  UPDATE numbering_sequences
  SET sequence_lock = NULL
  WHERE rule_id = p_rule_id AND context_hash = p_context_hash;

  RETURN v_next_sequence;

END;
$$ LANGUAGE plpgsql;

-- Function to generate document number from rule template
CREATE OR REPLACE FUNCTION fn_generate_document_number(
  p_rule_id BIGINT,
  p_context_data JSONB,
  p_sequence_override INTEGER DEFAULT NULL
)
RETURNS VARCHAR(300) AS $$
DECLARE
  v_rule RECORD;
  v_pattern TEXT;
  v_context_hash VARCHAR(100);
  v_sequence_number INTEGER;
  v_generated_number VARCHAR(300);
BEGIN
  -- Get rule configuration
  SELECT * INTO v_rule FROM document_numbering_rules WHERE id = p_rule_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Document numbering rule % not found', p_rule_id;
  END IF;

  -- Generate context hash for sequence lookup
  v_context_hash := encode(
    digest(
      COALESCE(jsonb_extract_path_text(p_context_data, 'organization_id'), '') ||
      COALESCE(jsonb_extract_path_text(p_context_data, 'discipline_code'), '') ||
      COALESCE(jsonb_extract_path_text(p_context_data, 'document_type'), ''),
      'sha256'
    ),
    'hex'
  );

  -- Get next sequence (or use override)
  v_sequence_number := COALESCE(
    p_sequence_override,
    fn_get_next_sequence(
      p_rule_id,
      v_context_hash,
      jsonb_extract_path_text(p_context_data, 'reset_year')::INTEGER,
      jsonb_extract_path_text(p_context_data, 'reset_month')::INTEGER,
      jsonb_extract_path_text(p_context_data, 'reset_day')::INTEGER
    )
  );

  -- Start with the base pattern
  v_pattern := v_rule.numbering_pattern;

  -- Replace variables in pattern
  -- DISC -> discipline code
  v_pattern := REPLACE(v_pattern, '{DISC}', COALESCE(jsonb_extract_path_text(p_context_data, 'discipline_code'), v_rule.discipline_code, '99'));
  v_pattern := REPLACE(v_pattern, '{disc}', LOWER(COALESCE(jsonb_extract_path_text(p_context_data, 'discipline_code'), v_rule.discipline_code, '99')));

  -- TYPE -> document type with formatting
  v_pattern := REPLACE(v_pattern, '{TYPE}', COALESCE(jsonb_extract_path_text(p_context_data, 'document_type_code'), UPPER(LEFT(v_rule.document_type, 3))));
  v_pattern := REPLACE(v_pattern, '{type}', LOWER(COALESCE(jsonb_extract_path_text(p_context_data, 'document_type_code'), LOWER(LEFT(v_rule.document_type, 3)))));

  -- SEQ -> sequence number with formatting
  v_pattern := REPLACE(v_pattern, '{SEQ}', fn_format_sequence(v_sequence_number, v_rule.sequence_format));
  v_pattern := REPLACE(v_pattern, '{seq}', LOWER(fn_format_sequence(v_sequence_number, v_rule.sequence_format)));

  -- YEAR, MONTH, DAY
  v_pattern := REPLACE(v_pattern, '{YEAR}', TO_CHAR(CURRENT_DATE, 'YYYY'));
  v_pattern := REPLACE(v_pattern, '{yyyy}', TO_CHAR(CURRENT_DATE, 'YYYY'));
  v_pattern := REPLACE(v_pattern, '{YY}', TO_CHAR(CURRENT_DATE, 'YY'));
  v_pattern := REPLACE(v_pattern, '{yy}', TO_CHAR(CURRENT_DATE, 'YY'));

  v_pattern := REPLACE(v_pattern, '{MONTH}', TO_CHAR(CURRENT_DATE, 'MM'));
  v_pattern := REPLACE(v_pattern, '{mm}', TO_CHAR(CURRENT_DATE, 'MM'));

  v_pattern := REPLACE(v_pattern, '{DAY}', TO_CHAR(CURRENT_DATE, 'DD'));
  v_pattern := REPLACE(v_pattern, '{dd}', TO_CHAR(CURRENT_DATE, 'DD'));

  -- CONTRACT, PACKAGE, etc. from context
  v_pattern := REPLACE(v_pattern, '{CONTRACT}', COALESCE(jsonb_extract_path_text(p_context_data, 'contract_number'), ''));
  v_pattern := REPLACE(v_pattern, '{PACKAGE}', COALESCE(jsonb_extract_path_text(p_context_data, 'package_number'), ''));
  v_pattern := REPLACE(v_pattern, '{PROJECT}', COALESCE(jsonb_extract_path_text(p_context_data, 'project_number'), ''));

  -- Handle fixed width formatting
  v_pattern := REGEXP_REPLACE(v_pattern, '\{SEQ:(\d+)\}', fn_format_sequence(v_sequence_number, '0'::varchar || '\1'));
  v_pattern := REGEXP_REPLACE(v_pattern, '\{SEQ:(#+)\}', fn_format_sequence(v_sequence_number, '\1'));

  -- Final cleanup (remove any unhandled variables)
  v_pattern := REGEXP_REPLACE(v_pattern, '\{[^{}]+\}', '');

  RETURN TRIM(v_pattern);

END;
$$ LANGUAGE plpgsql;

-- Helper function for sequence formatting
CREATE OR REPLACE FUNCTION fn_format_sequence(
  p_sequence INTEGER,
  p_format VARCHAR(50)
)
RETURNS VARCHAR(10) AS $$
DECLARE
  v_result VARCHAR(10);
BEGIN
  CASE
    WHEN p_format ~ '^0+$' THEN
      -- Left-padded zeros: 000, 00, 0
      v_result := LPAD(p_sequence::VARCHAR(10), LENGTH(p_format), '0');

    WHEN p_format ~ '^#+$' THEN
      -- No padding/#: ###, ##
      v_result := p_sequence::VARCHAR(10);

    WHEN p_format ~ '^[A-Z]+$' THEN
      -- Alphabetic sequence: A, AA, AAA
      v_result := fn_number_to_alpha(p_sequence, LENGTH(p_format));

    WHEN p_format ~ '^[a-z]+$' THEN
      -- Lowercase alphabetic: a, aa, aaa
      v_result := LOWER(fn_number_to_alpha(p_sequence, LENGTH(p_format)));

    ELSE
      -- Default to zero-padded
      v_result := LPAD(p_sequence::VARCHAR(10), 3, '0');
  END CASE;

  RETURN v_result;
END;
$$ LANGUAGE plpgsql;

-- Helper function for alphabetic sequences
CREATE OR REPLACE FUNCTION fn_number_to_alpha(
  p_number INTEGER,
  p_length INTEGER DEFAULT 1
)
RETURNS VARCHAR(5) AS $$
DECLARE
  v_alpha VARCHAR(5) := '';
  v_char_code INTEGER;
  i INTEGER := 0;
BEGIN
  WHILE i < p_length AND p_number > 0 LOOP
    p_number := p_number - 1;
    v_char_code := (p_number % 26) + 65; -- A=65 in ASCII
    v_alpha := CHR(v_char_code) || v_alpha;
    p_number := p_number / 26;
    i := i + 1;
  END LOOP;

  -- Pad with A's if needed
  WHILE LENGTH(v_alpha) < p_length LOOP
    v_alpha := 'A' || v_alpha;
  END LOOP;

  RETURN v_alpha;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- SAMPLE DATA & TESTING
-- =============================================

-- Insert sample numbering rules
INSERT INTO document_numbering_rules (
  rule_name, rule_description, organization_id, discipline_code, document_type,
  numbering_pattern, sequence_format, sequence_start,
  auto_increment, reset_on_organization, uniqueness_scope,
  creator_id, priority
) VALUES
-- Construction documents
('Construction Standard', 'Standard numbering for construction documents', NULL, '00300', NULL,
 '{DISC}-{TYPE}-{SEQ:000}', '000', 1,
 true, true, 'organization',
 (SELECT id FROM users LIMIT 1), 100),

-- Engineering drawings
('Engineering Drawings', 'Detailed numbering for engineering drawings with revision', NULL, '00200', 'Drawing',
 '{DISC}-{TYPE}-{YEAR}{MONTH}-{SEQ:0}', '0', 1,
 true, false, 'organization',
 (SELECT id FROM users LIMIT 1), 200),

-- Contracts and agreements
('Contract Docs', 'Numbering for contract documents', NULL, '00435', 'Contract',
 '{DISC}-{CONTRACT}-{SEQ:##}', '##', 1,
 true, true, 'organization',
 (SELECT id FROM users LIMIT 1), 300),

-- Quality documents with alpha sequence
('Quality Docs', 'Quality documents with alpha numbering', NULL, '00500', NULL,
 'Q-{DISC}-{SEQ:AA}', 'AA', 1,
 true, true, 'organization',
 (SELECT id FROM users LIMIT 1), 150);

-- Insert sample numbering variables
INSERT INTO numbering_variables (
  rule_id, variable_name, variable_type, default_value, position, overwrite_allowed
) VALUES
(1, 'DISC', 'dynamic', '00300', 1, false),
(1, 'TYPE', 'dynamic', 'DOC', 2, false),
(1, 'SEQ', 'sequence', '000', 3, false),

(2, 'DISC', 'dynamic', '00200', 1, false),
(2, 'TYPE', 'dynamic', 'DRW', 2, false),
(2, 'YEAR', 'date', 'YYYY', 3, false),
(2, 'MONTH', 'date', 'MM', 4, false),
(2, 'SEQ', 'sequence', '00', 5, false),

(3, 'DISC', 'dynamic', '00435', 1, false),
(3, 'CONTRACT', 'context', 'C001', 2, true),
(3, 'SEQ', 'sequence', '##', 3, false);

COMMIT;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'SMART DOCUMENT NUMBERING SYSTEM CREATED!';
  RAISE NOTICE '========================================';
  RAISE NOTICE '';
  RAISE NOTICE 'Tables:';
  RAISE NOTICE '  ✅ document_numbering_rules - Rule definitions';
  RAISE NOTICE '  ✅ numbering_variables - Template variables';
  RAISE NOTICE '  ✅ numbering_sequences - Sequence counters';
  RAISE NOTICE '  ✅ generated_numbers - Audit trail';
  RAISE NOTICE '  ✅ numbering_previews - Preview cache';
  RAISE NOTICE '  ✅ numbering_batch_jobs - Batch operations';
  RAISE NOTICE '';
  RAISE NOTICE 'Functions:';
  RAISE NOTICE '  ✅ fn_get_next_sequence() - Smart sequence management';
  RAISE NOTICE '  ✅ fn_generate_document_number() - Template processor';
  RAISE NOTICE '  ✅ fn_format_sequence() - Number formatting';
  RAISE NOTICE '  ✅ fn_number_to_alpha() - Alphabetic sequences';
  RAISE NOTICE '';
  RAISE NOTICE 'Sample Rules:';
  RAISE NOTICE '  ✅ Construction Standard: {DISC}-{TYPE}-{SEQ:000}';
  RAISE NOTICE '  ✅ Engineering Drawings: {DISC}-{TYPE}-{YEAR}{MONTH}-{SEQ:0}';
  RAISE NOTICE '  ✅ Contract Docs: {DISC}-{CONTRACT}-{SEQ:##}';
  RAISE NOTICE '  ✅ Quality Docs: Q-{DISC}-{SEQ:AA}';
  RAISE NOTICE '';
  RAISE NOTICE '🎯 READY FOR TESTING!';
  RAISE NOTICE '🚀 Next: Implement DocumentNumberingController';
END $$;

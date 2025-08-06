CREATE TABLE IF NOT EXISTS llm_document_type_mappings (
  id SERIAL PRIMARY KEY,
  llm_configuration_id INTEGER REFERENCES llm_configurations(id) ON DELETE CASCADE,
  document_type VARCHAR(100) NOT NULL,
  analysis_type VARCHAR(50) NOT NULL CHECK (analysis_type IN ('ocr', 'document_analysis')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Enable RLS for security
ALTER TABLE llm_document_type_mappings ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX idx_llm_doc_mappings_config ON llm_document_type_mappings(llm_configuration_id);
CREATE INDEX idx_llm_doc_mappings_type ON llm_document_type_mappings(document_type);
CREATE INDEX idx_llm_doc_mappings_analysis ON llm_document_type_mappings(analysis_type);

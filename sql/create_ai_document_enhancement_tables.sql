-- AI Document Enhancement Tables
-- This script creates the necessary tables for the enhanced UpsertFileModal with AI processing

-- AI Analysis Results for Documents
CREATE TABLE IF NOT EXISTS document_ai_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES a_00900_doccontrol_documents(id) ON DELETE CASCADE,
  analysis_results JSONB NOT NULL,
  confidence_scores JSONB NOT NULL,
  human_corrections JSONB,
  processing_status TEXT DEFAULT 'pending' CHECK (processing_status IN ('pending', 'completed', 'failed', 'reviewed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Path Configuration Templates
CREATE TABLE IF NOT EXISTS path_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organisations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  components JSONB NOT NULL,
  is_default BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(organization_id, name)
);

-- Document Processing Queue
CREATE TABLE IF NOT EXISTS document_processing_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_id TEXT NOT NULL,
  document_id UUID REFERENCES a_00900_doccontrol_documents(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed', 'cancelled')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  metadata JSONB,
  ai_analysis JSONB,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_document_ai_analysis_document_id ON document_ai_analysis(document_id);
CREATE INDEX IF NOT EXISTS idx_document_ai_analysis_status ON document_ai_analysis(processing_status);
CREATE INDEX IF NOT EXISTS idx_path_configurations_org_id ON path_configurations(organization_id);
CREATE INDEX IF NOT EXISTS idx_path_configurations_default ON path_configurations(organization_id, is_default) WHERE is_default = true;
CREATE INDEX IF NOT EXISTS idx_document_processing_queue_status ON document_processing_queue(status);
CREATE INDEX IF NOT EXISTS idx_document_processing_queue_file_id ON document_processing_queue(file_id);
CREATE INDEX IF NOT EXISTS idx_document_processing_queue_created_at ON document_processing_queue(created_at);

-- Row Level Security (RLS) Policies
ALTER TABLE document_ai_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE path_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_processing_queue ENABLE ROW LEVEL SECURITY;

-- RLS Policies for document_ai_analysis
CREATE POLICY "Users can view AI analysis for documents they have access to" ON document_ai_analysis
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM a_00900_doccontrol_documents d
      WHERE d.id = document_ai_analysis.document_id
      AND d.uploaded_by = auth.uid()
    )
  );

CREATE POLICY "Users can insert AI analysis for their documents" ON document_ai_analysis
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM a_00900_doccontrol_documents d
      WHERE d.id = document_ai_analysis.document_id
      AND d.uploaded_by = auth.uid()
    )
  );

CREATE POLICY "Users can update AI analysis for their documents" ON document_ai_analysis
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM a_00900_doccontrol_documents d
      WHERE d.id = document_ai_analysis.document_id
      AND d.uploaded_by = auth.uid()
    )
  );

-- RLS Policies for path_configurations
CREATE POLICY "Users can view path configurations for their organization" ON path_configurations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_management um
      WHERE um.user_id = auth.uid()
      AND um.role = 'admin'
    )
    OR created_by = auth.uid()
  );

CREATE POLICY "Users can create path configurations for their organization" ON path_configurations
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_management um
      WHERE um.user_id = auth.uid()
      AND um.role = 'admin'
    )
    AND created_by = auth.uid()
  );

CREATE POLICY "Users can update path configurations they created" ON path_configurations
  FOR UPDATE USING (created_by = auth.uid());

-- RLS Policies for document_processing_queue
CREATE POLICY "Users can view their own processing queue items" ON document_processing_queue
  FOR SELECT USING (
    document_id IS NULL OR
    EXISTS (
      SELECT 1 FROM a_00900_doccontrol_documents d
      WHERE d.id = document_processing_queue.document_id
      AND d.uploaded_by = auth.uid()
    )
  );

CREATE POLICY "System can manage processing queue" ON document_processing_queue
  FOR ALL USING (true);

-- Triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_document_ai_analysis_updated_at 
  BEFORE UPDATE ON document_ai_analysis 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_path_configurations_updated_at 
  BEFORE UPDATE ON path_configurations 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default path configurations for existing organizations
INSERT INTO path_configurations (organization_id, name, components, is_default, created_by)
SELECT 
  id as organization_id,
  'Default Contract Path' as name,
  '[
    {"type": "folder", "config": {"name": "documents"}},
    {"type": "separator"},
    {"type": "folder", "config": {"name": "{{organization_name}}"}},
    {"type": "separator"},
    {"type": "folder", "config": {"name": "{{project_name}}"}},
    {"type": "separator"},
    {"type": "folder", "config": {"name": "00435-contracts"}},
    {"type": "separator"},
    {"type": "folder", "config": {"name": "{{project_phase}}"}},
    {"type": "separator"},
    {"type": "folder", "config": {"name": "{{document_type}}"}}
  ]'::jsonb as components,
  true as is_default,
  NULL as created_by
FROM organisations
WHERE NOT EXISTS (
  SELECT 1 FROM path_configurations pc 
  WHERE pc.organization_id = organisations.id 
  AND pc.is_default = true
);

-- Comments for documentation
COMMENT ON TABLE document_ai_analysis IS 'Stores AI analysis results for uploaded documents including confidence scores and human corrections';
COMMENT ON TABLE path_configurations IS 'Template configurations for generating document storage paths per organization';
COMMENT ON TABLE document_processing_queue IS 'Queue for tracking document processing status and progress';

COMMENT ON COLUMN document_ai_analysis.analysis_results IS 'JSON containing AI extracted metadata, document type, entities, etc.';
COMMENT ON COLUMN document_ai_analysis.confidence_scores IS 'JSON containing confidence scores for each AI prediction';
COMMENT ON COLUMN document_ai_analysis.human_corrections IS 'JSON containing any manual corrections made by users';

COMMENT ON COLUMN path_configurations.components IS 'JSON array defining path structure with placeholders for dynamic values';
COMMENT ON COLUMN path_configurations.is_default IS 'Whether this is the default path configuration for the organization';

COMMENT ON COLUMN document_processing_queue.file_id IS 'Unique identifier for the file being processed (before document creation)';
COMMENT ON COLUMN document_processing_queue.progress IS 'Processing progress percentage (0-100)';
COMMENT ON COLUMN document_processing_queue.ai_analysis IS 'Temporary storage for AI analysis results during processing';

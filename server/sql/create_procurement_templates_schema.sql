-- Procurement Templates and Data Sheets Schema
-- This schema extends the document control system for procurement-specific templates and data sheets

-- =============================================
-- MAIN TABLES
-- =============================================

-- Procurement templates table (extends document control system)
CREATE TABLE procurement_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES a_00900_doccontrol_documents(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id), -- Multi-tenancy support

  -- Template metadata
  template_name VARCHAR(255) NOT NULL,
  template_description TEXT,
  template_type VARCHAR(50) NOT NULL, -- 'scope_of_work', 'data_sheet', 'specification', 'certificate'
  template_category VARCHAR(10) NOT NULL, -- Level 1 code (A, B, C, D, E, F, G, H, J, K, L, M)

  -- Procurement categorization (hierarchical)
  level1_code VARCHAR(5) NOT NULL, -- e.g., 'A', 'B01', 'C0001'
  level2_code VARCHAR(10), -- e.g., 'A00', 'B0101'
  level3_code VARCHAR(15), -- e.g., 'A0001', 'B010101'

  -- Content and relationships
  template_content JSONB, -- Structured template data
  related_documents JSONB, -- Links to related templates/data sheets

  -- Version control (integrated with document control)
  version VARCHAR(20) NOT NULL DEFAULT '1.0',
  is_latest BOOLEAN DEFAULT true,

  -- Metadata
  created_by UUID REFERENCES user_management(user_id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_by UUID REFERENCES user_management(user_id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Audit fields
  approved_by UUID REFERENCES user_management(user_id),
  approved_at TIMESTAMP WITH TIME ZONE,
  approval_status VARCHAR(20) DEFAULT 'draft', -- 'draft', 'pending', 'approved', 'rejected'

  -- Constraints
  CONSTRAINT valid_template_type CHECK (template_type IN ('scope_of_work', 'data_sheet', 'specification', 'certificate')),
  CONSTRAINT valid_category CHECK (template_category ~ '^[A-M]$'),
  CONSTRAINT valid_approval_status CHECK (approval_status IN ('draft', 'pending', 'approved', 'rejected'))
);

-- Template categories lookup table (from Excel data)
CREATE TABLE procurement_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level1_code VARCHAR(5) UNIQUE NOT NULL,
  level1_name VARCHAR(100) NOT NULL,
  level1_name_fr VARCHAR(100), -- French translation

  level2_code VARCHAR(10) UNIQUE,
  level2_name VARCHAR(150),
  level2_name_fr VARCHAR(150),

  level3_code VARCHAR(15) UNIQUE,
  level3_name VARCHAR(200),
  level3_name_fr VARCHAR(200),

  -- Metadata
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Constraints
  CONSTRAINT unique_level3_code UNIQUE (level3_code) DEFERRABLE INITIALLY DEFERRED
);

-- Template usage tracking
CREATE TABLE template_usage_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID REFERENCES procurement_templates(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_management(user_id),
  action_type VARCHAR(50) NOT NULL, -- 'viewed', 'used', 'modified', 'exported'

  -- Context
  procurement_code VARCHAR(15), -- Level 3 code used with
  project_id UUID,
  department_code VARCHAR(10),

  -- Metadata
  session_id VARCHAR(100),
  user_agent TEXT,
  ip_address INET,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- RELATIONSHIP TABLES
-- =============================================

-- Link scope of work to data sheets and specifications
CREATE TABLE scope_of_work_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope_of_work_id UUID REFERENCES scope_of_work(id) ON DELETE CASCADE,
  related_document_id UUID REFERENCES procurement_templates(id) ON DELETE CASCADE,

  -- Relationship metadata
  relationship_type VARCHAR(50) NOT NULL, -- 'requires', 'references', 'includes', 'supersedes'
  procurement_code VARCHAR(15), -- Level 3 code this relationship applies to
  description TEXT,

  -- Validity
  is_active BOOLEAN DEFAULT true,
  valid_from DATE,
  valid_to DATE,

  -- Audit
  created_by UUID REFERENCES user_management(user_id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Template dependencies (templates that depend on other templates)
CREATE TABLE template_dependencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_template_id UUID REFERENCES procurement_templates(id) ON DELETE CASCADE,
  dependent_template_id UUID REFERENCES procurement_templates(id) ON DELETE CASCADE,

  -- Dependency metadata
  dependency_type VARCHAR(50) NOT NULL, -- 'required', 'recommended', 'optional'
  description TEXT,

  -- Audit
  created_by UUID REFERENCES user_management(user_id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Constraints
  CONSTRAINT no_self_dependency CHECK (parent_template_id != dependent_template_id),
  CONSTRAINT unique_dependency UNIQUE (parent_template_id, dependent_template_id)
);

-- =============================================
-- DATA SHEETS SPECIFIC TABLES
-- =============================================

-- Data sheet specifications (equipment, materials, etc.)
CREATE TABLE data_sheet_specifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID REFERENCES procurement_templates(id) ON DELETE CASCADE,

  -- Specification details
  spec_type VARCHAR(50) NOT NULL, -- 'equipment', 'material', 'chemical', 'certificate'
  spec_code VARCHAR(20), -- Unique identifier for this spec
  spec_name VARCHAR(255) NOT NULL,

  -- Technical details
  specifications JSONB, -- Detailed technical specifications
  compliance_standards TEXT[], -- Array of compliance standards
  safety_requirements TEXT,

  -- Supplier/vendor information
  supplier_name VARCHAR(100),
  manufacturer VARCHAR(100),
  model_number VARCHAR(50),
  serial_number VARCHAR(50),

  -- Validity and expiry
  issue_date DATE,
  expiry_date DATE,
  revision_number VARCHAR(20),

  -- Audit
  created_by UUID REFERENCES user_management(user_id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_by UUID REFERENCES user_management(user_id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- INDEXES AND PERFORMANCE
-- =============================================

-- Procurement templates indexes
CREATE INDEX idx_procurement_templates_category ON procurement_templates(template_category);
CREATE INDEX idx_procurement_templates_level1 ON procurement_templates(level1_code);
CREATE INDEX idx_procurement_templates_level2 ON procurement_templates(level2_code);
CREATE INDEX idx_procurement_templates_level3 ON procurement_templates(level3_code);
CREATE INDEX idx_procurement_templates_type ON procurement_templates(template_type);
CREATE INDEX idx_procurement_templates_latest ON procurement_templates(is_latest) WHERE is_latest = true;
CREATE INDEX idx_procurement_templates_approval ON procurement_templates(approval_status);

-- Categories indexes
CREATE INDEX idx_procurement_categories_level1 ON procurement_categories(level1_code);
CREATE INDEX idx_procurement_categories_level2 ON procurement_categories(level2_code);
CREATE INDEX idx_procurement_categories_level3 ON procurement_categories(level3_code);

-- Usage tracking indexes
CREATE INDEX idx_template_usage_template ON template_usage_tracking(template_id);
CREATE INDEX idx_template_usage_user ON template_usage_tracking(user_id);
CREATE INDEX idx_template_usage_timestamp ON template_usage_tracking(timestamp);

-- Relationships indexes
CREATE INDEX idx_scope_relationships_sow ON scope_of_work_relationships(scope_of_work_id);
CREATE INDEX idx_scope_relationships_doc ON scope_of_work_relationships(related_document_id);
CREATE INDEX idx_template_dependencies_parent ON template_dependencies(parent_template_id);
CREATE INDEX idx_template_dependencies_dependent ON template_dependencies(dependent_template_id);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

-- Enable RLS on all tables
ALTER TABLE procurement_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE procurement_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_usage_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE scope_of_work_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_dependencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_sheet_specifications ENABLE ROW LEVEL SECURITY;

-- Procurement templates RLS policies
CREATE POLICY "Users can view templates in their department" ON procurement_templates
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM user_organization_access uoa
    WHERE uoa.user_id = auth.uid()
    AND uoa.organization_id = procurement_templates.organization_id
  ) OR procurement_templates.created_by = auth.uid()
);

CREATE POLICY "Users can create templates in their department" ON procurement_templates
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_organization_access uoa
    WHERE uoa.user_id = auth.uid()
    AND uoa.organization_id = procurement_templates.organization_id
  )
);

CREATE POLICY "Users can update their own templates" ON procurement_templates
FOR UPDATE USING (created_by = auth.uid() OR approval_status = 'draft');

-- Template usage tracking - users can only see their own usage
CREATE POLICY "Users can view their own usage" ON template_usage_tracking
FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own usage records" ON template_usage_tracking
FOR INSERT WITH CHECK (user_id = auth.uid());

-- =============================================
-- TRIGGERS AND FUNCTIONS
-- =============================================

-- Function to update template version when content changes
CREATE OR REPLACE FUNCTION update_template_version()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.template_content != NEW.template_content THEN
    NEW.version = OLD.version::numeric + 0.1;
    NEW.updated_at = NOW();
    NEW.updated_by = auth.uid();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for version updates
CREATE TRIGGER template_version_trigger
  BEFORE UPDATE ON procurement_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_template_version();

-- Function to maintain template relationships
CREATE OR REPLACE FUNCTION maintain_template_relationships()
RETURNS TRIGGER AS $$
BEGIN
  -- Mark old version as not latest when new version is created
  IF TG_OP = 'INSERT' THEN
    UPDATE procurement_templates
    SET is_latest = false
    WHERE level1_code = NEW.level1_code
      AND level2_code = NEW.level2_code
      AND level3_code = NEW.level3_code
      AND id != NEW.id;
  END IF;

  -- Update related documents JSON
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE procurement_templates
    SET related_documents = (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', pt.id,
          'name', pt.template_name,
          'type', pt.template_type,
          'version', pt.version
        )
      )
      FROM procurement_templates pt
      WHERE pt.level1_code = NEW.level1_code
        AND pt.is_latest = true
        AND pt.id != NEW.id
    )
    WHERE id = NEW.id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger for relationship maintenance
CREATE TRIGGER template_relationships_trigger
  AFTER INSERT OR UPDATE OR DELETE ON procurement_templates
  FOR EACH ROW
  EXECUTE FUNCTION maintain_template_relationships();

-- =============================================
-- INITIAL DATA INSERTION
-- =============================================

-- Insert main category levels from the Excel data
INSERT INTO procurement_categories (level1_code, level1_name, level1_name_fr) VALUES
('A', 'Energy and Fluid', 'Energie et fluides'),
('B', 'Industrial equipment', 'Equipements industriels'),
('C', 'Industrial supplies and consumables', 'Fournitures et Consommables industriels'),
('D', 'Overheads', 'Frais généraux'),
('E', 'Real Estate', 'Immobilier'),
('F', 'Computing and Telecoms', 'Informatique et Telecoms'),
('G', 'Logistics and packaging', 'Logistique et emballage'),
('H', 'Raw materials and semi-products', 'Matières premières et semi-produits'),
('J', 'Services to sites', 'Prestations de service aux sites'),
('K', 'Intellectual services', 'Prestation intellectuelles'),
('L', 'Industrial services/subcontracting', 'Prestations/sous traitance industrielles'),
('M', 'Production subcontracting', 'Sous-traitance de production');

-- Comments for better understanding
COMMENT ON TABLE procurement_templates IS 'Procurement templates extending document control system with hierarchical categorization';
COMMENT ON TABLE procurement_categories IS 'Hierarchical procurement categories from Excel classification system';
COMMENT ON TABLE template_usage_tracking IS 'Analytics and audit trail for template usage';
COMMENT ON TABLE scope_of_work_relationships IS 'Links between scope of work documents and related templates/data sheets';
COMMENT ON TABLE template_dependencies IS 'Dependencies between templates for proper sequencing';
COMMENT ON TABLE data_sheet_specifications IS 'Technical specifications for data sheets and compliance requirements';

COMMIT;

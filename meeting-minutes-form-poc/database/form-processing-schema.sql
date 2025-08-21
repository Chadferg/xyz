-- Meeting Minutes Form Processing Database Schema
-- Extends existing agent architecture for form template storage and processing

-- Table for storing form templates (JSON schemas)
CREATE TABLE IF NOT EXISTS form_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL, -- 'meetings', 'hr', 'finance', 'general'
    schema JSONB NOT NULL, -- Complete form schema with fields, validation, etc.
    version TEXT DEFAULT '1.0',
    organization_id UUID NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    
    CONSTRAINT fk_form_templates_org FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE
);

-- Table for storing completed form instances
CREATE TABLE IF NOT EXISTS form_instances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL,
    form_data JSONB NOT NULL, -- The actual filled form data
    status TEXT DEFAULT 'draft', -- 'draft', 'submitted', 'approved', 'rejected'
    metadata JSONB DEFAULT '{}', -- Additional metadata (agent processing info, etc.)
    
    -- Meeting-specific fields for easier querying
    meeting_ref TEXT, -- Extracted from form_data for indexing
    meeting_date DATE, -- Extracted from form_data for indexing
    meeting_title TEXT, -- Extracted from form_data for indexing
    
    organization_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    approved_by UUID,
    approved_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT fk_form_instances_template FOREIGN KEY (template_id) 
        REFERENCES form_templates(id) ON DELETE CASCADE,
    CONSTRAINT fk_form_instances_org FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE
);

-- Table for tracking action items from meeting minutes
CREATE TABLE IF NOT EXISTS meeting_action_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_instance_id UUID NOT NULL,
    ref_no TEXT NOT NULL, -- ACT-MEET-2024-001, etc.
    description TEXT NOT NULL,
    responsible_person TEXT NOT NULL,
    due_date DATE NOT NULL,
    priority TEXT DEFAULT 'Medium', -- 'High', 'Medium', 'Low'
    status TEXT DEFAULT 'Open', -- 'Open', 'In Progress', 'Completed', 'Overdue'
    notes TEXT,
    
    organization_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT fk_action_items_form FOREIGN KEY (form_instance_id) 
        REFERENCES form_instances(id) ON DELETE CASCADE,
    CONSTRAINT fk_action_items_org FOREIGN KEY (organization_id) 
        REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT unique_action_ref UNIQUE (ref_no, organization_id)
);

-- Table for form processing logs (agent workflow tracking)
CREATE TABLE IF NOT EXISTS form_processing_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_instance_id UUID NOT NULL,
    agent_name TEXT NOT NULL,
    processing_step TEXT NOT NULL,
    input_data JSONB,
    output_data JSONB,
    processing_time_ms INTEGER,
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_form_logs_form FOREIGN KEY (form_instance_id) 
        REFERENCES form_instances(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_form_templates_category ON form_templates(category);
CREATE INDEX IF NOT EXISTS idx_form_templates_org ON form_templates(organization_id);
CREATE INDEX IF NOT EXISTS idx_form_templates_active ON form_templates(is_active);

CREATE INDEX IF NOT EXISTS idx_form_instances_template ON form_instances(template_id);
CREATE INDEX IF NOT EXISTS idx_form_instances_org ON form_instances(organization_id);
CREATE INDEX IF NOT EXISTS idx_form_instances_status ON form_instances(status);
CREATE INDEX IF NOT EXISTS idx_form_instances_meeting_date ON form_instances(meeting_date);
CREATE INDEX IF NOT EXISTS idx_form_instances_meeting_ref ON form_instances(meeting_ref);

CREATE INDEX IF NOT EXISTS idx_action_items_form ON meeting_action_items(form_instance_id);
CREATE INDEX IF NOT EXISTS idx_action_items_org ON meeting_action_items(organization_id);
CREATE INDEX IF NOT EXISTS idx_action_items_status ON meeting_action_items(status);
CREATE INDEX IF NOT EXISTS idx_action_items_due_date ON meeting_action_items(due_date);
CREATE INDEX IF NOT EXISTS idx_action_items_responsible ON meeting_action_items(responsible_person);

CREATE INDEX IF NOT EXISTS idx_form_logs_form ON form_processing_logs(form_instance_id);
CREATE INDEX IF NOT EXISTS idx_form_logs_step ON form_processing_logs(processing_step);

-- Enable Row Level Security
ALTER TABLE form_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE form_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE meeting_action_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE form_processing_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies (basic organization-based access)
CREATE POLICY "form_templates_org_access" ON form_templates
    FOR ALL USING (organization_id IN (
        SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()
    ));

CREATE POLICY "form_instances_org_access" ON form_instances
    FOR ALL USING (organization_id IN (
        SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()
    ));

CREATE POLICY "action_items_org_access" ON meeting_action_items
    FOR ALL USING (organization_id IN (
        SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()
    ));

CREATE POLICY "form_logs_org_access" ON form_processing_logs
    FOR ALL USING (form_instance_id IN (
        SELECT id FROM form_instances WHERE organization_id IN (
            SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()
        )
    ));

-- Function to auto-update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for auto-updating updated_at
CREATE TRIGGER update_form_templates_updated_at 
    BEFORE UPDATE ON form_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_form_instances_updated_at 
    BEFORE UPDATE ON form_instances 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_action_items_updated_at 
    BEFORE UPDATE ON meeting_action_items 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to extract meeting metadata when form_instances is updated
CREATE OR REPLACE FUNCTION extract_meeting_metadata()
RETURNS TRIGGER AS $$
BEGIN
    -- Extract meeting reference
    IF NEW.form_data->>'header' IS NOT NULL AND 
       NEW.form_data->'header'->>'meeting_ref' IS NOT NULL THEN
        NEW.meeting_ref = NEW.form_data->'header'->>'meeting_ref';
    END IF;
    
    -- Extract meeting date
    IF NEW.form_data->>'header' IS NOT NULL AND 
       NEW.form_data->'header'->>'meeting_date' IS NOT NULL THEN
        NEW.meeting_date = (NEW.form_data->'header'->>'meeting_date')::DATE;
    END IF;
    
    -- Extract meeting title
    IF NEW.form_data->>'header' IS NOT NULL AND 
       NEW.form_data->'header'->>'meeting_title' IS NOT NULL THEN
        NEW.meeting_title = NEW.form_data->'header'->>'meeting_title';
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-extract meeting metadata
CREATE TRIGGER extract_meeting_metadata_trigger
    BEFORE INSERT OR UPDATE ON form_instances
    FOR EACH ROW EXECUTE FUNCTION extract_meeting_metadata();

-- Function to sync action items when form is updated
CREATE OR REPLACE FUNCTION sync_action_items()
RETURNS TRIGGER AS $$
DECLARE
    action_item JSONB;
    item_ref TEXT;
    item_desc TEXT;
    item_person TEXT;
    item_due_date DATE;
    item_priority TEXT;
    item_notes TEXT;
BEGIN
    -- Only process if action_items exist in form_data
    IF NEW.form_data->'action_items' IS NOT NULL THEN
        -- First, mark all existing action items for this form as potentially outdated
        UPDATE meeting_action_items 
        SET status = CASE 
            WHEN status = 'Completed' THEN status 
            ELSE 'Under Review' 
        END
        WHERE form_instance_id = NEW.id;
        
        -- Process each action item from the form
        FOR action_item IN SELECT * FROM jsonb_array_elements(NEW.form_data->'action_items')
        LOOP
            item_ref := action_item->>'ref_no';
            item_desc := action_item->>'description';
            item_person := action_item->>'responsible_person';
            item_due_date := (action_item->>'due_date')::DATE;
            item_priority := COALESCE(action_item->>'priority', 'Medium');
            item_notes := action_item->>'notes';
            
            -- Insert or update action item
            INSERT INTO meeting_action_items (
                form_instance_id, ref_no, description, responsible_person,
                due_date, priority, notes, organization_id
            ) VALUES (
                NEW.id, item_ref, item_desc, item_person,
                item_due_date, item_priority, item_notes, NEW.organization_id
            )
            ON CONFLICT (ref_no, organization_id) DO UPDATE SET
                description = EXCLUDED.description,
                responsible_person = EXCLUDED.responsible_person,
                due_date = EXCLUDED.due_date,
                priority = EXCLUDED.priority,
                notes = EXCLUDED.notes,
                status = CASE 
                    WHEN meeting_action_items.status = 'Completed' THEN 'Completed'
                    ELSE 'Open'
                END,
                updated_at = NOW();
        END LOOP;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-sync action items
CREATE TRIGGER sync_action_items_trigger
    AFTER INSERT OR UPDATE ON form_instances
    FOR EACH ROW EXECUTE FUNCTION sync_action_items();

-- Insert the meeting minutes template
INSERT INTO form_templates (
    name, description, category, schema, organization_id
) 
SELECT 
    'Project Meeting Minutes',
    'Standard template for project meeting minutes with action items tracking',
    'meetings',
    '{
      "form_template": {
        "id": "meeting-minutes-001",
        "name": "Project Meeting Minutes",
        "description": "Standard template for project meeting minutes with action items tracking",
        "version": "1.0",
        "category": "meetings"
      }
    }'::jsonb,
    o.id
FROM organizations o 
WHERE o.name ILIKE '%construct%' OR o.id = '00000000-0000-0000-0000-000000000001'
LIMIT 1
ON CONFLICT DO NOTHING;

-- Views for easier querying
CREATE OR REPLACE VIEW meeting_minutes_summary AS
SELECT 
    fi.id,
    fi.meeting_ref,
    fi.meeting_date,
    fi.meeting_title,
    fi.status,
    fi.created_at,
    fi.updated_at,
    COUNT(mai.id) as total_action_items,
    COUNT(mai.id) FILTER (WHERE mai.status = 'Completed') as completed_actions,
    COUNT(mai.id) FILTER (WHERE mai.status = 'Open') as open_actions,
    COUNT(mai.id) FILTER (WHERE mai.status = 'Overdue') as overdue_actions
FROM form_instances fi
LEFT JOIN meeting_action_items mai ON fi.id = mai.form_instance_id
WHERE EXISTS (
    SELECT 1 FROM form_templates ft 
    WHERE ft.id = fi.template_id AND ft.category = 'meetings'
)
GROUP BY fi.id, fi.meeting_ref, fi.meeting_date, fi.meeting_title, fi.status, fi.created_at, fi.updated_at;

CREATE OR REPLACE VIEW action_items_dashboard AS
SELECT 
    mai.id,
    mai.ref_no,
    mai.description,
    mai.responsible_person,
    mai.due_date,
    mai.priority,
    mai.status,
    mai.notes,
    fi.meeting_ref,
    fi.meeting_title,
    fi.meeting_date,
    CASE 
        WHEN mai.due_date < CURRENT_DATE AND mai.status != 'Completed' THEN true
        ELSE false
    END as is_overdue
FROM meeting_action_items mai
JOIN form_instances fi ON mai.form_instance_id = fi.id
ORDER BY mai.due_date ASC;

COMMENT ON TABLE form_templates IS 'Stores JSON schemas for different form types (meeting minutes, leave forms, etc.)';
COMMENT ON TABLE form_instances IS 'Stores completed form data with processing status';
COMMENT ON TABLE meeting_action_items IS 'Extracted action items from meeting minutes for tracking';
COMMENT ON TABLE form_processing_logs IS 'Logs agent processing steps for debugging and audit trail';

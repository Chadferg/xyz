-- Add new columns to dropdown_options table if they don't exist
ALTER TABLE dropdown_options 
ADD COLUMN IF NOT EXISTS company_id INTEGER,
ADD COLUMN IF NOT EXISTS project_id INTEGER,
ADD COLUMN IF NOT EXISTS type_contract VARCHAR(255),
ADD COLUMN IF NOT EXISTS contractor_id INTEGER;

-- Keep existing rows for A-2700-02-01-modal-upsert-files
-- Only delete rows for other modals
DELETE FROM dropdown_options 
WHERE modal_id IN (
    'A-2700-02-02-modal-upsert-text',
    'A-2700-03-01-modal-minutes-compile',
    'A-2700-03-02-modal-method-statements',
    'A-2700-03-03-modal-risk-assess'
);

-- Insert Company name dropdown options for other modals
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Text Upload modal
('company', 'Company One', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Company name', 'Simandou'),
('company', 'Company Two', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Company name', 'Simandou'),
('company', 'Company Three', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Company name', 'Simandou'),

-- Minutes Compile modal
('company', 'Company One', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Company name', 'Simandou'),
('company', 'Company Two', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Company name', 'Simandou'),
('company', 'Company Three', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Company name', 'Simandou'),

-- Method Statements modal
('company', 'Company One', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Company name', 'Simandou'),
('company', 'Company Two', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Company name', 'Simandou'),
('company', 'Company Three', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Company name', 'Simandou'),

-- Risk Assessment modal
('company', 'Company One', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Company name', 'Simandou'),
('company', 'Company Two', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Company name', 'Simandou'),
('company', 'Company Three', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Company name', 'Simandou');

-- Insert Projects dropdown options for other modals
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project, company_id) VALUES
-- Text Upload modal
('projects', 'Project A', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Projects', 'Simandou', 1),
('projects', 'Project B', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Projects', 'Simandou', 2),
('projects', 'Project C', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Projects', 'Simandou', 3),

-- Minutes Compile modal
('projects', 'Project A', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Projects', 'Simandou', 1),
('projects', 'Project B', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Projects', 'Simandou', 2),
('projects', 'Project C', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Projects', 'Simandou', 3),

-- Method Statements modal
('projects', 'Project A', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Projects', 'Simandou', 1),
('projects', 'Project B', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Projects', 'Simandou', 2),
('projects', 'Project C', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Projects', 'Simandou', 3),

-- Risk Assessment modal
('projects', 'Project A', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Projects', 'Simandou', 1),
('projects', 'Project B', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Projects', 'Simandou', 2),
('projects', 'Project C', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Projects', 'Simandou', 3);

-- Insert Type contract dropdown options for other modals
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Text Upload modal
('type_contract', 'Client', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Type contract', 'Simandou'),
('type_contract', 'Consultant', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Type contract', 'Simandou'),
('type_contract', 'Contractor', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Type contract', 'Simandou'),
('type_contract', 'Sub-contractor', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Type contract', 'Simandou'),

-- Minutes Compile modal
('type_contract', 'Client', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Type contract', 'Simandou'),
('type_contract', 'Consultant', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Type contract', 'Simandou'),
('type_contract', 'Contractor', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Type contract', 'Simandou'),
('type_contract', 'Sub-contractor', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Type contract', 'Simandou'),

-- Method Statements modal
('type_contract', 'Client', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type contract', 'Simandou'),
('type_contract', 'Consultant', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type contract', 'Simandou'),
('type_contract', 'Contractor', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type contract', 'Simandou'),
('type_contract', 'Sub-contractor', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type contract', 'Simandou'),

-- Risk Assessment modal
('type_contract', 'Client', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Type contract', 'Simandou'),
('type_contract', 'Consultant', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Type contract', 'Simandou'),
('type_contract', 'Contractor', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Type contract', 'Simandou'),
('type_contract', 'Sub-contractor', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Type contract', 'Simandou');

-- Insert defaults for Upsert Text Modal (A-2700-02-02)
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Text Types
('textType', 'Document', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
('textType', 'Note', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
('textType', 'Report', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
('textType', 'Memo', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
-- Text Identifiers
('textIdentifier', 'Doc - #DOC001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou'),
('textIdentifier', 'Note - #NT001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou'),
('textIdentifier', 'Report - #RPT001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou'),
('textIdentifier', 'Memo - #MEM001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou');

-- Insert defaults for Method Statements Modal (A-2700-03-02)
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Method Statement Types
('methodStatement', 'Demolitions', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Earthworks', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Excavations', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Concrete', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Formwork', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Roadworks', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Steelwork', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Structures', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
-- Method Statement Identifiers
('methodIdentifier', 'Conc - #C001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Demo - #D001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Ewks - #E001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Excav - #X001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Fwrk - #F001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Rdwks - #R001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Steel - #S001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Struct - #ST001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Working', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou');

-- Insert defaults for Risk Assessment Modal (A-2700-03-03)
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Risk Assessment Types
('riskAssessment', 'Construction Site', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
('riskAssessment', 'Equipment', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
('riskAssessment', 'Plant', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
('riskAssessment', 'Tasks', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
-- Risk Assessment Identifiers
('riskIdentifier', 'Site - #ST001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Equip - #EQ001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Plant - #PT001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Tasks - #TSK001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Working', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou');

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_dropdown_company ON dropdown_options(company_id);
CREATE INDEX IF NOT EXISTS idx_dropdown_project ON dropdown_options(project_id);
CREATE INDEX IF NOT EXISTS idx_dropdown_type ON dropdown_options(type);
CREATE INDEX IF NOT EXISTS idx_dropdown_modal ON dropdown_options(modal_id);

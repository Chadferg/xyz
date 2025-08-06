-- Keep existing rows for A-2700-02-01-modal-upsert-files
-- Only delete rows for other modals
DELETE FROM dropdown_options 
WHERE modal_id != 'A-2700-02-01-modal-upsert-files';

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

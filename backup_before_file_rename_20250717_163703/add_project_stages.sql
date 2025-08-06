-- SQL script to add Project Stages to the dropdown_options table
INSERT INTO dropdown_options (modal_id, type, value, field_label) VALUES
('A-0435-02-modal-upsert-files', 'projectStage', 'Concept / Initiation', 'Project Stage'),
('A-0435-02-modal-upsert-files', 'projectStage', 'Feasibility', 'Project Stage'),
('A-0435-02-modal-upsert-files', 'projectStage', 'Preliminary Engineering', 'Project Stage'),
('A-0435-02-modal-upsert-files', 'projectStage', 'FEED', 'Project Stage'),
('A-0435-02-modal-upsert-files', 'projectStage', 'Detailed Design', 'Project Stage'),
('A-0435-02-modal-upsert-files', 'projectStage', 'Procurement', 'Project Stage'),
('A-0435-02-modal-upsert-files', 'projectStage', 'Construction', 'Project Stage'),
('A-0435-02-modal-upsert-files', 'projectStage', 'Commissioning', 'Project Stage'),
('A-0435-02-modal-upsert-files', 'projectStage', 'Close-Out', 'Project Stage');

-- Clear existing modal configurations
DELETE FROM modal_configurations;

-- Insert correct modal configurations based on found components and consistent numbering
-- Added display_name column
INSERT INTO modal_configurations (modal_key, component_path, display_name) VALUES
('A-0170-NewModal', '@components/modal/specific-modals/0170-NewModal.js', 'New Modal'), -- Verify this key if used
('A-0300-02-01-modal-development-info', '@components/modal/specific-modals/0975-DevelopmentModal.js', 'Development Info'), -- Renamed from developmentModal
('A-0300-03-02-modal-method-statmt', '@components/modal/specific-modals/0975-MethodStatementModal.js', 'Method Statement'),
('A-0300-01-02-modal-upsert-pdf', '@components/modal/specific-modals/0975-UpsertPdfModal.js', 'Upsert PDF'),
('A-0300-01-01-modal-upsert-url', '@components/modal/specific-modals/0975-UpsertUrlModal.js', 'Upsert URL'),
('A-0300-03-01-modal-risk-agent', '@pages/0300/components/modals/0300-03-001-Riskagent.js', 'Risk Agent'), -- Renamed from A-0300-03-001-Riskagent
('A-0300-03-03-modal-risk-assessment', '@pages/0300-construction/components/modals/0300-RiskAssessmentModal.js', 'Risk Assessment'); -- Renamed from ConstructionRiskAssessmentModal

-- Optional: Verify the insertions
SELECT * FROM modal_configurations;

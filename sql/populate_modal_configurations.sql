-- SQL script to populate the modal_configurations table with initial data
-- Run this AFTER running setup_modal_configurations.sql

-- Helper function to convert CamelCase to Title Case (optional, for display_name)
-- CREATE OR REPLACE FUNCTION public.title_case(input_text text)
-- RETURNS text AS $$
-- SELECT string_agg(initcap(part), ' ')
-- FROM regexp_split_to_table(input_text, '(?=[A-Z])') AS part;
-- $$ LANGUAGE sql IMMUTABLE;

-- Clear existing data first? (Optional)
-- DELETE FROM public.modal_configurations WHERE is_legacy = false;

-- Insert configurations, using ON CONFLICT to avoid errors if run multiple times
INSERT INTO public.modal_configurations
(modal_key, display_name, component_path, target_page_prefix, target_state, chatbot_id, integration_type, interaction_style, is_legacy)
VALUES
-- Page 0435 Modals
('ContractSetupModal', 'Contract Setup', '@pages/0435-contracts-post-award/components/modals/0435-ContractSetupModal.js', '0435', 'Workspace', NULL, 'None', 'None', false),
('CorrespondenceReplyModal', 'Correspondence Reply', '@pages/0435-contracts-post-award/components/modals/0435-CorrespondenceReplyModal.js', '0435', 'Agents', NULL, 'None', 'None', false),
('MinutesCompileModal', 'Minutes Compile', '@pages/0435-contracts-post-award/components/modals/0435-MinutesCompileModal.js', '0435', 'Agents', NULL, 'None', 'None', false),
('UpsertPdfImageModal', 'Upsert Pdf Image', '@pages/0435-contracts-post-award/components/modals/0435-UpsertPdfImageModal.js', '0435', 'Upserts', NULL, 'None', 'None', false),
('WorkingContractorDetailsModal', 'Working Contractor Details', '@pages/0435-contracts-post-award/components/modals/0435-WorkingContractorDetailsModal.js', '0435', 'Workspace', NULL, 'None', 'None', false),

-- Page 2025 Modals
('RiskAssessmentModal', 'Risk Assessment', '@pages/2025-quantity-surveying/components/modals/2025-RiskAssessmentModal.js', '2025', 'Agents', NULL, 'None', 'None', false),

-- Page 0300 Modals
('ConstructionRiskAssessmentModal', 'Construction Risk Assessment', '@pages/0300-construction/components/modals/0300-RiskAssessmentModal.js', '0300', 'Agents', NULL, 'None', 'None', false),

-- Page 2400 Modals
-- Note: Using distinct modal_key names even if component is reused/similar
('SafetyMinutesCompileModal', 'Safety Minutes Compile', '@pages/2400-safety/components/modals/2400-MinutesCompileModal.js', '2400', 'Agents', NULL, 'None', 'None', false),
('SafetyRiskAssessmentModal', 'Safety Risk Assessment', '@pages/2400-safety/components/modals/2400-RiskAssessmentModal.js', '2400', 'Agents', NULL, 'None', 'None', false),
('SafetyUpsertPdfModal', 'Safety Upsert Pdf', '@pages/2400-safety/components/modals/2400-UpsertPdfModal.js', '2400', 'Upsert', NULL, 'None', 'None', false),
('SafetyUpsertUrlModal', 'Safety Upsert Url', '@pages/2400-safety/components/modals/2400-UpsertUrlModal.js', '2400', 'Upsert', NULL, 'None', 'None', false)

ON CONFLICT (modal_key) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    component_path = EXCLUDED.component_path,
    target_page_prefix = EXCLUDED.target_page_prefix,
    target_state = EXCLUDED.target_state, -- Add target_state to update
    chatbot_id = EXCLUDED.chatbot_id,
    integration_type = EXCLUDED.integration_type,
    interaction_style = EXCLUDED.interaction_style,
    is_legacy = EXCLUDED.is_legacy,
    updated_at = now();

SELECT 'Modal configurations populated/updated for pages 0300, 0435, 2025, 2400.'; -- Message remains the same

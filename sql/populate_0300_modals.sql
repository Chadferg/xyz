-- SQL script to populate the modal_configurations table with data for page 0300 modals
-- Run this AFTER running setup_modal_configurations.sql

-- Insert configurations, using ON CONFLICT to avoid errors if run multiple times
INSERT INTO public.modal_configurations
(modal_key, display_name, component_path, target_page_prefix, target_state, chatbot_id, integration_type, interaction_style, is_legacy)
VALUES
-- Page 0300 Modals
('ConstructionRiskAssessmentModal', 'Construction Risk Assessment', '@pages/0300-construction/components/modals/0300-RiskAssessmentModal.js', '0300', 'Agents', NULL, 'None', 'None', false)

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

SELECT 'Modal configurations populated/updated for page 0300.';

-- SQL script to add missing 0435 Upsert modals to the modal_configurations table

INSERT INTO public.modal_configurations
(modal_key, display_name, component_path, target_page_prefix, target_state, chatbot_id, integration_type, interaction_style, is_legacy)
VALUES
('UpsertFileModal', 'Upload Files', '@pages/00435-contracts-post-award/components/modals/00435-UpsertFileModal.js', '0435', 'Upserts', NULL, 'None', 'None', false),
('UpsertUrlModal', 'Import from URL', '@pages/00435-contracts-post-award/components/modals/00435-UpsertUrlModal.js', '0435', 'Upserts', NULL, 'None', 'None', false),
('UpsertUnstructuredModal', 'Advanced/Bulk Processing', '@pages/00435-contracts-post-award/components/modals/00435-UpsertUnstructuredModal.js', '0435', 'Upserts', NULL, 'None', 'None', false),
('UpsertCloudModal', 'Cloud Import', '@pages/00435-contracts-post-award/components/modals/00435-UpsertCloudModal.js', '0435', 'Upserts', NULL, 'None', 'None', false)
ON CONFLICT (modal_key) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    component_path = EXCLUDED.component_path,
    target_page_prefix = EXCLUDED.target_page_prefix,
    target_state = EXCLUDED.target_state,
    chatbot_id = EXCLUDED.chatbot_id,
    integration_type = EXCLUDED.integration_type,
    interaction_style = EXCLUDED.interaction_style,
    is_legacy = EXCLUDED.is_legacy,
    updated_at = now();

SELECT 'Missing 0435 Upsert modal configurations added/updated.';

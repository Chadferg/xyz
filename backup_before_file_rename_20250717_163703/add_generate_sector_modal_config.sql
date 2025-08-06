-- Insert configuration for the Generate Sector Code Modal
INSERT INTO public.modal_configurations (
    modal_key,
    display_name,
    component_path,
    target_page_prefix,
    target_state,
    integration_type,
    interaction_style,
    is_legacy,
    sector_id -- Add sector_id column
) VALUES (
    'GenerateSectorCodeModal',
    'Generate Sector Code',
    '@pages/0170-modal-management/components/0170-GenerateSectorCodeModal.js',
    '0170', -- Associated with modal management page
    'Admin', -- Or a more specific state if applicable
    'None',
    'Input Form',
    FALSE,
    (SELECT sector_id FROM public.sectors WHERE sector_name = 'Information Technology') -- Assign to IT sector by looking up UUID
)
ON CONFLICT (modal_key) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    component_path = EXCLUDED.component_path,
    target_page_prefix = EXCLUDED.target_page_prefix,
    target_state = EXCLUDED.target_state,
    integration_type = EXCLUDED.integration_type,
    interaction_style = EXCLUDED.interaction_style,
    is_legacy = EXCLUDED.is_legacy,
    sector_id = EXCLUDED.sector_id; -- Update sector_id as well

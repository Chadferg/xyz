-- SQL script to create the modal_configurations table

-- Drop table if it exists (optional, for development/resetting)
-- DROP TABLE IF EXISTS public.modal_configurations;

-- Create the modal_configurations table
CREATE TABLE IF NOT EXISTS public.modal_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    modal_key text NOT NULL UNIQUE,
    display_name text NOT NULL,
    component_path text NOT NULL,
    description text,
    target_page_prefix text,
    target_state text, -- Added column for state group (Workspace, Upsert, Agent)
    chatbot_id text,
    integration_type text DEFAULT 'None'::text NOT NULL,
    interaction_style text DEFAULT 'None'::text NOT NULL,
    is_legacy boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Add comments to columns for clarity
COMMENT ON COLUMN public.modal_configurations.id IS 'Unique identifier for the modal configuration';
COMMENT ON COLUMN public.modal_configurations.modal_key IS 'Unique, human-readable key used for registration and triggering (e.g., "RiskAssessmentModal")';
COMMENT ON COLUMN public.modal_configurations.display_name IS 'User-friendly name shown in the UI (e.g., "Risk Assessment")';
COMMENT ON COLUMN public.modal_configurations.component_path IS 'The dynamic import path for the React component file (e.g., "@pages/2400-safety/components/modals/2400-RiskAssessmentModal.js")';
COMMENT ON COLUMN public.modal_configurations.description IS 'Optional text describing the modal''s purpose';
COMMENT ON COLUMN public.modal_configurations.target_page_prefix IS 'The 4-digit page prefix the modal is primarily associated with (e.g., "2400")';
COMMENT ON COLUMN public.modal_configurations.target_state IS 'The state group the modal button belongs to (e.g., "Workspace", "Upsert", "Agent", nullable)';
COMMENT ON COLUMN public.modal_configurations.chatbot_id IS 'The Flowise/Agent ID associated with this modal (nullable)';
COMMENT ON COLUMN public.modal_configurations.integration_type IS 'Type of integration, if any (e.g., "Flowise", "n8n", "None")';
COMMENT ON COLUMN public.modal_configurations.interaction_style IS 'Interaction style for integration modals (e.g., "Input Form", "No Input Form", "None")';
COMMENT ON COLUMN public.modal_configurations.is_legacy IS 'Flag to indicate if this configuration represents a legacy (non-React) modal';
COMMENT ON COLUMN public.modal_configurations.created_at IS 'Timestamp of when the record was created';
COMMENT ON COLUMN public.modal_configurations.updated_at IS 'Timestamp of when the record was last updated';

-- Enable Row Level Security (RLS)
-- Important: Define policies below to grant access
ALTER TABLE public.modal_configurations ENABLE ROW LEVEL SECURITY;

-- Example Basic Policies (ADJUST AS NEEDED based on your auth roles)
-- Allow authenticated users to read all modal configurations
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.modal_configurations; -- Drop if exists
CREATE POLICY "Allow authenticated read access" ON public.modal_configurations
    FOR SELECT USING (auth.role() = 'authenticated');

-- Production Admin Policy (Commented out for Development)
/*
-- Allow specific admin role (e.g., 'admin' or a custom role) to manage configurations
-- Replace 'admin_role_name' with the actual role name you use
-- DROP POLICY IF EXISTS "Allow admin full access" ON public.modal_configurations;
-- CREATE POLICY "Allow admin full access" ON public.modal_configurations
--    FOR ALL USING (public.check_user_role(auth.uid(), 'admin_role_name')) -- Assuming check_user_role function exists
--    WITH CHECK (public.check_user_role(auth.uid(), 'admin_role_name'));
-- OR using simpler role check:
-- DROP POLICY IF EXISTS "Allow admin full access" ON public.modal_configurations;
-- CREATE POLICY "Allow admin full access" ON public.modal_configurations
--     FOR ALL USING (auth.role() = 'admin') -- Use actual admin role name
--     WITH CHECK (auth.role() = 'admin');
*/

-- Development Policy: Allow any authenticated user full access (Active)
DROP POLICY IF EXISTS "Allow admin full access" ON public.modal_configurations; -- Remove old admin policy if exists
DROP POLICY IF EXISTS "Allow authenticated users full access (DEV)" ON public.modal_configurations; -- Drop dev policy if exists
CREATE POLICY "Allow authenticated users full access (DEV)" ON public.modal_configurations
    FOR ALL USING (auth.role() = 'authenticated') -- Grant ALL permissions if user is authenticated
    WITH CHECK (auth.role() = 'authenticated');

-- Grant usage on the schema to anon and authenticated roles (if not already done)
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;

-- Grant select permission for anon and authenticated roles
GRANT SELECT ON TABLE public.modal_configurations TO anon;
GRANT SELECT ON TABLE public.modal_configurations TO authenticated;

-- Grant insert, update, delete permissions for the authenticated role (for development)
GRANT INSERT, UPDATE, DELETE ON TABLE public.modal_configurations TO authenticated;

-- Production Grants (Commented out for Development)
/*
-- Grant insert, update, delete permissions for the admin role
-- GRANT INSERT, UPDATE, DELETE ON TABLE public.modal_configurations TO admin; -- Use actual admin role name
*/


-- Function to automatically update updated_at timestamp (if not using Supabase's built-in functionality)
/*
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_modal_config_updated
  BEFORE UPDATE ON public.modal_configurations
  FOR EACH ROW
  EXECUTE PROCEDURE public.handle_updated_at();
*/

-- Add initial data if needed (Example)
/*
INSERT INTO public.modal_configurations (modal_key, display_name, component_path, target_page_prefix, chatbot_id, integration_type, interaction_style) VALUES
('RiskAssessmentModal', 'Risk Assessment', '@pages/2400-safety/components/modals/2400-RiskAssessmentModal.js', '2400', NULL, 'None', 'None'),
('ContractSetupModal', 'Contract Setup', '@pages/0435-contracts-post-award/components/modals/0435-ContractSetupModal.js', '0435', 'some-chatbot-id', 'Flowise', 'Input Form')
ON CONFLICT (modal_key) DO NOTHING;
*/

-- Add configuration for DrawingComparisonModal
INSERT INTO public.modal_configurations (modal_key, display_name, component_path, target_page_prefix, target_state, integration_type, interaction_style) VALUES
('drawingComparisonModal', 'Drawing Comparison', '@pages/2025-quantity-surveying/components/modals/2025-DrawingComparisonModal.js', '2025', 'Workspace', 'None', 'None')
ON CONFLICT (modal_key) DO NOTHING;

-- Add configuration for InvoiceHandlingModal
INSERT INTO public.modal_configurations (modal_key, display_name, component_path, target_page_prefix, target_state, integration_type, interaction_style) VALUES
('invoiceHandlingModal', 'Invoice Handling', '@pages/2025-quantity-surveying/components/modals/2025-InvoiceHandlingModal.js', '2025', 'Workspace', 'None', 'None')
ON CONFLICT (modal_key) DO NOTHING;

-- Add configurations for Quantity Surveying Upsert Modals
INSERT INTO public.modal_configurations (modal_key, display_name, component_path, target_page_prefix, target_state, integration_type, interaction_style) VALUES
('qsUpsertDocxModal', 'Upsert DOCX (QS)', '@pages/2025-quantity-surveying/components/modals/2025-UpsertDocxModal.js', '2025', 'Upsert', 'None', 'None'),
('qsUpsertPdfImageModal', 'Upsert PDF/Image (QS)', '@pages/2025-quantity-surveying/components/modals/2025-UpsertPdfImageModal.js', '2025', 'Upsert', 'None', 'None'),
('qsUpsertPdfModal', 'Upsert PDF (QS)', '@pages/2025-quantity-surveying/components/modals/2025-UpsertPdfModal.js', '2025', 'Upsert', 'None', 'None'),
('qsUpsertTextModal', 'Upsert Text (QS)', '@pages/2025-quantity-surveying/components/modals/2025-UpsertTextModal.js', '2025', 'Upsert', 'None', 'None')
ON CONFLICT (modal_key) DO NOTHING;


SELECT 'Modal Configurations table created and basic RLS enabled.';

-- Remove table constraints
ALTER TABLE public.ui_display_settings 
DROP CONSTRAINT IF EXISTS ui_display_settings_pkey,
DROP CONSTRAINT IF EXISTS ui_display_settings_company_id_accordion_option_id_user_typ_key;

-- Drop dependent objects
DROP TRIGGER IF EXISTS update_ui_display_settings_updated_at ON public.ui_display_settings;
DROP FUNCTION IF EXISTS public.update_ui_display_settings_updated_at();

-- Finally drop the table
DROP TABLE IF EXISTS public.ui_display_settings;

-- Verify removal
SELECT COUNT(*) AS remaining_tables 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'ui_display_settings';

-- Backup existing ui_display_settings data
CREATE TABLE ui_display_settings_backup AS 
SELECT * FROM public.ui_display_settings;

-- Verify backup
SELECT COUNT(*) AS backup_count FROM ui_display_settings_backup;

-- Drop triggers first
DROP TRIGGER IF EXISTS sync_modal_settings_trigger ON accordion_options;
DROP TRIGGER IF EXISTS update_accordion_options_timestamp ON accordion_options;

-- Drop existing functions (except update_updated_at_column which is shared)
DROP FUNCTION IF EXISTS get_ui_display_settings(uuid, varchar, varchar);
DROP FUNCTION IF EXISTS update_ui_display_setting(uuid, varchar, varchar, boolean, varchar);
DROP FUNCTION IF EXISTS initialize_user_display_settings(uuid, varchar, varchar);
DROP FUNCTION IF EXISTS sync_modal_settings();

-- Create enum for setting types if it doesn't exist
DO $$ BEGIN
    CREATE TYPE setting_type AS ENUM ('accordion', 'modal');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create table for accordion and modal display options if it doesn't exist
CREATE TABLE IF NOT EXISTS accordion_options (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    user_type VARCHAR(50) NOT NULL,
    contractor_name VARCHAR(200),
    setting_type setting_type NOT NULL,
    section_id VARCHAR(100) NOT NULL,
    parent_section_id VARCHAR(100),
    section_name VARCHAR(200) NOT NULL,
    description TEXT,
    visible BOOLEAN DEFAULT true,
    button_group VARCHAR(100),
    button_id VARCHAR(100),
    pending_update BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Composite unique constraint
    UNIQUE (user_id, user_type, contractor_name, section_id)
);

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_accordion_options_user ON accordion_options(user_id, user_type);
CREATE INDEX IF NOT EXISTS idx_accordion_options_contractor ON accordion_options(contractor_name);
CREATE INDEX IF NOT EXISTS idx_accordion_options_section ON accordion_options(section_id);
CREATE INDEX IF NOT EXISTS idx_accordion_options_parent ON accordion_options(parent_section_id);

-- Create trigger for timestamp updates
CREATE TRIGGER update_accordion_options_timestamp
    BEFORE UPDATE ON accordion_options
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE accordion_options ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own display options" ON accordion_options;
DROP POLICY IF EXISTS "Users can insert their own display options" ON accordion_options;
DROP POLICY IF EXISTS "Users can update their own display options" ON accordion_options;
DROP POLICY IF EXISTS "Users can delete their own display options" ON accordion_options;
DROP POLICY IF EXISTS "Users can view template settings" ON accordion_options;

-- Create RLS policies
CREATE POLICY "Users can view their own display options"
    ON accordion_options FOR SELECT
    USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert their own display options"
    ON accordion_options FOR INSERT
    WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update their own display options"
    ON accordion_options FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own display options"
    ON accordion_options FOR DELETE
    USING (auth.uid() = user_id);

-- Function to get user's display settings
CREATE OR REPLACE FUNCTION get_ui_display_settings(
    p_user_id UUID, 
    p_user_type VARCHAR,
    p_contractor_name VARCHAR DEFAULT NULL
)
RETURNS TABLE (
    setting_type setting_type,
    section_id VARCHAR,
    parent_section_id VARCHAR,
    section_name VARCHAR,
    description TEXT,
    visible BOOLEAN,
    button_group VARCHAR,
    button_id VARCHAR,
    contractor_name VARCHAR
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ao.setting_type,
        ao.section_id,
        ao.parent_section_id,
        ao.section_name,
        ao.description,
        ao.visible,
        ao.button_group,
        ao.button_id,
        ao.contractor_name
    FROM accordion_options ao
    WHERE ao.user_id = p_user_id
    AND ao.user_type = p_user_type
    AND (p_contractor_name IS NULL OR ao.contractor_name = p_contractor_name)
    ORDER BY ao.section_id;
END;
$$;

-- Function to update display settings
CREATE OR REPLACE FUNCTION update_ui_display_setting(
    p_user_id UUID,
    p_user_type VARCHAR,
    p_section_id VARCHAR,
    p_visible BOOLEAN,
    p_contractor_name VARCHAR DEFAULT NULL
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    UPDATE accordion_options
    SET visible = p_visible
    WHERE user_id = p_user_id
    AND user_type = p_user_type
    AND section_id = p_section_id
    AND (p_contractor_name IS NULL OR contractor_name = p_contractor_name);
    
    -- If no row was updated, insert a new one
    IF NOT FOUND THEN
        INSERT INTO accordion_options (
            user_id,
            user_type,
            contractor_name,
            setting_type,
            section_id,
            section_name,
            visible
        )
        VALUES (
            p_user_id,
            p_user_type,
            p_contractor_name,
            CASE 
                WHEN p_section_id LIKE '%modal%' THEN 'modal'::setting_type 
                ELSE 'accordion'::setting_type 
            END,
            p_section_id,
            p_section_id, -- Default to section_id as name, can be updated later
            p_visible
        );
    END IF;
END;
$$;

-- Function to initialize default settings for a new user
CREATE OR REPLACE FUNCTION initialize_user_display_settings(
    p_user_id UUID,
    p_user_type VARCHAR,
    p_contractor_name VARCHAR DEFAULT NULL
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    -- Insert all current modal settings for the new user
    INSERT INTO accordion_options (
        user_id,
        user_type,
        contractor_name,
        setting_type,
        section_id,
        section_name,
        description,
        button_group,
        visible,
        pending_update
    )
    SELECT 
        p_user_id,
        p_user_type,
        p_contractor_name,
        setting_type,
        section_id,
        section_name,
        description,
        button_group,
        true,
        false
    FROM accordion_options
    WHERE setting_type = 'modal'
    AND user_id IS NULL -- Template settings
    ON CONFLICT (user_id, user_type, contractor_name, section_id) DO NOTHING;
    
    -- Insert default accordion settings if they don't exist
    INSERT INTO accordion_options (
        user_id,
        user_type,
        contractor_name,
        setting_type,
        section_id,
        section_name,
        description,
        visible,
        pending_update
    )
    VALUES 
        (p_user_id, p_user_type, p_contractor_name, 'accordion', 'accordion-button-0100', 'Home', 'Home section', true, false),
        (p_user_id, p_user_type, p_contractor_name, 'accordion', 'accordion-button-0102', 'Administration', 'Administration section', true, false),
        (p_user_id, p_user_type, p_contractor_name, 'accordion', 'accordion-button-0200', 'Commercial', 'Commercial section', true, false)
    ON CONFLICT (user_id, user_type, contractor_name, section_id) DO NOTHING;
END;
$$;

-- Create function to sync modal settings
CREATE OR REPLACE FUNCTION sync_modal_settings() 
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    -- When a new modal setting is added or updated
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        -- Propagate to all users if it's a template setting
        IF NEW.user_id IS NULL AND NEW.setting_type = 'modal' THEN
            INSERT INTO accordion_options (
                user_id,
                user_type,
                contractor_name,
                setting_type,
                section_id,
                section_name,
                description,
                button_group,
                visible,
                pending_update
            )
            SELECT 
                DISTINCT user_id,
                user_type,
                contractor_name,
                NEW.setting_type,
                NEW.section_id,
                NEW.section_name,
                NEW.description,
                NEW.button_group,
                true,
                false
            FROM accordion_options
            WHERE user_id IS NOT NULL
            ON CONFLICT (user_id, user_type, contractor_name, section_id) 
            DO UPDATE SET
                section_name = EXCLUDED.section_name,
                description = EXCLUDED.description,
                button_group = EXCLUDED.button_group,
                pending_update = false;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger for syncing modal settings
CREATE TRIGGER sync_modal_settings_trigger
    AFTER INSERT OR UPDATE ON accordion_options
    FOR EACH ROW
    EXECUTE FUNCTION sync_modal_settings();

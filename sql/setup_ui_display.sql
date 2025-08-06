-- Create enum for setting types
CREATE TYPE setting_type AS ENUM ('accordion', 'modal');

-- Create table for accordion and modal display options
CREATE TABLE accordion_options (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    user_type VARCHAR(50) NOT NULL,
    contractor_name VARCHAR(200), -- Added contractor_name field
    setting_type setting_type NOT NULL,
    section_id VARCHAR(100) NOT NULL, -- e.g. 'accordion-button-0100', '0200-all-documents'
    parent_section_id VARCHAR(100), -- For hierarchical sections, NULL for top-level
    section_name VARCHAR(200) NOT NULL, -- e.g. 'Home', 'Administration'
    description TEXT,
    visible BOOLEAN DEFAULT true,
    button_group VARCHAR(100), -- For modals, e.g. 'document-buttons'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Composite unique constraint to prevent duplicate settings
    UNIQUE (user_id, user_type, contractor_name, section_id)
);

-- Create indexes for faster lookups
CREATE INDEX idx_accordion_options_user ON accordion_options(user_id, user_type);
CREATE INDEX idx_accordion_options_contractor ON accordion_options(contractor_name);
CREATE INDEX idx_accordion_options_section ON accordion_options(section_id);
CREATE INDEX idx_accordion_options_parent ON accordion_options(parent_section_id);

-- Create function to update timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update timestamp
CREATE TRIGGER update_accordion_options_timestamp
    BEFORE UPDATE ON accordion_options
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create RLS policies
ALTER TABLE accordion_options ENABLE ROW LEVEL SECURITY;

-- Policy for viewing options
CREATE POLICY "Users can view their own display options"
    ON accordion_options FOR SELECT
    USING (auth.uid() = user_id);

-- Policy for inserting options
CREATE POLICY "Users can insert their own display options"
    ON accordion_options FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy for updating options
CREATE POLICY "Users can update their own display options"
    ON accordion_options FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policy for deleting options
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
DECLARE
    v_sections JSON[];
    v_section JSON;
BEGIN
    -- Define default sections
    v_sections := ARRAY[
        '{"type": "accordion", "id": "accordion-button-0100", "name": "Home", "description": "Home section"}',
        '{"type": "accordion", "id": "accordion-button-0102", "name": "Administration", "description": "Administration section"}',
        '{"type": "accordion", "id": "accordion-button-0200", "name": "Commercial", "description": "Commercial section"}',
        '{"type": "modal", "id": "0200-all-documents", "name": "Documents Modal", "description": "Document management modal", "button_group": "document-buttons"}',
        '{"type": "modal", "id": "0200-all-team-chat", "name": "Team Chat Modal", "description": "Team chat modal", "button_group": "chat-buttons"}'
    ]::JSON[];

    -- Insert default settings
    FOREACH v_section IN ARRAY v_sections
    LOOP
        INSERT INTO accordion_options (
            user_id,
            user_type,
            contractor_name,
            setting_type,
            section_id,
            section_name,
            description,
            button_group,
            visible
        )
        VALUES (
            p_user_id,
            p_user_type,
            p_contractor_name,
            (v_section->>'type')::setting_type,
            v_section->>'id',
            v_section->>'name',
            v_section->>'description',
            v_section->>'button_group',
            true
        )
        ON CONFLICT (user_id, user_type, contractor_name, section_id) DO NOTHING;
    END LOOP;
END;
$$;

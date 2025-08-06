-- Drop existing tables if they exist
DROP TABLE IF EXISTS accordion_options CASCADE;
DROP TABLE IF EXISTS ui_display_settings CASCADE;

-- Create accordion_options table with improved structure
CREATE TABLE accordion_options (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id INTEGER REFERENCES accordion_options(id),
    menu_level INTEGER NOT NULL DEFAULT 0,
    display_order INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create ui_display_settings table
CREATE TABLE ui_display_settings (
    id SERIAL PRIMARY KEY,
    company_id UUID NOT NULL,
    accordion_option_id INTEGER REFERENCES accordion_options(id),
    is_visible BOOLEAN DEFAULT true,
    user_type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(company_id, accordion_option_id, user_type)
);

-- Create function to get UI display settings
CREATE OR REPLACE FUNCTION get_ui_display_settings(
    p_user_id UUID,
    p_user_type VARCHAR,
    p_company_id UUID
)
RETURNS TABLE (
    option_id INTEGER,
    option_name VARCHAR,
    parent_id INTEGER,
    menu_level INTEGER,
    display_order INTEGER,
    is_visible BOOLEAN
) LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ao.id,
        ao.name,
        ao.parent_id,
        ao.menu_level,
        ao.display_order,
        COALESCE(uds.is_visible, true) as is_visible
    FROM 
        accordion_options ao
    LEFT JOIN ui_display_settings uds ON 
        ao.id = uds.accordion_option_id 
        AND uds.company_id = p_company_id 
        AND uds.user_type = p_user_type
    WHERE 
        ao.is_active = true
    ORDER BY 
        ao.menu_level, 
        ao.display_order;
END;
$$;

-- Create function to update UI display setting
CREATE OR REPLACE FUNCTION update_ui_display_setting(
    p_company_id UUID,
    p_accordion_option_id INTEGER,
    p_user_type VARCHAR,
    p_is_visible BOOLEAN
)
RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO ui_display_settings (
        company_id,
        accordion_option_id,
        user_type,
        is_visible
    )
    VALUES (
        p_company_id,
        p_accordion_option_id,
        p_user_type,
        p_is_visible
    )
    ON CONFLICT (company_id, accordion_option_id, user_type)
    DO UPDATE SET
        is_visible = p_is_visible,
        updated_at = CURRENT_TIMESTAMP;
    
    RETURN true;
END;
$$;

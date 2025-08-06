-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL UNIQUE,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT company_name_not_empty CHECK (length(trim(name)) > 0)
);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_companies_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS update_companies_timestamp ON companies;

-- Create trigger
CREATE TRIGGER update_companies_timestamp
    BEFORE UPDATE ON companies
    FOR EACH ROW
    EXECUTE FUNCTION update_companies_updated_at();

-- Insert default companies
INSERT INTO companies (name) VALUES
('Company One'),
('Company Two'),
('Company Three');

-- Update accordion_options to reference companies
ALTER TABLE accordion_options
DROP CONSTRAINT IF EXISTS fk_accordion_company;

ALTER TABLE accordion_options
DROP COLUMN IF EXISTS company_id;

ALTER TABLE accordion_options
ADD COLUMN company_id INTEGER REFERENCES companies(id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_accordion_company 
ON accordion_options(company_id);

-- Add function to get company name
CREATE OR REPLACE FUNCTION get_company_name(p_company_id INTEGER)
RETURNS VARCHAR LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_company_name VARCHAR;
BEGIN
    IF p_company_id IS NULL THEN
        RAISE EXCEPTION 'Company ID cannot be null';
    END IF;

    SELECT name INTO v_company_name
    FROM companies
    WHERE id = p_company_id;

    IF v_company_name IS NULL THEN
        RAISE EXCEPTION 'Company not found with ID: %', p_company_id;
    END IF;

    RETURN v_company_name;
END;
$$;

-- Update get_ui_display_settings function
CREATE OR REPLACE FUNCTION get_ui_display_settings(
    p_user_id UUID, 
    p_user_type VARCHAR,
    p_company_id INTEGER
)
RETURNS TABLE (
    setting_type setting_type,
    section_id VARCHAR,
    parent_section_id VARCHAR,
    section_name VARCHAR,
    description TEXT,
    visible BOOLEAN,
    button_group VARCHAR,
    company_id INTEGER
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    -- Validate input
    IF p_user_id IS NULL THEN
        RAISE EXCEPTION 'User ID is required';
    END IF;

    IF p_user_type IS NULL OR length(trim(p_user_type)) = 0 THEN
        RAISE EXCEPTION 'User type is required';
    END IF;

    IF p_company_id IS NULL THEN
        RAISE EXCEPTION 'Company ID is required';
    END IF;

    -- Verify company exists and is active
    IF NOT EXISTS (SELECT 1 FROM companies WHERE id = p_company_id AND active = true) THEN
        RAISE EXCEPTION 'Invalid or inactive company ID: %', p_company_id;
    END IF;

    RETURN QUERY
    SELECT 
        ao.setting_type,
        ao.section_id,
        ao.parent_section_id,
        ao.section_name,
        ao.description,
        ao.visible,
        ao.button_group,
        ao.company_id
    FROM accordion_options ao
    WHERE ao.user_id = p_user_id
    AND ao.user_type = p_user_type
    AND ao.company_id = p_company_id
    ORDER BY ao.section_id;
END;
$$;

-- Update update_ui_display_setting function
CREATE OR REPLACE FUNCTION update_ui_display_setting(
    p_user_id UUID,
    p_user_type VARCHAR,
    p_section_id VARCHAR,
    p_visible BOOLEAN,
    p_company_id INTEGER
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    -- Validate input
    IF p_user_id IS NULL THEN
        RAISE EXCEPTION 'User ID is required';
    END IF;

    IF p_user_type IS NULL OR length(trim(p_user_type)) = 0 THEN
        RAISE EXCEPTION 'User type is required';
    END IF;

    IF p_section_id IS NULL OR length(trim(p_section_id)) = 0 THEN
        RAISE EXCEPTION 'Section ID is required';
    END IF;

    IF p_company_id IS NULL THEN
        RAISE EXCEPTION 'Company ID is required';
    END IF;

    -- Verify company exists and is active
    IF NOT EXISTS (SELECT 1 FROM companies WHERE id = p_company_id AND active = true) THEN
        RAISE EXCEPTION 'Invalid or inactive company ID: %', p_company_id;
    END IF;

    UPDATE accordion_options
    SET visible = p_visible
    WHERE user_id = p_user_id
    AND user_type = p_user_type
    AND section_id = p_section_id
    AND company_id = p_company_id;
    
    -- If no row was updated, insert a new one
    IF NOT FOUND THEN
        INSERT INTO accordion_options (
            user_id,
            user_type,
            company_id,
            setting_type,
            section_id,
            section_name,
            visible
        )
        VALUES (
            p_user_id,
            p_user_type,
            p_company_id,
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

-- Update initialize_user_display_settings function
CREATE OR REPLACE FUNCTION initialize_user_display_settings(
    p_user_id UUID,
    p_user_type VARCHAR,
    p_company_id INTEGER
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_sections JSON[];
    v_section JSON;
BEGIN
    -- Validate input
    IF p_user_id IS NULL THEN
        RAISE EXCEPTION 'User ID is required';
    END IF;

    IF p_user_type IS NULL OR length(trim(p_user_type)) = 0 THEN
        RAISE EXCEPTION 'User type is required';
    END IF;

    IF p_company_id IS NULL THEN
        RAISE EXCEPTION 'Company ID is required';
    END IF;

    -- Verify company exists and is active
    IF NOT EXISTS (SELECT 1 FROM companies WHERE id = p_company_id AND active = true) THEN
        RAISE EXCEPTION 'Invalid or inactive company ID: %', p_company_id;
    END IF;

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
            company_id,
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
            p_company_id,
            (v_section->>'type')::setting_type,
            v_section->>'id',
            v_section->>'name',
            v_section->>'description',
            v_section->>'button_group',
            true
        )
        ON CONFLICT (user_id, user_type, company_id, section_id) DO NOTHING;
    END LOOP;
END;
$$;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view companies" ON companies;
DROP POLICY IF EXISTS "Only admins can insert companies" ON companies;
DROP POLICY IF EXISTS "Only admins can update companies" ON companies;
DROP POLICY IF EXISTS "Only admins can delete companies" ON companies;

-- Add RLS policies for companies table
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view companies"
    ON companies FOR SELECT
    USING (true);

CREATE POLICY "Only admins can insert companies"
    ON companies FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM user_management
        WHERE user_id = auth.uid()
        AND role = 'admin'
    ));

CREATE POLICY "Only admins can update companies"
    ON companies FOR UPDATE
    USING (EXISTS (
        SELECT 1 FROM user_management
        WHERE user_id = auth.uid()
        AND role = 'admin'
    ))
    WITH CHECK (EXISTS (
        SELECT 1 FROM user_management
        WHERE user_id = auth.uid()
        AND role = 'admin'
    ));

CREATE POLICY "Only admins can delete companies"
    ON companies FOR DELETE
    USING (EXISTS (
        SELECT 1 FROM user_management
        WHERE user_id = auth.uid()
        AND role = 'admin'
    ));

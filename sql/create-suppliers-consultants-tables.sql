-- Create Suppliers table
CREATE TABLE IF NOT EXISTS public.suppliers (
  id SERIAL PRIMARY KEY,
  name CHARACTER VARYING(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  address TEXT,
  email TEXT,
  phone TEXT,
  contact_person TEXT,
  project_id UUID,
  supplier_type TEXT,
  CONSTRAINT suppliers_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects (id)
) TABLESPACE pg_default;

COMMENT ON TABLE public.suppliers IS 'Table to store supplier information for procurement';
COMMENT ON COLUMN public.suppliers.supplier_type IS 'Type of supplier (e.g., materials, equipment, services)';

-- Create Consultants table
CREATE TABLE IF NOT EXISTS public.consultants (
  id SERIAL PRIMARY KEY,
  name CHARACTER VARYING(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  address TEXT,
  email TEXT,
  phone TEXT,
  contact_person TEXT,
  project_id UUID,
  consultant_type TEXT,
  CONSTRAINT consultants_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects (id)
) TABLESPACE pg_default;

COMMENT ON TABLE public.consultants IS 'Table to store consultant information for projects';
COMMENT ON COLUMN public.consultants.consultant_type IS 'Type of consultant (e.g., engineering, architectural, legal)';

-- Create Contractors table (ensure it exists with proper schema)
CREATE TABLE IF NOT EXISTS public.contractors (
  id SERIAL PRIMARY KEY,
  name CHARACTER VARYING(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  address TEXT,
  email TEXT,
  phone TEXT,
  contact_person TEXT,
  project_id UUID,
  CONSTRAINT contractors_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects (id)
) TABLESPACE pg_default;

-- Add enhanced fields to contractors table if they don't exist
ALTER TABLE public.contractors 
ADD COLUMN IF NOT EXISTS contractor_type TEXT;

ALTER TABLE public.contractors 
ADD COLUMN IF NOT EXISTS construction_type TEXT;

ALTER TABLE public.contractors 
ADD COLUMN IF NOT EXISTS sector TEXT;

-- Add comments for the contractor columns
COMMENT ON TABLE public.contractors IS 'Table to store contractor information for projects';
COMMENT ON COLUMN public.contractors.contractor_type IS 'Type of contractor (e.g., general, electrical, plumbing)';
COMMENT ON COLUMN public.contractors.construction_type IS 'Type of construction (EPCM, EPC, Construction Only, Design-Build)';
COMMENT ON COLUMN public.contractors.sector IS 'Industry sector (Mining, Oil & Gas, Power Generation, etc)';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_suppliers_project_id ON suppliers(project_id);
CREATE INDEX IF NOT EXISTS idx_suppliers_email ON suppliers(email);
CREATE INDEX IF NOT EXISTS idx_suppliers_name ON suppliers(name);

CREATE INDEX IF NOT EXISTS idx_consultants_project_id ON consultants(project_id);
CREATE INDEX IF NOT EXISTS idx_consultants_email ON consultants(email);
CREATE INDEX IF NOT EXISTS idx_consultants_name ON consultants(name);

CREATE INDEX IF NOT EXISTS idx_contractors_project_id ON contractors(project_id);
CREATE INDEX IF NOT EXISTS idx_contractors_email ON contractors(email);
CREATE INDEX IF NOT EXISTS idx_contractors_name ON contractors(name);

-- Create indexes for contractor enhanced fields
CREATE INDEX IF NOT EXISTS idx_contractors_contractor_type ON contractors(contractor_type);
CREATE INDEX IF NOT EXISTS idx_contractors_construction_type ON contractors(construction_type);
CREATE INDEX IF NOT EXISTS idx_contractors_sector ON contractors(sector);

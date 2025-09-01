# Procurement Database Integration Guide

## Overview
This document describes the database integration for the procurement module, including the contractors, suppliers, and consultants tables that store contact information scraped by the enhanced ContactScraperModal with advanced filtering capabilities.

## Database Schema

### Contractors Table
```sql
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
  contractor_type TEXT,
  construction_type TEXT,
  sector TEXT,
  CONSTRAINT contractors_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects (id)
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractors IS 'Table to store contractor information for projects';
COMMENT ON COLUMN public.contractors.contractor_type IS 'Type of contractor (e.g., general, electrical, plumbing)';
COMMENT ON COLUMN public.contractors.construction_type IS 'Type of construction (EPCM, EPC, Construction Only, Design-Build)';
COMMENT ON COLUMN public.contractors.sector IS 'Industry sector (Mining, Oil & Gas, Power Generation, etc)';
```

### Suppliers Table
```sql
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
```

### Consultants Table
```sql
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
```

## Enhanced ContactScraperModal Features

The enhanced ContactScraperModal provides advanced filtering capabilities for each entity type:

### Suppliers
- **Product-based search**: Search by specific products/materials with checkbox selection
- **Multiple product selection**: Select multiple products to search for suppliers that handle all selected items
- **Add new products**: Ability to add products not currently in the predefined list
- **Automatic supplier_type population**: Supplier type is automatically set based on selected products

### Contractors
- **Contractor Type**: Filter by specialization (General Contractor, Electrical Contractor, etc.)
- **Construction Type**: Filter by project delivery method (EPCM, EPC, Construction Only, Design-Build)
- **Sector**: Filter by industry sector (Mining, Oil & Gas, Power Generation, etc.)
- **Enhanced categorization**: All contractor-specific fields are automatically populated

### Consultants
- **Consultant Type**: Filter by area of expertise (Civil Engineer, Architect, Project Manager, etc.)
- **Specialization tracking**: Automatic consultant_type population based on selection

## Data Flow

1. User selects entity type (Suppliers/Contractors/Consultants) in ContactScraperModal
2. User applies specific filters based on entity type:
   - Suppliers: Select products from checkbox list or add new products
   - Contractors: Select contractor type, construction type, and sector from dropdowns
   - Consultants: Select consultant type from dropdown
3. User enters common search criteria (country, number of results, email, etc.)
4. LangChain agent scrapes web for contact information using enhanced search parameters
5. Results are automatically saved to appropriate Supabase table with contextual metadata
6. Data is available for reporting and project assignment with enhanced filtering capabilities

## Migration Scripts

To create the tables, run the migration script:
`sql/create-suppliers-consultants-tables.sql`

This script is safe to run on both new and existing installations as it uses `IF NOT EXISTS` clauses and will add the enhanced fields to existing tables automatically.

If you prefer to run a separate script to add the enhanced fields to existing tables, run:
`sql/alter-contractors-add-enhanced-fields.sql`

Both scripts are idempotent and can be run multiple times without causing errors.

## Future Enhancements

- Add project_id linking to associate contacts with specific projects
- Implement data deduplication to avoid duplicate entries
- Add validation for email and phone number formats
- Create admin interface for manual data entry and editing
- Enhance geographic filtering capabilities with regional compliance rules (South Africa, Guinea, Saudi Arabia)
- Implement supplier/contractor rating and review system

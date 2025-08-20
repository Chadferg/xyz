# Implementation Guide - Dynamic Accordion System

## Yes, you need to run SQL scripts to implement the system

The dynamic accordion system requires database schema changes and data setup. Here's the step-by-step implementation:

## Required SQL Scripts (in order)

### 1. **Core Schema Setup**
```bash
psql -d your_database -f create-accordion-sections-schema.sql
```
**What it does**: Creates the core tables (sections, section_organization_mapping, projects, phases, etc.)

### 2. **Multi-Organization Support** 
```bash
psql -d your_database -f update-schema-for-multi-org-pages.sql
```
**What it does**: Adds many-to-many relationships between pages and organizations

### 3. **All Organization Templates**
```bash
psql -d your_database -f setup-all-organization-templates.sql
```
**What it does**: Configures all existing organizations (Legal, Construction, EPC, EPCM) as templates

## Alternative: Single Combined Script

If you prefer to run everything at once, you can combine the scripts:

```bash
# Create combined script
cat create-accordion-sections-schema.sql \
    update-schema-for-multi-org-pages.sql \
    setup-all-organization-templates.sql > complete-accordion-setup.sql

# Run combined script
psql -d your_database -f complete-accordion-setup.sql
```

## What Happens After Running SQL

### 1. **Database Changes**
- New tables created for dynamic accordion management
- Existing organizations marked as templates
- Page-organization relationships established
- Section mappings configured

### 2. **EPCM Accordion Fixed**
- EPCM pages will load dynamically from database
- Accordion sections appear properly on port 3060
- Organization-specific customization enabled

### 3. **Template System Active**
- All existing orgs (Legal, Construction, EPC, EPCM) become templates
- New organizations can be created from any template
- Each organization can customize pages independently

## Verification Queries

After running the SQL, verify the setup:

```sql
-- Check templates are configured
SELECT template_category, template_name, template_pages_count 
FROM all_template_organizations;

-- Check EPCM accordion structure
SELECT section_name, page_name, organization_name 
FROM accordion_structure 
WHERE organization_name LIKE '%EPCM%'
ORDER BY section_display_order, page_display_order;

-- Check page sharing strategy
SELECT page_name, page_type, sharing_strategy 
FROM page_sharing_strategy 
ORDER BY page_type;
```

## Testing the Fix

### 1. **Start the application**
```bash
npm run dev
```

### 2. **Test EPCM accordion**
- Navigate to `http://localhost:3060` (EPCM port)
- Verify accordion sections load properly
- Check that all EPCM-specific buttons appear

### 3. **Test template system**
```sql
-- Create new organization from EPCM template
SELECT * FROM create_organization_from_template(
    'Organisations - EPCM',
    'Test Mining Operations',
    'Test organization for verification'
);
```

## Rollback (if needed)

If you need to rollback the changes:

```sql
-- Remove template-related columns
ALTER TABLE organizations DROP COLUMN IF EXISTS is_template;
ALTER TABLE organizations DROP COLUMN IF EXISTS template_category;
ALTER TABLE organizations DROP COLUMN IF EXISTS parent_template_id;

-- Remove new tables (be careful - this removes data!)
DROP TABLE IF EXISTS section_page_organization_mapping;
DROP TABLE IF EXISTS page_organization_mapping;
DROP TABLE IF EXISTS section_organization_mapping;
DROP TABLE IF EXISTS sections;
```

## Summary

**Yes, run the SQL scripts** - they're essential for:
1. ✅ Fixing the EPCM accordion issue
2. ✅ Enabling dynamic accordion loading from database
3. ✅ Setting up the template system for all organizations
4. ✅ Allowing organization-specific page customization

The system won't work without these database changes since it moves from static file-based accordion configuration to dynamic database-driven configuration.

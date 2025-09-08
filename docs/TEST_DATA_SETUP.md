# Test Data Setup for Template Creation Page

This document provides instructions for setting up comprehensive test data in Supabase for the Template Creation page.

## Overview

The test data includes:
1. Template categories with accurate counts
2. Sample governance document templates (at least 1 per category)
3. Test pages that will be used as disciplines
4. Proper filtering and exclusion rules

## Setup Instructions

### 1. Run the Template Categories and Templates Script

Execute `sql/create-test-template-data.sql` in your Supabase SQL Editor:

```sql
-- This will:
-- 1. Create/update template categories with proper metadata
-- 2. Insert sample templates for each category
-- 3. Update category counts based on actual template counts
```

### 2. Run the Pages Data Script

Execute `sql/create-test-pages-data.sql` in your Supabase SQL Editor:

```sql
-- This will:
-- 1. Create test pages that will be used as disciplines
-- 2. Include pages that should be excluded (E*, D*, 00200, 03010)
-- 3. Set up proper organization associations
```

## Data Structure

### Template Categories
- **Core Governance**: contracts, policies, approvals, reports, compliance, safety, quality, legal
- **Engineering**: civil, mechanical, electrical, process, architectural
- **Operational**: procedures, forms, guidelines, checklists, handbooks
- **Management**: risk, audit, performance, training
- **Industry-Specific**: construction, procurement, environmental, hr, finance

### Template Types
- **document**: General document templates
- **policy**: Policy documents
- **matrix**: Approval matrices
- **form**: Data collection forms

### Page Exclusion Rules
Pages are excluded from disciplines dropdown if they:
- Start with 'E' (External)
- Start with 'D' (Deprecated)
- Have prefix '00200' (Commercial)
- Have prefix '03010' (Special Projects)

## Verification Queries

### Check Template Data
```sql
-- Total templates
SELECT COUNT(*) as total_templates FROM governance_document_templates;

-- Templates per category
SELECT category, COUNT(*) as count FROM governance_document_templates GROUP BY category ORDER BY category;

-- Active categories
SELECT COUNT(*) as total_categories FROM template_categories WHERE count > 0;
```

### Check Pages Data
```sql
-- Total pages
SELECT COUNT(*) as total_pages FROM pages;

-- Valid discipline pages (should be included)
SELECT page_prefix, page_name FROM pages 
WHERE page_prefix NOT LIKE 'E%' 
AND page_prefix NOT LIKE 'D%' 
AND page_prefix NOT IN ('00200', '03010') 
ORDER BY page_prefix;

-- Excluded pages (should be filtered out)
SELECT page_prefix, page_name FROM pages 
WHERE page_prefix LIKE 'E%' 
OR page_prefix LIKE 'D%' 
OR page_prefix IN ('00200', '03010') 
ORDER BY page_prefix;
```

## Testing the Template Creation Page

After running these scripts, the Template Creation page should:

1. **Load Categories**: Display all template categories with accurate counts
2. **Load Disciplines**: Show pages as disciplines, excluding those starting with E/D and specific prefixes
3. **Filter Categories**: When a discipline is selected, show only relevant categories
4. **Display Templates**: Show templates with proper category associations
5. **Manage Categories**: Allow category management with real data

## Sample Test Scenarios

### Scenario 1: Basic Functionality
- Page loads successfully
- All categories display with correct counts
- All valid disciplines display in dropdown

### Scenario 2: Discipline Filtering
- Select "contracts-post-award" discipline
- Category dropdown should filter to relevant categories (contracts, forms, reports, approvals)
- Select "electrical-engineering" discipline
- Category dropdown should filter to relevant categories (forms, reports, policies, etc.)

### Scenario 3: Template Management
- Create a new template
- Edit existing template
- Delete template
- View template details

### Scenario 4: Category Management
- Click "Manage Category" buttons in Categories tab
- Should display category details

## Troubleshooting

### No Data Displaying
1. Verify scripts ran successfully
2. Check Supabase table permissions
3. Ensure RLS policies allow access

### Incorrect Counts
1. Run the verification queries
2. Check if templates are properly associated with categories
3. Verify the category count update query ran

### Missing Disciplines
1. Check pages table for excluded prefixes
2. Verify organization filtering
3. Ensure pages are active

## Maintenance

To update test data:
1. Modify the SQL scripts as needed
2. Re-run the scripts (ON CONFLICT handling prevents duplicates)
3. Verify changes with the verification queries

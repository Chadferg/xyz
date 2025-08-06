const fs = require('fs');

// Read the CSV file
const csvPath = './temp/cleaned_pages.csv';
const csvData = fs.readFileSync(csvPath, 'utf8');

// Split into lines
const lines = csvData.split('\n');
const header = lines[0];
const records = lines.slice(1).filter(line => line.trim() !== '');

// Parse header to get column names
const columns = header.split(',');

console.log('-- Update or insert pages records');
console.log('-- This script will update existing records or insert new ones as needed');
console.log('');

// Process each record
for (const record of records) {
    const fields = record.split(',');
    
    // Create an object with column names as keys
    const row = {};
    for (let i = 0; i < columns.length; i++) {
        row[columns[i]] = fields[i] || null;
    }
    
    // Generate the SQL statement
    console.log(`-- Record for page_prefix: ${row.page_prefix}, page_name: ${row.page_name}`);
    console.log(`INSERT INTO public.pages (`);
    console.log(`  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,`);
    console.log(`  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual`);
    console.log(`) VALUES (`);
    console.log(`  '${row.page_id}', '${row.page_prefix}', '${row.page_name}', '${row.page_slug}',`);
    console.log(`  ${row.sector_id ? `'${row.sector_id}'` : 'NULL'}, ${row.organization_id ? `'${row.organization_id}'` : 'NULL'}, '${row.organisation_name || ''}', '${row.sector_name || ''}',`);
    console.log(`  '${row.created_at}', '${row.updated_at}', ${row.display_order || 'NULL'}, ${row.parent_page_id ? `'${row.parent_page_id}'` : 'NULL'},`);
    console.log(`  ${row.sector_uuid ? `'${row.sector_uuid}'` : 'NULL'}, ${row.is_active === 'true' ? 'true' : 'false'}, ${row.hierarchy_level || 'NULL'}, ${row.is_standard_link === 'true' ? 'true' : 'false'}, ${row.is_virtual === 'true' ? 'true' : 'false'}`);
    console.log(`) ON CONFLICT (page_id) DO UPDATE SET`);
    console.log(`  page_prefix = EXCLUDED.page_prefix,`);
    console.log(`  page_name = EXCLUDED.page_name,`);
    console.log(`  page_slug = EXCLUDED.page_slug,`);
    console.log(`  sector_id = EXCLUDED.sector_id,`);
    console.log(`  organization_id = EXCLUDED.organization_id,`);
    console.log(`  organisation_name = EXCLUDED.organisation_name,`);
    console.log(`  sector_name = EXCLUDED.sector_name,`);
    console.log(`  created_at = EXCLUDED.created_at,`);
    console.log(`  updated_at = EXCLUDED.updated_at,`);
    console.log(`  display_order = EXCLUDED.display_order,`);
    console.log(`  parent_page_id = EXCLUDED.parent_page_id,`);
    console.log(`  sector_uuid = EXCLUDED.sector_uuid,`);
    console.log(`  is_active = EXCLUDED.is_active,`);
    console.log(`  hierarchy_level = EXCLUDED.hierarchy_level,`);
    console.log(`  is_standard_link = EXCLUDED.is_standard_link,`);
    console.log(`  is_virtual = EXCLUDED.is_virtual;`);
    console.log('');
}

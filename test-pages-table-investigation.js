/**
 * Pages Table Investigation Script
 * This script investigates the pages table structure and data to understand
 * why EPCM sections are not appearing in the accordion
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function investigatePagesTable() {
    console.log('🔍 Pages Table Investigation');
    console.log('=' .repeat(50));

    try {
        // 1. Get the actual column names from the pages table
        console.log('\n📋 1. PAGES TABLE COLUMNS:');
        const { data: samplePage, error: sampleError } = await supabase
            .from('pages')
            .select('*')
            .limit(1)
            .single();

        if (sampleError) {
            console.error('❌ Error fetching sample page:', sampleError);
        } else {
            console.log('Available columns in pages table:');
            Object.keys(samplePage).forEach(column => {
                console.log(`  - ${column}: ${typeof samplePage[column]} (${samplePage[column]})`);
            });
        }

        // 2. Check EPCM organization ID
        const epcmOrgId = '90cd635a-380f-4586-a3b7-a09103b6df94';
        console.log(`\n🎯 2. EPCM PAGES WITH PROPER COLUMN NAMES (Org ID: ${epcmOrgId}):`);
        
        // Try different possible column name combinations
        const possibleQueries = [
            'page_id, page_name, page_slug, sector_id, organization_id, organisation_id, display_order',
            'page_id, page_name, page_slug, sector_id, organisation_id, display_order',
            '*'
        ];

        let epcmPages = null;
        for (const selectQuery of possibleQueries) {
            try {
                const { data, error } = await supabase
                    .from('pages')
                    .select(selectQuery)
                    .or(`organization_id.eq.${epcmOrgId},organisation_id.eq.${epcmOrgId}`)
                    .limit(10);

                if (!error && data) {
                    epcmPages = data;
                    console.log(`✅ Successfully queried with: ${selectQuery}`);
                    break;
                }
            } catch (queryError) {
                console.log(`❌ Query failed with: ${selectQuery}`);
            }
        }

        if (epcmPages) {
            console.log(`Found ${epcmPages.length} EPCM pages (showing first 10):`);
            epcmPages.forEach((page, index) => {
                console.log(`\n  Page ${index + 1}:`);
                console.log(`    ID: ${page.page_id}`);
                console.log(`    Name: ${page.page_name || 'N/A'}`);
                console.log(`    Slug: ${page.page_slug || 'N/A'}`);
                console.log(`    Sector ID: ${page.sector_id || 'N/A'}`);
                console.log(`    Organization ID: ${page.organization_id || page.organisation_id || 'N/A'}`);
                console.log(`    Display Order: ${page.display_order || 'N/A'}`);
            });
        }

        // 3. Check if there are any pages with section/subsection information
        console.log('\n📊 3. CHECKING FOR SECTION/SUBSECTION DATA:');
        const { data: allPages, error: allError } = await supabase
            .from('pages')
            .select('*')
            .limit(5);

        if (allError) {
            console.error('❌ Error fetching pages:', allError);
        } else {
            console.log('Sample pages with all columns:');
            allPages.forEach((page, index) => {
                console.log(`\nPage ${index + 1} - All columns:`);
                Object.keys(page).forEach(key => {
                    if (page[key] !== null && page[key] !== undefined) {
                        console.log(`    ${key}: ${page[key]}`);
                    }
                });
            });
        }

        // 4. Check if there's a separate sections table
        console.log('\n🔍 4. CHECKING FOR SECTIONS TABLE:');
        try {
            const { data: sections, error: sectionsError } = await supabase
                .from('sections')
                .select('*')
                .limit(5);

            if (sectionsError) {
                console.log('❌ No sections table found or error:', sectionsError.message);
            } else {
                console.log(`✅ Found sections table with ${sections.length} entries (showing first 5):`);
                sections.forEach((section, index) => {
                    console.log(`\nSection ${index + 1}:`);
                    Object.keys(section).forEach(key => {
                        console.log(`    ${key}: ${section[key]}`);
                    });
                });
            }
        } catch (sectionsTableError) {
            console.log('❌ Sections table does not exist');
        }

        // 5. Check for any table that might contain accordion/menu structure
        console.log('\n🔍 5. CHECKING FOR MENU/ACCORDION STRUCTURE TABLES:');
        const possibleTables = ['menu_items', 'accordion_sections', 'navigation', 'ui_sections'];
        
        for (const tableName of possibleTables) {
            try {
                const { data, error } = await supabase
                    .from(tableName)
                    .select('*')
                    .limit(3);

                if (!error && data) {
                    console.log(`✅ Found table: ${tableName}`);
                    console.log(`Sample data:`, JSON.stringify(data[0], null, 2));
                } else {
                    console.log(`❌ Table ${tableName} not found or empty`);
                }
            } catch (tableError) {
                console.log(`❌ Table ${tableName} does not exist`);
            }
        }

        // 6. Check the relationship between pages and organizations
        console.log('\n🔗 6. ORGANIZATION-PAGE RELATIONSHIPS:');
        const { data: orgPages, error: orgError } = await supabase
            .from('pages')
            .select('organization_id, organisation_id, page_name, sector_id')
            .not('page_name', 'is', null)
            .limit(20);

        if (orgError) {
            console.error('❌ Error fetching organization pages:', orgError);
        } else {
            const orgGroups = {};
            orgPages.forEach(page => {
                const orgId = page.organization_id || page.organisation_id;
                if (!orgGroups[orgId]) {
                    orgGroups[orgId] = [];
                }
                orgGroups[orgId].push(page);
            });

            console.log('Pages grouped by organization:');
            Object.keys(orgGroups).forEach(orgId => {
                console.log(`  Organization ${orgId}: ${orgGroups[orgId].length} pages`);
                orgGroups[orgId].slice(0, 3).forEach(page => {
                    console.log(`    - ${page.page_name}`);
                });
                if (orgGroups[orgId].length > 3) {
                    console.log(`    ... and ${orgGroups[orgId].length - 3} more`);
                }
            });
        }

    } catch (error) {
        console.error('❌ Investigation failed:', error);
    }
}

// Run the investigation
investigatePagesTable().then(() => {
    console.log('\n✅ Pages table investigation complete');
    process.exit(0);
}).catch(error => {
    console.error('❌ Investigation failed:', error);
    process.exit(1);
});

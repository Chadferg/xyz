/**
 * EPCM Data Investigation Script
 * This script investigates the EPCM accordion button issue by:
 * 1. Checking organizations in the database
 * 2. Checking pages/sections associated with EPCM organization
 * 3. Understanding the relationship between organizations and sections
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase environment variables');
    console.log('SUPABASE_URL:', supabaseUrl ? 'Set' : 'Missing');
    console.log('SUPABASE_ANON_KEY:', supabaseKey ? 'Set' : 'Missing');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function investigateEPCMData() {
    console.log('🔍 EPCM Data Investigation');
    console.log('=' .repeat(50));

    try {
        // 1. Check all organizations
        console.log('\n📋 1. ORGANIZATIONS IN DATABASE:');
        const { data: organizations, error: orgError } = await supabase
            .from('organizations')
            .select('*')
            .order('name');

        if (orgError) {
            console.error('❌ Error fetching organizations:', orgError);
        } else {
            console.log(`Found ${organizations.length} organizations:`);
            organizations.forEach(org => {
                console.log(`  - ID: ${org.id}`);
                console.log(`    Name: ${org.name}`);
                console.log(`    Sector ID: ${org.sector_id}`);
                console.log(`    Active: ${org.is_active}`);
                console.log(`    Template: ${org.is_template}`);
                console.log(`    Created: ${org.created_at}`);
                console.log('');
            });
        }

        // 2. Find EPCM organization specifically
        console.log('\n🎯 2. EPCM ORGANIZATION DETAILS:');
        const { data: epcmOrg, error: epcmError } = await supabase
            .from('organizations')
            .select('*')
            .ilike('name', '%EPCM%')
            .single();

        if (epcmError) {
            console.error('❌ Error fetching EPCM organization:', epcmError);
        } else if (epcmOrg) {
            console.log('✅ EPCM Organization found:');
            console.log(`  - ID: ${epcmOrg.id}`);
            console.log(`  - Name: ${epcmOrg.name}`);
            console.log(`  - Sector ID: ${epcmOrg.sector_id}`);
            console.log(`  - Active: ${epcmOrg.is_active}`);
            console.log(`  - Template: ${epcmOrg.is_template}`);
        } else {
            console.log('❌ No EPCM organization found');
        }

        // 3. Check pages table structure
        console.log('\n📄 3. PAGES TABLE STRUCTURE:');
        const { data: pagesSchema, error: schemaError } = await supabase
            .rpc('get_table_columns', { table_name: 'pages' });

        if (schemaError) {
            console.log('⚠️  Could not get pages table schema, trying direct query...');
            // Try to get a sample page to understand structure
            const { data: samplePages, error: sampleError } = await supabase
                .from('pages')
                .select('*')
                .limit(3);

            if (sampleError) {
                console.error('❌ Error fetching sample pages:', sampleError);
            } else if (samplePages && samplePages.length > 0) {
                console.log('Sample page structure:');
                console.log(JSON.stringify(samplePages[0], null, 2));
            }
        } else {
            console.log('Pages table columns:', pagesSchema);
        }

        // 4. Check pages associated with EPCM organization
        if (epcmOrg) {
            console.log('\n🔗 4. PAGES ASSOCIATED WITH EPCM ORGANIZATION:');
            const { data: epcmPages, error: epcmPagesError } = await supabase
                .from('pages')
                .select('*')
                .eq('organisation_id', epcmOrg.id);

            if (epcmPagesError) {
                console.error('❌ Error fetching EPCM pages:', epcmPagesError);
            } else {
                console.log(`Found ${epcmPages.length} pages for EPCM organization:`);
                epcmPages.forEach(page => {
                    console.log(`  - Page ID: ${page.page_id}`);
                    console.log(`    Title: ${page.title}`);
                    console.log(`    URL: ${page.url}`);
                    console.log(`    Section: ${page.section}`);
                    console.log(`    Subsection: ${page.subsection || 'None'}`);
                    console.log(`    Active: ${page.is_active}`);
                    console.log(`    Order: ${page.display_order}`);
                    console.log('');
                });
            }
        }

        // 5. Check all pages to understand organization distribution
        console.log('\n📊 5. PAGES BY ORGANIZATION:');
        const { data: allPages, error: allPagesError } = await supabase
            .from('pages')
            .select('organisation_id, title, section, subsection')
            .order('organisation_id');

        if (allPagesError) {
            console.error('❌ Error fetching all pages:', allPagesError);
        } else {
            const pagesByOrg = {};
            allPages.forEach(page => {
                const orgId = page.organisation_id || 'null';
                if (!pagesByOrg[orgId]) {
                    pagesByOrg[orgId] = [];
                }
                pagesByOrg[orgId].push(page);
            });

            Object.keys(pagesByOrg).forEach(orgId => {
                const orgName = organizations.find(org => org.id === orgId)?.name || 'Unknown';
                console.log(`  Organization: ${orgName} (ID: ${orgId})`);
                console.log(`    Pages: ${pagesByOrg[orgId].length}`);
                
                // Group by section
                const sections = {};
                pagesByOrg[orgId].forEach(page => {
                    const section = page.section || 'No Section';
                    if (!sections[section]) {
                        sections[section] = [];
                    }
                    sections[section].push(page);
                });

                Object.keys(sections).forEach(section => {
                    console.log(`      Section "${section}": ${sections[section].length} pages`);
                });
                console.log('');
            });
        }

        // 6. Check sectors table to understand sector relationships
        console.log('\n🏢 6. SECTORS IN DATABASE:');
        const { data: sectors, error: sectorsError } = await supabase
            .from('sectors')
            .select('*')
            .order('sector_name');

        if (sectorsError) {
            console.error('❌ Error fetching sectors:', sectorsError);
        } else {
            console.log(`Found ${sectors.length} sectors:`);
            sectors.forEach(sector => {
                console.log(`  - ID: ${sector.sector_id}`);
                console.log(`    Name: ${sector.sector_name}`);
                console.log(`    Active: ${sector.is_active}`);
                console.log('');
            });

            // Match EPCM organization to its sector
            if (epcmOrg) {
                const epcmSector = sectors.find(s => s.sector_id === epcmOrg.sector_id);
                console.log(`EPCM Organization Sector: ${epcmSector ? epcmSector.sector_name : 'Not found'}`);
            }
        }

        // 7. Test the API endpoint that the client uses
        console.log('\n🌐 7. TESTING API ENDPOINT:');
        try {
            const response = await fetch('http://localhost:3003/api/organizations');
            if (response.ok) {
                const apiData = await response.json();
                console.log('✅ API Response successful');
                console.log(`API returned ${apiData.data?.length || 0} organizations`);
                
                const apiEpcm = apiData.data?.find(org => org.name.includes('EPCM'));
                if (apiEpcm) {
                    console.log('✅ EPCM organization found in API response:');
                    console.log(JSON.stringify(apiEpcm, null, 2));
                } else {
                    console.log('❌ EPCM organization NOT found in API response');
                }
            } else {
                console.log(`❌ API request failed: ${response.status} ${response.statusText}`);
            }
        } catch (apiError) {
            console.log('❌ API request error:', apiError.message);
            console.log('(This is expected if the server is not running)');
        }

    } catch (error) {
        console.error('❌ Investigation failed:', error);
    }
}

// Run the investigation
investigateEPCMData().then(() => {
    console.log('\n✅ Investigation complete');
    process.exit(0);
}).catch(error => {
    console.error('❌ Investigation failed:', error);
    process.exit(1);
});

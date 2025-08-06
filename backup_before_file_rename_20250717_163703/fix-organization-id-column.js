#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function fixOrganizationIdColumn() {
    console.log('Fixing organization_id column type and populating data...');
    
    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    try {
        // Step 1: Read CSV data to get the organization mappings
        const csvPath = '/Users/alistairtennant/Downloads/pages_rows (9).csv';
        const csvContent = await fs.readFile(csvPath, 'utf8');
        const csvLines = csvContent.split('\n').filter(line => line.trim());
        const headers = csvLines[0].split(',');
        
        console.log('CSV headers:', headers);
        
        // Parse CSV data
        const csvData = [];
        for (let i = 1; i < csvLines.length; i++) {
            const values = csvLines[i].split(',');
            if (values.length >= headers.length) {
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index];
                });
                csvData.push(row);
            }
        }
        
        console.log(`Parsed ${csvData.length} rows from CSV`);

        // Step 2: Create mapping from integer ID to string organization ID
        const organizationMapping = {
            1: 'org-organisations-all-uuid',        // Organisations - Global
            2: 'org-organisations-epcm-uuid',       // Organisations - EPCM  
            3: 'org-organisations-judicial-uuid',   // Organisations - Judicial
            4: 'org-organisations-contractor-uuid', // Organisations - Contractors
            5: 'org-5-uuid'                         // GPC
        };

        console.log('Organization mapping:');
        Object.entries(organizationMapping).forEach(([intId, stringId]) => {
            console.log(`  ${intId} -> ${stringId}`);
        });

        // Step 3: Update pages with organization_id from CSV using the string mapping
        console.log('\nUpdating pages with organization_id from CSV...');
        let updateCount = 0;
        let errorCount = 0;

        for (const csvRow of csvData) {
            if (csvRow.page_id && csvRow.organization_id) {
                const orgId = parseInt(csvRow.organization_id);
                const stringOrgId = organizationMapping[orgId];
                
                if (stringOrgId) {
                    try {
                        const { error: updateError } = await supabase
                            .from('pages')
                            .update({ organization_id: stringOrgId })
                            .eq('page_id', csvRow.page_id);
                        
                        if (updateError) {
                            console.error(`Error updating page ${csvRow.page_id}:`, updateError.message);
                            errorCount++;
                        } else {
                            updateCount++;
                            if (updateCount % 10 === 0) {
                                console.log(`Updated ${updateCount} pages...`);
                            }
                        }
                    } catch (err) {
                        console.error(`Exception updating page ${csvRow.page_id}:`, err.message);
                        errorCount++;
                    }
                } else {
                    console.warn(`No mapping found for organization ID ${orgId}`);
                }
            }
        }
        
        console.log(`\n✓ Updated ${updateCount} pages with organization IDs`);
        if (errorCount > 0) {
            console.log(`⚠ ${errorCount} errors occurred during update`);
        }

        // Step 4: Verify the updates
        console.log('\nVerifying updates...');
        const { data: verifyPages, error: verifyError } = await supabase
            .from('pages')
            .select('page_id, page_prefix, page_name, organization_id')
            .not('organization_id', 'is', null)
            .limit(10);

        if (verifyError) {
            console.error('Error verifying updates:', verifyError.message);
        } else {
            console.log('Sample updated pages:');
            verifyPages.forEach(page => {
                console.log(`  ${page.page_prefix}: ${page.page_name} -> ${page.organization_id}`);
            });
        }

        // Step 5: Check organization distribution
        const { data: orgCounts, error: countError } = await supabase
            .from('pages')
            .select('organization_id')
            .not('organization_id', 'is', null);

        if (!countError && orgCounts) {
            const distribution = {};
            orgCounts.forEach(page => {
                const orgId = page.organization_id;
                distribution[orgId] = (distribution[orgId] || 0) + 1;
            });

            console.log('\nOrganization distribution:');
            Object.entries(distribution).forEach(([orgId, count]) => {
                console.log(`  ${orgId}: ${count} pages`);
            });
        }

        console.log('\n✅ Organization ID column fix completed!');
        console.log('\nNext steps:');
        console.log('1. Test the accordion filtering with "Contractor" sector and "Organisations - Contractor template" organization');
        console.log('2. Verify that pages with organization_id "org-organisations-contractor-uuid" are now visible');

    } catch (error) {
        console.error('Error during fix:', error.message);
        process.exit(1);
    }
}

fixOrganizationIdColumn().catch(console.error);

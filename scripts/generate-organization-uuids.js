#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function generateOrganizationUuids() {
    console.log('Generating proper UUIDs for organizations and updating database...');
    
    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    try {
        // Step 1: Generate actual UUIDs for each organization
        const organizationUuids = {
            1: randomUUID(), // Organisations - Global
            2: randomUUID(), // Organisations - EPCM  
            3: randomUUID(), // Organisations - Judicial
            4: randomUUID(), // Organisations - Contractors
            5: randomUUID()  // GPC
        };

        console.log('Generated UUIDs:');
        Object.entries(organizationUuids).forEach(([intId, uuid]) => {
            console.log(`  ${intId} -> ${uuid}`);
        });

        // Step 2: Read CSV data to get the organization mappings
        const csvPath = '/Users/alistairtennant/Downloads/pages_rows (9).csv';
        const csvContent = await fs.readFile(csvPath, 'utf8');
        const csvLines = csvContent.split('\n').filter(line => line.trim());
        const headers = csvLines[0].split(',');
        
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

        // Step 3: Update pages with the actual UUIDs
        console.log('\nUpdating pages with actual UUIDs...');
        let updateCount = 0;
        let errorCount = 0;

        for (const csvRow of csvData) {
            if (csvRow.page_id && csvRow.organization_id) {
                const orgId = parseInt(csvRow.organization_id);
                const actualUuid = organizationUuids[orgId];
                
                if (actualUuid) {
                    try {
                        const { error: updateError } = await supabase
                            .from('pages')
                            .update({ organization_id: actualUuid })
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
                    console.warn(`No UUID found for organization ID ${orgId}`);
                }
            }
        }
        
        console.log(`\n✓ Updated ${updateCount} pages with actual UUIDs`);
        if (errorCount > 0) {
            console.log(`⚠ ${errorCount} errors occurred during update`);
        }

        // Step 4: Update the organization configuration file
        console.log('\nUpdating organization configuration...');
        
        const orgConfigPath = path.resolve(__dirname, '../client/src/common/js/config/00200-organization-config.js');
        let orgConfigContent = await fs.readFile(orgConfigPath, 'utf8');
        
        // Replace the organization IDs in the configuration
        const replacements = [
            { old: "'org-organizations-all-uuid'", new: `'${organizationUuids[1]}'` },
            { old: "'org-organizations-epcm-uuid'", new: `'${organizationUuids[2]}'` },
            { old: "'org-organizations-contractor-uuid'", new: `'${organizationUuids[4]}'` },
            { old: "'org-organizations-judicial-uuid'", new: `'${organizationUuids[3]}'` }
        ];
        
        replacements.forEach(({ old, new: newValue }) => {
            orgConfigContent = orgConfigContent.replace(new RegExp(old, 'g'), newValue);
        });
        
        await fs.writeFile(orgConfigPath, orgConfigContent);
        console.log('✓ Updated organization configuration file');

        // Step 5: Update the UI display settings file
        console.log('\nUpdating UI display settings...');
        
        const uiSettingsPath = path.resolve(__dirname, '../client/src/common/js/ui/00200-ui-display-settings-fixed.js');
        let uiSettingsContent = await fs.readFile(uiSettingsPath, 'utf8');
        
        // Replace the organization mapping in the UI settings
        const orgMappingReplacement = `const orgIdToNameMapping = {
        '${organizationUuids[1]}': 'Organisations - All templates',
        '${organizationUuids[2]}': 'Organisations - EPCM template', 
        '${organizationUuids[4]}': 'Organisations - Contractor template',
        '${organizationUuids[3]}': 'Organisations - Judicial template',
        'org-28-uuid': 'Organisations - All templates' // From companies table ID 28
      };`;
        
        // Find and replace the orgIdToNameMapping
        uiSettingsContent = uiSettingsContent.replace(
            /const orgIdToNameMapping = \{[^}]+\};/s,
            orgMappingReplacement
        );
        
        await fs.writeFile(uiSettingsPath, uiSettingsContent);
        console.log('✓ Updated UI display settings file');

        // Step 6: Verify the updates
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

        // Step 7: Check organization distribution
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
                // Find which organization this UUID represents
                const orgIndex = Object.entries(organizationUuids).find(([_, uuid]) => uuid === orgId)?.[0];
                const orgNames = {
                    1: 'Global',
                    2: 'EPCM',
                    3: 'Judicial', 
                    4: 'Contractor',
                    5: 'GPC'
                };
                const orgName = orgNames[orgIndex] || 'Unknown';
                console.log(`  ${orgId} (${orgName}): ${count} pages`);
            });
        }

        console.log('\n✅ Organization UUID generation and update completed!');
        console.log('\nGenerated UUIDs:');
        Object.entries(organizationUuids).forEach(([intId, uuid]) => {
            const orgNames = {
                1: 'Organisations - Global',
                2: 'Organisations - EPCM',
                3: 'Organisations - Judicial', 
                4: 'Organisations - Contractors',
                5: 'GPC'
            };
            console.log(`  ${orgNames[intId]}: ${uuid}`);
        });

        console.log('\nNext steps:');
        console.log('1. Test the accordion filtering with "Contractor" sector and "Organisations - Contractor template" organization');
        console.log('2. Verify that pages are now visible in the accordion menu');
        console.log('3. Check that the filtering logic works correctly with the new UUIDs');

    } catch (error) {
        console.error('Error during UUID generation:', error.message);
        process.exit(1);
    }
}

generateOrganizationUuids().catch(console.error);

// Script to analyze sector/organization combinations in the database
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function analyzeSectorOrganizationCombinations() {
    try {
        console.log('🔍 Analyzing sector/organization combinations in the database...\n');

        // Get all pages with their sector and organization data
        const { data: pages, error } = await supabase
            .from('pages')
            .select('*')
            .order('page_prefix');

        if (error) {
            console.error('Error fetching pages:', error);
            return;
        }

        console.log(`📊 Total pages in database: ${pages.length}\n`);

        // Group by sector_id and organization_id
        const combinations = {};
        const sectorCounts = {};
        const organizationCounts = {};

        pages.forEach(page => {
            const sectorId = page.sector_id;
            const organizationId = page.organization_id;
            const key = `${sectorId}|${organizationId}`;

            if (!combinations[key]) {
                combinations[key] = {
                    sector_id: sectorId,
                    organization_id: organizationId,
                    pages: []
                };
            }
            combinations[key].pages.push(page);

            // Count by sector
            sectorCounts[sectorId] = (sectorCounts[sectorId] || 0) + 1;

            // Count by organization
            organizationCounts[organizationId] = (organizationCounts[organizationId] || 0) + 1;
        });

        console.log('📈 Pages by Sector ID:');
        Object.entries(sectorCounts).forEach(([sectorId, count]) => {
            console.log(`  ${sectorId}: ${count} pages`);
        });

        console.log('\n📈 Pages by Organization ID:');
        Object.entries(organizationCounts).forEach(([orgId, count]) => {
            console.log(`  ${orgId}: ${count} pages`);
        });

        console.log('\n🔗 Sector/Organization Combinations:');
        Object.entries(combinations).forEach(([key, data]) => {
            console.log(`  ${data.sector_id} + ${data.organization_id}: ${data.pages.length} pages`);
        });

        // Check for missing combinations
        console.log('\n🎯 Expected Sector/Organization Combinations:');
        const expectedCombinations = [
            { sector: '02477804-5d5b-416f-9068-33db504807b9', org: '08e53dd8-2a7f-470d-8d5f-9c97d24a53af', name: 'Global + All templates' },
            { sector: 'd823e44c-844b-4a2e-9b10-9356d497dc2b', org: '3cb504bb-0699-44a7-b0f3-6771e7efab3a', name: 'EPCM + EPCM template' },
            { sector: '8965e2e0-47b3-47c4-b6a4-1157508430e1', org: 'e46984e6-efd6-4478-865e-18c9c0c3233c', name: 'Contractor + Contractor template' },
            { sector: '02477804-5d5b-416f-9068-33db504807b8', org: 'fd356354-a385-4e9d-9923-d002069af8d0', name: 'Judicial + Judicial template' }
        ];

        expectedCombinations.forEach(expected => {
            const key = `${expected.sector}|${expected.org}`;
            const exists = combinations[key];
            if (exists) {
                console.log(`  ✅ ${expected.name}: ${exists.pages.length} pages`);
            } else {
                console.log(`  ❌ ${expected.name}: NO PAGES FOUND`);
            }
        });

        // Show sample pages for each combination
        console.log('\n📄 Sample pages for each combination:');
        Object.entries(combinations).forEach(([key, data]) => {
            console.log(`\n  Combination: ${data.sector_id} + ${data.organization_id}`);
            data.pages.slice(0, 3).forEach(page => {
                console.log(`    - ${page.page_prefix}: ${page.page_title}`);
            });
            if (data.pages.length > 3) {
                console.log(`    ... and ${data.pages.length - 3} more pages`);
            }
        });

    } catch (error) {
        console.error('Error analyzing combinations:', error);
    }
}

analyzeSectorOrganizationCombinations();

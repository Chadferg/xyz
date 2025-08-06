/**
 * Test script to debug the pages API and understand why disciplines are missing
 */

const fetch = require('node-fetch');

async function testPagesAPI() {
    console.log('=== Testing Pages API Debug ===\n');
    
    try {
        // Test the hierarchy endpoint
        console.log('1. Testing /api/pages/hierarchy endpoint...');
        const hierarchyResponse = await fetch('http://localhost:3003/api/pages/hierarchy');
        
        if (hierarchyResponse.ok) {
            const hierarchyData = await hierarchyResponse.json();
            console.log('✅ Hierarchy endpoint successful');
            console.log(`📊 Total pages returned: ${hierarchyData.pages?.length || 0}`);
            
            if (hierarchyData.pages && hierarchyData.pages.length > 0) {
                console.log('\n📋 Sample pages:');
                hierarchyData.pages.slice(0, 5).forEach(page => {
                    console.log(`  - ${page.page_prefix}: ${page.page_name} (Sector: ${page.sector_id}, Org: ${page.organization_id})`);
                });
                
                // Check specifically for 00435
                const page435 = hierarchyData.pages.find(p => p.page_prefix === '00435');
                if (page435) {
                    console.log('\n✅ Found 00435 in API response:');
                    console.log(`  - Name: ${page435.page_name}`);
                    console.log(`  - Sector ID: ${page435.sector_id}`);
                    console.log(`  - Organization ID: ${page435.organization_id}`);
                    console.log(`  - Parent ID: ${page435.parent_page_id || 'None'}`);
                } else {
                    console.log('\n❌ 00435 NOT found in API response');
                }
                
                // Check for pages with parent relationships (sub-menus)
                const childPages = hierarchyData.pages.filter(p => p.parent_page_id);
                console.log(`\n🔗 Pages with parent relationships (sub-menus): ${childPages.length}`);
                if (childPages.length > 0) {
                    console.log('📋 Sample sub-pages:');
                    childPages.slice(0, 3).forEach(page => {
                        console.log(`  - ${page.page_prefix}: ${page.page_name} (Parent: ${page.parent_page_id})`);
                    });
                }
                
                // Group by sector
                const bySector = {};
                hierarchyData.pages.forEach(page => {
                    const sectorId = page.sector_id || 'unknown';
                    if (!bySector[sectorId]) bySector[sectorId] = [];
                    bySector[sectorId].push(page);
                });
                
                console.log('\n🏢 Pages by Sector:');
                Object.entries(bySector).forEach(([sectorId, pages]) => {
                    console.log(`  - Sector ${sectorId}: ${pages.length} pages`);
                });
                
            } else {
                console.log('⚠️ No pages returned from hierarchy endpoint');
            }
        } else {
            console.log(`❌ Hierarchy endpoint failed: ${hierarchyResponse.status} ${hierarchyResponse.statusText}`);
        }
        
        console.log('\n2. Testing fallback /api/pages endpoint...');
        const pagesResponse = await fetch('http://localhost:3003/api/pages');
        
        if (pagesResponse.ok) {
            const pagesData = await pagesResponse.json();
            console.log('✅ Pages endpoint successful');
            console.log(`📊 Total pages returned: ${pagesData.pages?.length || 0}`);
            
            if (pagesData.pages && pagesData.pages.length > 0) {
                // Check specifically for 00435
                const page435 = pagesData.pages.find(p => p.page_prefix === '00435');
                if (page435) {
                    console.log('\n✅ Found 00435 in fallback API response:');
                    console.log(`  - Name: ${page435.page_name}`);
                    console.log(`  - Sector ID: ${page435.sector_id}`);
                    console.log(`  - Organization ID: ${page435.organization_id}`);
                } else {
                    console.log('\n❌ 00435 NOT found in fallback API response');
                }
            }
        } else {
            console.log(`❌ Pages endpoint failed: ${pagesResponse.status} ${pagesResponse.statusText}`);
        }
        
    } catch (error) {
        console.error('❌ Error testing API:', error.message);
        console.log('\n💡 Make sure the server is running on localhost:3003');
        console.log('   Run: npm run dev or node server.js');
    }
}

// Run the test
testPagesAPI();

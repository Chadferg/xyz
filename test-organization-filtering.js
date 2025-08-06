// Test script to debug organization filtering for EPCM pages

async function testOrganizationFiltering() {
    console.log('=== TESTING ORGANIZATION FILTERING ===');
    
    try {
        // Test API call to get pages
        const response = await fetch('http://localhost:3060/api/pages/hierarchy');
        const responseData = await response.json();
        
        console.log('Raw API response:', JSON.stringify(responseData, null, 2));
        
        // Extract the actual data array
        const data = responseData.pages || responseData.data || responseData || [];
        
        console.log('Total pages fetched:', data.length);
        if (data.length > 0) {
            console.log('Sample page structure:', JSON.stringify(data[0], null, 2));
        }
        
        // Check for EPCM organization pages (using sector_name and organization_id)
        const epcmPages = data.filter(page => 
            page.sector_name === 'Engineering Procurement Construction Management' ||
            page.organization_id === '3cb504bb-0699-44a7-b0f3-6771e7efab3a'
        );
        
        console.log('EPCM pages found:', epcmPages.length);
        console.log('EPCM page examples:', epcmPages.slice(0, 3).map(page => ({
            page_id: page.page_id,
            page_name: page.page_name,
            page_prefix: page.page_prefix,
            sector_name: page.sector_name,
            organization_id: page.organization_id
        })));
        
        // Check organization distribution by sector_name
        const orgDistribution = {};
        data.forEach(page => {
            const sectorName = page.sector_name || 'Unknown';
            orgDistribution[sectorName] = (orgDistribution[sectorName] || 0) + 1;
        });
        
        console.log('Sector distribution:', orgDistribution);
        
        // Check for pages that should create accordion sections
        const sectionPages = data.filter(page => {
            const prefix = page.page_prefix || '';
            return prefix.match(/^00[0-9]{3}/) && // 5-digit prefix starting with 00
                   (page.sector_name === 'Engineering Procurement Construction Management' || 
                    page.sector_name === 'Shared'); // Include EPCM or shared pages
        });
        
        console.log('Pages that should create sections:', sectionPages.length);
        console.log('Section page examples:', sectionPages.slice(0, 5).map(page => ({
            page_name: page.page_name,
            page_prefix: page.page_prefix,
            sector_name: page.sector_name
        })));
        
    } catch (error) {
        console.error('Error testing organization filtering:', error);
    }
}

// Run the test
testOrganizationFiltering();

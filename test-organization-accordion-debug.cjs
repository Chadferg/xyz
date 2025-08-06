// Test script to debug organization display and accordion update issues
// Run this with: node test-organization-accordion-debug.cjs

const fetch = require('node-fetch');

async function testOrganizationAPI() {
    console.log('=== TESTING ORGANIZATION API ===');
    console.log('Timestamp:', new Date().toISOString());
    
    try {
        // Test the organizations endpoint
        const response = await fetch('http://localhost:3000/api/organisations', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        console.log('Organizations API status:', response.status);
        console.log('Organizations API statusText:', response.statusText);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Organizations API Error Response:', errorText);
            return;
        }
        
        const responseText = await response.text();
        console.log('Raw organizations response length:', responseText.length);
        
        let data;
        try {
            data = JSON.parse(responseText);
        } catch (parseError) {
            console.error('JSON Parse Error:', parseError.message);
            console.error('Response text:', responseText);
            return;
        }
        
        console.log('Organizations data structure:');
        console.log('- Type:', typeof data);
        console.log('- Keys:', Object.keys(data || {}));
        
        if (data.data) {
            console.log('- Organizations array length:', data.data.length);
            console.log('- Organizations is array:', Array.isArray(data.data));
            
            if (data.data.length > 0) {
                console.log('- First 3 organizations:', data.data.slice(0, 3));
                
                // Check organization structure
                const firstOrg = data.data[0];
                console.log('- First organization structure:', {
                    id: firstOrg.id,
                    name: firstOrg.name,
                    is_active: firstOrg.is_active,
                    sector_id: firstOrg.sector_id,
                    is_template: firstOrg.is_template
                });
                
                // Test organization name variations
                console.log('- Organization names:', data.data.map(org => org.name));
                
            } else {
                console.log('- No organizations in response');
            }
        } else {
            console.log('- No data property in response');
        }
        
    } catch (error) {
        console.error('Organizations API Test Error:', {
            message: error.message,
            stack: error.stack
        });
    }
}

async function testActiveOrganizationAPI() {
    console.log('\n=== TESTING ACTIVE ORGANIZATION API ===');
    
    try {
        const response = await fetch('http://localhost:3000/api/organisations/active', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        console.log('Active Organization API status:', response.status);
        
        if (response.ok) {
            const activeOrgData = await response.json();
            console.log('Active organization data:', activeOrgData);
        } else {
            const errorText = await response.text();
            console.log('Active Organization API error:', errorText);
        }
        
    } catch (error) {
        console.error('Active organization test error:', error.message);
    }
}

async function simulateOrganizationChange() {
    console.log('\n=== SIMULATING ORGANIZATION CHANGE FLOW ===');
    
    try {
        // First get all organizations
        const orgsResponse = await fetch('http://localhost:3000/api/organisations');
        const orgsData = await orgsResponse.json();
        
        if (!orgsData.data || orgsData.data.length === 0) {
            console.log('No organizations available for testing');
            return;
        }
        
        const organizations = orgsData.data;
        console.log('Available organizations for testing:', organizations.map(org => org.name));
        
        // Test organization config mapping
        console.log('\n--- Testing Organization Config Mapping ---');
        organizations.forEach((org, index) => {
            const mappedOrg = {
                organization_id: org.id.toString(),
                organization_name: org.name,
                is_active: org.is_active !== false,
                sector_id: org.sector_id,
                is_template: org.is_template || false,
                created_at: org.created_at,
                updated_at: org.updated_at
            };
            console.log(`Organization ${index + 1} mapped:`, mappedOrg);
        });
        
        // Test filtering logic for accordion
        console.log('\n--- Testing Accordion Filtering Logic ---');
        
        // Simulate getting pages for different organizations
        const pagesResponse = await fetch('http://localhost:3000/api/pages/hierarchy');
        const pagesData = await pagesResponse.json();
        
        if (pagesData.pages && pagesData.pages.length > 0) {
            console.log('Total pages available:', pagesData.pages.length);
            
            // Test filtering for each organization
            organizations.slice(0, 3).forEach(org => {
                const orgId = org.id.toString();
                console.log(`\n--- Filtering for organization: ${org.name} (ID: ${orgId}) ---`);
                
                const filteredPages = pagesData.pages.filter(page => {
                    // Include pages from the test organization
                    if (page.organization_id === orgId) {
                        return true;
                    }
                    
                    // Include pages from shared organizations
                    const sharedOrgIds = [
                        '02477804-5d5b-416f-9068-33db504807b9',
                        '08e53dd8-2a7f-470d-8d5f-9c97d24a53af'
                    ];
                    if (sharedOrgIds.includes(page.organization_id)) {
                        return true;
                    }
                    
                    // Include pages with null organization_id (global pages)
                    if (!page.organization_id || page.organization_id === null) {
                        return true;
                    }
                    
                    return false;
                });
                
                console.log(`Pages for ${org.name}: ${filteredPages.length}`);
                if (filteredPages.length > 0 && filteredPages.length <= 5) {
                    console.log('Sample pages:', filteredPages.map(p => `${p.page_prefix}-${p.page_name}`));
                }
            });
        }
        
    } catch (error) {
        console.error('Organization change simulation error:', error.message);
    }
}

async function testEventDispatch() {
    console.log('\n=== TESTING EVENT DISPATCH SIMULATION ===');
    
    // This simulates what should happen in the browser
    console.log('In browser, the following events should be dispatched:');
    console.log('1. organizationConfig.setActiveOrganization() should dispatch "organizationChanged" event');
    console.log('2. Accordion component should listen for this event');
    console.log('3. Settings manager should re-fetch pages and re-apply settings');
    
    // Test the organization config event dispatch logic
    console.log('\nEvent dispatch should include:');
    console.log('- Event type: "organizationChanged"');
    console.log('- Event detail: { activeOrganizations: [selectedOrganization] }');
    console.log('- Target: window object');
    
    console.log('\nAccordion component should:');
    console.log('1. Listen for "organizationChanged" event');
    console.log('2. Update activeOrganization state');
    console.log('3. Trigger re-render with new organization context');
    console.log('4. Call settingsManager.fetchPagesFromDatabase()');
    console.log('5. Call settingsManager.initialize()');
    console.log('6. Call settingsManager.applySettings(true)');
}

async function main() {
    console.log('Starting organization and accordion debug test...');
    console.log('Make sure your server is running on http://localhost:3000\n');
    
    await testOrganizationAPI();
    await testActiveOrganizationAPI();
    await simulateOrganizationChange();
    await testEventDispatch();
    
    console.log('\n=== TEST COMPLETE ===');
    console.log('Check the browser console for:');
    console.log('1. Organization config initialization logs');
    console.log('2. Event dispatch logs when changing organization');
    console.log('3. Accordion component event listener logs');
    console.log('4. Settings manager re-initialization logs');
}

main().catch(console.error);

// Test script to debug the disciplines dropdown issue
// Run this with: node test-disciplines-dropdown-debug.js

const fetch = require('node-fetch');

async function testPagesHierarchyAPI() {
    console.log('=== TESTING PAGES HIERARCHY API ===');
    console.log('Timestamp:', new Date().toISOString());
    
    try {
        // Test the API endpoint directly
        const response = await fetch('http://localhost:3000/api/pages/hierarchy', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        console.log('Response status:', response.status);
        console.log('Response statusText:', response.statusText);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error Response:', errorText);
            return;
        }
        
        const responseText = await response.text();
        console.log('Raw response text length:', responseText.length);
        console.log('Raw response text (first 500 chars):', responseText.substring(0, 500));
        
        let data;
        try {
            data = JSON.parse(responseText);
        } catch (parseError) {
            console.error('JSON Parse Error:', parseError.message);
            console.error('Response text:', responseText);
            return;
        }
        
        console.log('Parsed data structure:');
        console.log('- Type:', typeof data);
        console.log('- Keys:', Object.keys(data || {}));
        
        if (data.pages) {
            console.log('- Pages array length:', data.pages.length);
            console.log('- Pages is array:', Array.isArray(data.pages));
            
            if (data.pages.length > 0) {
                console.log('- First 3 pages:', data.pages.slice(0, 3));
                
                // Analyze organization IDs
                const orgIds = [...new Set(data.pages.map(p => p.organization_id).filter(Boolean))];
                console.log('- Unique organization IDs:', orgIds);
                
                // Analyze page prefixes
                const prefixes = [...new Set(data.pages.map(p => p.page_prefix).filter(Boolean))];
                console.log('- Unique page prefixes (first 10):', prefixes.slice(0, 10).sort());
                
                // Count pages by organization
                const orgCounts = {};
                data.pages.forEach(page => {
                    const orgId = page.organization_id || 'null';
                    orgCounts[orgId] = (orgCounts[orgId] || 0) + 1;
                });
                console.log('- Pages by organization:', orgCounts);
                
                // Test filtering logic (simulate what the client does)
                console.log('\n=== SIMULATING CLIENT FILTERING ===');
                
                // Test with different organization IDs
                const testOrgIds = [
                    null, // Test with null (should include global pages)
                    '02477804-5d5b-416f-9068-33db504807b9', // Shared org ID 1
                    '08e53dd8-2a7f-470d-8d5f-9c97d24a53af', // Shared org ID 2
                    ...orgIds.slice(0, 3) // Test with first 3 actual org IDs
                ];
                
                testOrgIds.forEach(testOrgId => {
                    const filtered = data.pages.filter(page => {
                        // Include pages from the test organization
                        if (page.organization_id === testOrgId) {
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
                    
                    console.log(`- Filtering with org ID "${testOrgId}": ${filtered.length} pages`);
                    if (filtered.length > 0 && filtered.length <= 5) {
                        console.log('  Sample filtered pages:', filtered.map(p => `${p.page_prefix}-${p.page_name}`));
                    }
                });
                
            } else {
                console.log('- No pages in response');
            }
        } else {
            console.log('- No pages property in response');
        }
        
    } catch (error) {
        console.error('Test Error:', {
            message: error.message,
            stack: error.stack
        });
    }
}

async function testDocumentNumberingService() {
    console.log('\n=== TESTING DOCUMENT NUMBERING SERVICE CONTEXT ===');
    
    try {
        // Test the context endpoint that the document numbering service uses
        const response = await fetch('http://localhost:3000/api/document-numbering/config', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        console.log('Config API status:', response.status);
        
        if (response.ok) {
            const config = await response.json();
            console.log('Current context:', config);
        } else {
            const errorText = await response.text();
            console.log('Config API error:', errorText);
        }
        
    } catch (error) {
        console.error('Context test error:', error.message);
    }
}

async function main() {
    console.log('Starting disciplines dropdown debug test...');
    console.log('Make sure your server is running on http://localhost:3000\n');
    
    await testPagesHierarchyAPI();
    await testDocumentNumberingService();
    
    console.log('\n=== TEST COMPLETE ===');
    console.log('Check the server logs for detailed server-side logging.');
    console.log('Then check the browser console when loading the document numbering page for client-side logging.');
}

main().catch(console.error);

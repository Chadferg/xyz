/**
 * Test script to verify document types API endpoint
 */

const fetch = require('node-fetch');

async function testDocumentTypesAPI() {
    const baseUrl = 'http://192.168.0.112:3001';
    const apiUrl = `${baseUrl}/api/document-numbering/types`;
    
    // Test parameters
    const params = new URLSearchParams({
        discipline_code: '00435',
        organization_id: 'org-organizations-epcm-uuid',
        company_id: '1'
    });
    
    const fullUrl = `${apiUrl}?${params}`;
    
    console.log('Testing document types API...');
    console.log('URL:', fullUrl);
    console.log('Parameters:', {
        discipline_code: '00435',
        organization_id: 'org-organizations-epcm-uuid',
        company_id: '1'
    });
    
    try {
        const response = await fetch(fullUrl);
        const result = await response.json();
        
        console.log('\n--- API Response ---');
        console.log('Status:', response.status);
        console.log('Response:', JSON.stringify(result, null, 2));
        
        if (response.ok) {
            console.log('\n--- Analysis ---');
            console.log('Success:', result.success);
            console.log('Data count:', result.data ? result.data.length : 0);
            
            if (result.data && result.data.length > 0) {
                console.log('Sample document type:', result.data[0]);
            } else {
                console.log('No document types found for the given parameters');
            }
        } else {
            console.log('\n--- Error ---');
            console.log('API returned error:', result.error);
        }
        
    } catch (error) {
        console.error('\n--- Network Error ---');
        console.error('Failed to fetch from API:', error.message);
    }
}

// Also test if the server is running
async function testServerHealth() {
    const baseUrl = 'http://192.168.0.112:3001';
    
    console.log('\n=== Testing Server Health ===');
    
    try {
        const response = await fetch(baseUrl);
        console.log('Server status:', response.status);
        console.log('Server is running');
    } catch (error) {
        console.error('Server is not accessible:', error.message);
    }
}

async function runTests() {
    await testServerHealth();
    await testDocumentTypesAPI();
}

runTests();

#!/usr/bin/env node

import fetch from 'node-fetch';

async function testOrganizationCreation() {
    console.log('Testing organization creation functionality...');
    
    const serverUrl = 'http://localhost:3060';
    
    // Test data for creating pages with a new organization
    const testData = {
        selectedSectorId: '02477804-5d5b-416f-9068-33db504807b9', // Global sector (0-199)
        pageDescriptions: ['Test Page One', 'Test Page Two'],
        organization: {
            organization_name: 'Test Organization ' + Date.now() // Unique name
        }
    };
    
    try {
        console.log('Sending request to create pages with new organization...');
        console.log('Request data:', JSON.stringify(testData, null, 2));
        
        const response = await fetch(`${serverUrl}/api/generate-sector-code`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(testData)
        });
        
        const responseText = await response.text();
        console.log('Response status:', response.status);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));
        console.log('Response body:', responseText);
        
        if (response.ok) {
            const result = JSON.parse(responseText);
            console.log('\n✅ SUCCESS: Organization creation test passed!');
            console.log('Created pages:', result.pages?.length || 0);
            console.log('Organization ID assigned:', result.pages?.[0]?.organizationId);
        } else {
            console.log('\n❌ FAILED: Organization creation test failed');
            console.log('Error response:', responseText);
        }
        
    } catch (error) {
        console.error('\n❌ ERROR: Failed to test organization creation:', error.message);
        console.error('Stack trace:', error.stack);
    }
}

// Run the test
testOrganizationCreation().catch(console.error);

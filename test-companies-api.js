#!/usr/bin/env node

import fetch from 'node-fetch';

async function testCompaniesAPI() {
    console.log('Testing companies API endpoint...');
    
    try {
        // Test the companies endpoint
        const response = await fetch('http://localhost:3060/api/companies');
        
        if (!response.ok) {
            console.error(`HTTP Error: ${response.status} ${response.statusText}`);
            return;
        }
        
        const data = await response.json();
        console.log('Companies API Response:', JSON.stringify(data, null, 2));
        
        if (data.data && Array.isArray(data.data)) {
            console.log(`✅ Found ${data.data.length} companies`);
            data.data.forEach((company, index) => {
                console.log(`  ${index + 1}. ${company.name} (ID: ${company.id}, Active: ${company.active})`);
            });
        } else {
            console.log('❌ Unexpected response format');
        }
        
    } catch (error) {
        console.error('Error testing companies API:', error.message);
    }
}

testCompaniesAPI();

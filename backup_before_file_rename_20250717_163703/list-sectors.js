#!/usr/bin/env node

import fetch from 'node-fetch';

async function listSectors() {
    console.log('Fetching available sectors...');
    
    const serverUrl = 'http://localhost:3060';
    
    try {
        const response = await fetch(`${serverUrl}/api/sectors`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const responseText = await response.text();
        console.log('Response status:', response.status);
        
        if (response.ok) {
            const result = JSON.parse(responseText);
            console.log('\n✅ Available sectors:');
            if (result.sectors && result.sectors.length > 0) {
                result.sectors.forEach((sector, index) => {
                    console.log(`${index + 1}. ID: ${sector.sector_id}`);
                    console.log(`   Name: ${sector.sector_name}`);
                    console.log(`   Range: ${sector.page_number_prefix_start} - ${sector.page_number_prefix_end}`);
                    console.log(`   Active: ${sector.is_active}`);
                    console.log('');
                });
            } else {
                console.log('No sectors found in database.');
            }
        } else {
            console.log('\n❌ FAILED: Could not fetch sectors');
            console.log('Error response:', responseText);
        }
        
    } catch (error) {
        console.error('\n❌ ERROR: Failed to fetch sectors:', error.message);
    }
}

// Run the script
listSectors().catch(console.error);

import fetch from 'node-fetch';
import dotenv from 'dotenv';
import { writeFile } from 'fs/promises';
dotenv.config();

async function checkAPIConnection() {
    console.log('Testing basic API connectivity...');
    console.log('Using API Key:', process.env.FLOWISE_API_KEY ? '***REDACTED***' : 'MISSING');
    
    try {
        // First test basic version endpoint
        const versionUrl = 'https://flowise-l8hx.onrender.com/api/v1/version';
        console.log('Testing endpoint:', versionUrl);
        
        const versionResponse = await fetch(versionUrl, {
            headers: {
                'Authorization': 'Bearer ' + process.env.FLOWISE_API_KEY,
                'Accept': 'application/json'
            }
        });

        const versionText = await versionResponse.text();
        console.log('Version Response:', versionText.substring(0, 100));
        
        if (!versionResponse.ok) {
            throw new Error(`Version check failed: HTTP ${versionResponse.status}`);
        }

        // If version check passes, then test loader endpoint
        console.log('\nProceeding to loader config check...');
        const loaderUrl = 'https://flowise-l8hx.onrender.com/api/v1/document-store/loaders/977a0660-2843-4ea0-bcd0-37e3194ceb1f/33f38f63-4094-46b3-a0d5-8cff549ab3a8';
        console.log('Loader URL:', loaderUrl);
        
        const response = await fetch(loaderUrl, {
            headers: {
                'Authorization': 'Bearer ' + process.env.FLOWISE_API_KEY,
                'Accept': 'application/json'
            }
        });

        console.log('Response Status:', response.status);
        const responseText = await response.text();
        
        // Save full response to file for analysis
        await writeFile('flowise_response.html', responseText);
        console.log('Full response saved to flowise_response.html');
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: Response saved to file`);
        }

        let data;
        try {
            data = JSON.parse(responseText);
        } catch (e) {
            console.error('Failed to parse JSON. Full HTML response saved to file');
            throw e;
        }
        console.log('Loader Configuration:', JSON.stringify(data, null, 2));
        return data;
    } catch (error) {
        console.error('Full error details:', error);
        throw error;
    }
}

checkAPIConnection()
    .then(() => console.log('Check completed'))
    .catch(err => console.error('Check failed:', err.message));

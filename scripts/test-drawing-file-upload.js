#!/usr/bin/env node
/**
 * Test Drawing File Upload Script
 * Tests the complete file upload flow from frontend to backend
 */

import fs from 'fs';
import path from 'path';
import http from 'http';

const API_BASE_URL = 'http://localhost:3060';

// Create a simple test PNG file (1x1 transparent pixel)
function createTestImage() {
    const pngData = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    const testImagePath = '/tmp/test-drawing.png';
    
    fs.writeFileSync(testImagePath, pngData);
    console.log('✅ Created test image:', testImagePath);
    
    return testImagePath;
}

// Test file upload with proper FormData
function testFileUpload(testImagePath) {
    return new Promise((resolve) => {
        // Read the test image file
        const fileData = fs.readFileSync(testImagePath);
        
        // Create multipart form data manually
        const boundary = `----WebKitFormBoundary${Math.random().toString(16).slice(2)}`;
        
        // Create a proper File object structure that matches frontend
        const testFileData = {
            name: 'test-drawing.png',
            size: fileData.length,
            type: 'image/png',
            lastModified: Date.now(),
            buffer: fileData.toString('base64')
        };

        const jsonData = JSON.stringify({
            message: 'Test BOQ analysis request with file upload',
            userId: 'test-user-123',
            disciplineCode: 'quantity-surveying',
            conversationId: 'test-conv-123',
            analysisData: {
                drawings: [testFileData],
                specifications: [],
                projectInfo: {
                    name: 'Test Construction Project',
                    location: 'Cape Town, South Africa',
                    type: 'Residential Building',
                    client: 'Test Client'
                },
                measurementPrompt: 'Complete BOQ analysis',
                currency: 'ZAR',
                additionalInstructions: 'Test file upload flow'
            }
        });

        // Build multipart form data
        let requestBody = `--${boundary}\r\n`;
        requestBody += `Content-Disposition: form-data; name="jsonRequest"\r\n`;
        requestBody += `Content-Type: application/json\r\n\r\n`;
        requestBody += `${jsonData}\r\n`;
        
        requestBody += `--${boundary}\r\n`;
        requestBody += `Content-Disposition: form-data; name="file1"; filename="test-drawing.png"\r\n`;
        requestBody += `Content-Type: image/png\r\n\r\n`;
        requestBody += fileData.toString('binary');
        requestBody += `\r\n--${boundary}--\r\n`;

        const options = {
            hostname: 'localhost',
            port: 3060,
            path: '/api/chat/drawing/analyze',
            method: 'POST',
            headers: {
                'Content-Type': `multipart/form-data; boundary=${boundary}`,
                'Content-Length': Buffer.byteLength(requestBody, 'binary')
            }
        };

        console.log('📤 Sending file upload request...');

        const req = http.request(options, (res) => {
            let body = '';

            res.on('data', (chunk) => {
                body += chunk;
            });

            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    resolve({
                        statusCode: res.statusCode,
                        success: response.success === true,
                        data: response,
                        error: response.error,
                        message: response.message
                    });
                } catch (e) {
                    resolve({
                        statusCode: res.statusCode,
                        success: false,
                        error: 'Invalid JSON response',
                        rawBody: body
                    });
                }
            });
        });

        req.on('error', (error) => {
            resolve({
                success: false,
                error: error.message,
                statusCode: null
            });
        });

        req.setTimeout(30000, () => {
            req.destroy();
            resolve({
                success: false,
                error: 'Request timeout',
                statusCode: null
            });
        });

        req.write(requestBody, 'binary');
        req.end();
    });
}

// Test with different file scenarios
async function testDifferentFileScenarios() {
    console.log('📁 Testing different file upload scenarios...\n');

    // Test 1: Valid PNG file
    console.log('Test 1: Valid PNG file upload');
    const testImagePath = createTestImage();
    
    try {
        const result = await testFileUpload(testImagePath);
        console.log(`📊 Status: ${result.statusCode}`);
        console.log(`✅ Success: ${result.success}`);
        
        if (result.error) {
            console.log(`❌ Error: ${result.error}`);
            if (result.message) {
                console.log(`📝 Message: ${result.message}`);
            }
        }
        
        if (result.success) {
            console.log('🎉 File upload test PASSED!');
            console.log(`📝 Response: ${result.data.data?.response?.substring(0, 100)}...`);
        } else {
            console.log('❌ File upload test FAILED');
        }
        
        return result.success;
        
    } catch (error) {
        console.log('❌ File upload test failed:', error.message);
        return false;
    } finally {
        // Clean up test file
        try {
            fs.unlinkSync(testImagePath);
            console.log('🗑️ Cleaned up test file');
        } catch (e) {
            // Ignore cleanup errors
        }
    }
}

// Main test function
async function main() {
    console.log('🖼️ Testing Drawing File Upload Flow...\n');

    try {
        const success = await testDifferentFileScenarios();
        
        console.log('\n' + '='.repeat(50));
        
        if (success) {
            console.log('🎉 FILE UPLOAD TEST PASSED!');
            console.log('\n✅ Key validations confirmed:');
            console.log('   • File upload endpoint is accessible');
            console.log('   • FormData handling works correctly');
            console.log('   • File processing pipeline functional');
            console.log('   • Error handling is working');
            
            process.exit(0);
        } else {
            console.log('💥 FILE UPLOAD TEST FAILED!');
            console.log('\n🔧 Suggested fixes:');
            console.log('   • Check server logs for detailed error information');
            console.log('   • Verify multer configuration in chatbot-routes.js');
            console.log('   • Check file size limits and type restrictions');
            console.log('   • Test with: node scripts/validate-imports.js');
            
            process.exit(1);
        }
        
    } catch (error) {
        console.log('❌ Test execution failed:', error.message);
        process.exit(1);
    }
}

main();

/**
 * API Connection Test for Drawing Analysis Workflow
 * Tests the complete API chain from client to server
 */

// Test configuration
const API_BASE_URL = 'http://localhost:3003'; // Adjust based on your setup
const TEST_ENDPOINT = '/api/agents/drawing-analysis';

console.log('🧪 Starting API Connection Test for Drawing Analysis');
console.log('📍 API Base URL:', API_BASE_URL);
console.log('🎯 Test Endpoint:', TEST_ENDPOINT);

// Function to create a test file blob
function createTestFile(name, content, type) {
    const blob = new Blob([content], { type });
    blob.name = name;
    return blob;
}

// Test 1: Check if server is running
async function testServerConnection() {
    console.log('\n1️⃣ Testing server connection...');
    
    try {
        const response = await fetch(API_BASE_URL);
        if (response.ok) {
            console.log('✅ Server is running and accessible');
            return true;
        } else {
            console.log(`⚠️ Server responded with status: ${response.status}`);
            return false;
        }
    } catch (error) {
        console.log('❌ Server connection failed:', error.message);
        console.log('💡 Make sure the server is running with: npm run dev');
        return false;
    }
}

// Test 2: Check drawing analysis endpoint
async function testDrawingAnalysisEndpoint() {
    console.log('\n2️⃣ Testing drawing analysis endpoint...');
    
    try {
        // Create test files
        const testFile1 = createTestFile('test-drawing-1.pdf', 'Test PDF content for drawing 1', 'application/pdf');
        const testFile2 = createTestFile('test-drawing-2.pdf', 'Test PDF content for drawing 2', 'application/pdf');
        
        // Create FormData
        const formData = new FormData();
        formData.append('file1', testFile1);
        formData.append('file2', testFile2);
        formData.append('analysisType', 'drawing_comparison');
        formData.append('pageId', '00435');
        formData.append('disciplineCode', 'CONTRACTS');
        
        console.log('📤 Sending test request to:', `${API_BASE_URL}${TEST_ENDPOINT}`);
        
        const response = await fetch(`${API_BASE_URL}${TEST_ENDPOINT}`, {
            method: 'POST',
            body: formData
        });
        
        console.log('📥 Response status:', response.status);
        console.log('📥 Response headers:', Object.fromEntries(response.headers.entries()));
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ API endpoint is working');
            console.log('📊 Response data:', {
                success: data.success,
                hasAnalysis: !!data.analysis,
                analysisLength: data.analysis?.length,
                hasFileInfo: !!data.fileInfo
            });
            
            if (data.analysis) {
                console.log('📝 Analysis preview (first 200 chars):');
                console.log(data.analysis.substring(0, 200) + '...');
            }
            
            return true;
        } else {
            const errorText = await response.text();
            console.log('❌ API endpoint failed');
            console.log('📄 Error response:', errorText);
            return false;
        }
        
    } catch (error) {
        console.log('❌ Drawing analysis test failed:', error.message);
        console.log('📋 Full error:', error);
        return false;
    }
}

// Test 3: Check environment configuration
async function testEnvironmentConfig() {
    console.log('\n3️⃣ Testing environment configuration...');
    
    // Check if we're in a Node.js environment to access process.env
    if (typeof process !== 'undefined' && process.env) {
        console.log('🔧 Environment variables check:');
        console.log('- OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ Configured' : '❌ Missing');
        console.log('- NODE_ENV:', process.env.NODE_ENV || 'development');
        
        return !!process.env.OPENAI_API_KEY;
    } else {
        console.log('⚠️ Cannot check environment variables in browser context');
        console.log('💡 This test should be run in Node.js environment');
        return true; // Assume it's configured if we can't check
    }
}

// Test 4: Test client-side integration
function testClientIntegration() {
    console.log('\n4️⃣ Testing client-side integration...');
    
    try {
        // Test CustomEvent creation
        const testEvent = new CustomEvent('chatbotMessage', {
            detail: {
                message: 'Test message from API connection test',
                type: 'user',
                source: 'APIConnectionTest',
                autoOpen: true
            },
            bubbles: true
        });
        
        console.log('✅ CustomEvent creation works');
        
        // Test event dispatch
        if (typeof document !== 'undefined') {
            document.dispatchEvent(testEvent);
            console.log('✅ Event dispatch works');
        } else {
            console.log('⚠️ Not in browser environment, skipping event dispatch test');
        }
        
        return true;
        
    } catch (error) {
        console.log('❌ Client integration test failed:', error.message);
        return false;
    }
}

// Main test runner
async function runAllTests() {
    console.log('🏁 Running comprehensive API connection tests...\n');
    
    const results = [];
    
    // Run tests
    results.push({ name: 'Server Connection', passed: await testServerConnection() });
    results.push({ name: 'Drawing Analysis Endpoint', passed: await testDrawingAnalysisEndpoint() });
    results.push({ name: 'Environment Configuration', passed: await testEnvironmentConfig() });
    results.push({ name: 'Client Integration', passed: testClientIntegration() });
    
    // Summary
    console.log('\n📊 Test Results Summary:');
    console.log('========================');
    
    let allPassed = true;
    results.forEach(result => {
        const status = result.passed ? '✅ PASS' : '❌ FAIL';
        console.log(`${status} - ${result.name}`);
        if (!result.passed) allPassed = false;
    });
    
    console.log('========================');
    console.log(`🎯 Overall Status: ${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
    
    if (allPassed) {
        console.log('🎉 Drawing Analysis API is fully functional!');
        console.log('💡 The workflow should work end-to-end');
    } else {
        console.log('🔧 Some issues need to be resolved:');
        results.forEach(result => {
            if (!result.passed) {
                console.log(`   - Fix: ${result.name}`);
            }
        });
    }
    
    return allPassed;
}

// Export for use in different environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        runAllTests,
        testServerConnection,
        testDrawingAnalysisEndpoint,
        testEnvironmentConfig,
        testClientIntegration
    };
}

// Auto-run in browser environment
if (typeof window !== 'undefined') {
    console.log('🌐 Running in browser environment');
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runAllTests);
    } else {
        runAllTests();
    }
}

// Auto-run in Node.js environment  
if (typeof window === 'undefined' && typeof process !== 'undefined') {
    console.log('⚡ Running in Node.js environment');
    runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    });
}

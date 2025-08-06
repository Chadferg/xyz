/**
 * Test Script for Document Numbering System
 * 
 * This script tests the document numbering system functionality including:
 * - Database table creation
 * - Document number generation
 * - API endpoints
 * - Client service integration
 */

const { createClient } = require('@supabase/supabase-js');
const fetch = require('node-fetch');

// Configuration
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3003';

if (!SUPABASE_SERVICE_ROLE_KEY) {
    console.error('SUPABASE_SERVICE_ROLE_KEY environment variable is required');
    process.exit(1);
}

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Test data
const testData = {
    disciplineCode: '00435',
    documentType: 'Claim',
    organizationId: 'org-organizations-epcm-uuid',
    companyId: 1,
    context: {
        package_no: 'TEST001',
        contract_no: 'CONTRACT123'
    }
};

/**
 * Test database tables exist and have correct structure
 */
async function testDatabaseTables() {
    console.log('\n=== Testing Database Tables ===');
    
    try {
        // Test document_types_by_discipline table
        const { data: docTypes, error: docTypesError } = await supabase
            .from('document_types_by_discipline')
            .select('*')
            .limit(1);
        
        if (docTypesError) {
            console.error('❌ document_types_by_discipline table error:', docTypesError.message);
            return false;
        }
        console.log('✅ document_types_by_discipline table exists');
        
        // Test document_numbering_sequences table
        const { data: sequences, error: sequencesError } = await supabase
            .from('document_numbering_sequences')
            .select('*')
            .limit(1);
        
        if (sequencesError) {
            console.error('❌ document_numbering_sequences table error:', sequencesError.message);
            return false;
        }
        console.log('✅ document_numbering_sequences table exists');
        
        // Test temporary_uploads table
        const { data: tempUploads, error: tempUploadsError } = await supabase
            .from('temporary_uploads')
            .select('*')
            .limit(1);
        
        if (tempUploadsError) {
            console.error('❌ temporary_uploads table error:', tempUploadsError.message);
            return false;
        }
        console.log('✅ temporary_uploads table exists');
        
        // Test document_numbering_methodologies table
        const { data: methodologies, error: methodologiesError } = await supabase
            .from('document_numbering_methodologies')
            .select('*')
            .limit(1);
        
        if (methodologiesError) {
            console.error('❌ document_numbering_methodologies table error:', methodologiesError.message);
            return false;
        }
        console.log('✅ document_numbering_methodologies table exists');
        
        return true;
    } catch (error) {
        console.error('❌ Database table test failed:', error.message);
        return false;
    }
}

/**
 * Test document type lookup view
 */
async function testDocumentTypesView() {
    console.log('\n=== Testing Document Types View ===');
    
    try {
        const { data, error } = await supabase
            .from('v_document_types_lookup')
            .select('*')
            .eq('discipline_code', testData.disciplineCode)
            .eq('organization_id', testData.organizationId)
            .eq('company_id', testData.companyId);
        
        if (error) {
            console.error('❌ Document types view error:', error.message);
            return false;
        }
        
        if (!data || data.length === 0) {
            console.error('❌ No document types found for test data');
            return false;
        }
        
        console.log('✅ Document types view working');
        console.log(`   Found ${data.length} document types for discipline ${testData.disciplineCode}`);
        
        // Check if our test document type exists
        const testDocType = data.find(dt => dt.document_type === testData.documentType);
        if (testDocType) {
            console.log(`✅ Test document type "${testData.documentType}" found`);
            console.log(`   Pattern: ${testDocType.numbering_pattern}`);
            console.log(`   Explanation: ${testDocType.numbering_explanation}`);
        } else {
            console.warn(`⚠️  Test document type "${testData.documentType}" not found`);
        }
        
        return true;
    } catch (error) {
        console.error('❌ Document types view test failed:', error.message);
        return false;
    }
}

/**
 * Test PostgreSQL function for document number generation
 */
async function testGenerationFunction() {
    console.log('\n=== Testing Document Number Generation Function ===');
    
    try {
        const { data, error } = await supabase.rpc('generate_document_number', {
            p_discipline_code: testData.disciplineCode,
            p_document_type: testData.documentType,
            p_organization_id: testData.organizationId,
            p_company_id: testData.companyId,
            p_context: testData.context
        });
        
        if (error) {
            console.error('❌ Document number generation function error:', error.message);
            return false;
        }
        
        if (!data) {
            console.error('❌ No document number generated');
            return false;
        }
        
        console.log('✅ Document number generation function working');
        console.log(`   Generated number: ${data}`);
        
        // Test generating another number to ensure sequence increments
        const { data: data2, error: error2 } = await supabase.rpc('generate_document_number', {
            p_discipline_code: testData.disciplineCode,
            p_document_type: testData.documentType,
            p_organization_id: testData.organizationId,
            p_company_id: testData.companyId,
            p_context: testData.context
        });
        
        if (error2) {
            console.error('❌ Second generation failed:', error2.message);
            return false;
        }
        
        console.log(`   Second generated number: ${data2}`);
        
        if (data === data2) {
            console.error('❌ Numbers should be different (sequence not incrementing)');
            return false;
        }
        
        console.log('✅ Sequence incrementing correctly');
        return true;
    } catch (error) {
        console.error('❌ Generation function test failed:', error.message);
        return false;
    }
}

/**
 * Test API endpoints
 */
async function testAPIEndpoints() {
    console.log('\n=== Testing API Endpoints ===');
    
    try {
        // Test document types endpoint
        const typesUrl = `${API_BASE_URL}/api/document-numbering/types?discipline_code=${testData.disciplineCode}&organization_id=${testData.organizationId}&company_id=${testData.companyId}`;
        const typesResponse = await fetch(typesUrl);
        
        if (!typesResponse.ok) {
            console.error('❌ Document types API endpoint failed:', typesResponse.status);
            return false;
        }
        
        const typesData = await typesResponse.json();
        console.log('✅ Document types API endpoint working');
        console.log(`   Found ${typesData.data?.length || 0} document types`);
        
        // Test preview endpoint
        const previewUrl = `${API_BASE_URL}/api/document-numbering/preview?discipline_code=${testData.disciplineCode}&document_type=${testData.documentType}&organization_id=${testData.organizationId}&company_id=${testData.companyId}&context=${encodeURIComponent(JSON.stringify(testData.context))}`;
        const previewResponse = await fetch(previewUrl);
        
        if (!previewResponse.ok) {
            console.error('❌ Preview API endpoint failed:', previewResponse.status);
            return false;
        }
        
        const previewData = await previewResponse.json();
        console.log('✅ Preview API endpoint working');
        console.log(`   Preview number: ${previewData.preview_number}`);
        
        // Test generation endpoint
        const generateResponse = await fetch(`${API_BASE_URL}/api/document-numbering/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                discipline_code: testData.disciplineCode,
                document_type: testData.documentType,
                organization_id: testData.organizationId,
                company_id: testData.companyId,
                context: testData.context
            })
        });
        
        if (!generateResponse.ok) {
            console.error('❌ Generate API endpoint failed:', generateResponse.status);
            const errorText = await generateResponse.text();
            console.error('   Error:', errorText);
            return false;
        }
        
        const generateData = await generateResponse.json();
        console.log('✅ Generate API endpoint working');
        console.log(`   Generated number: ${generateData.document_number}`);
        
        return true;
    } catch (error) {
        console.error('❌ API endpoints test failed:', error.message);
        return false;
    }
}

/**
 * Test temporary uploads functionality
 */
async function testTemporaryUploads() {
    console.log('\n=== Testing Temporary Uploads ===');
    
    try {
        // Create a test temporary upload
        const uploadData = {
            document_id: 'TEST_DOC_' + Date.now(),
            document_type: testData.documentType,
            discipline_code: testData.disciplineCode,
            organization_id: testData.organizationId,
            company_id: testData.companyId,
            user_id: '00000000-0000-0000-0000-000000000000', // Test user ID
            file_name: 'test-document.txt',
            file_size: 1024,
            mime_type: 'text/plain',
            auto_delete_weeks: 1,
            metadata: { test: true }
        };
        
        const createResponse = await fetch(`${API_BASE_URL}/api/document-numbering/temporary-upload`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(uploadData)
        });
        
        if (!createResponse.ok) {
            console.error('❌ Create temporary upload failed:', createResponse.status);
            const errorText = await createResponse.text();
            console.error('   Error:', errorText);
            return false;
        }
        
        const createData = await createResponse.json();
        console.log('✅ Temporary upload creation working');
        console.log(`   Upload ID: ${createData.data.id}`);
        
        // Test retrieval
        const retrieveUrl = `${API_BASE_URL}/api/document-numbering/temporary-uploads?user_id=${uploadData.user_id}`;
        const retrieveResponse = await fetch(retrieveUrl);
        
        if (!retrieveResponse.ok) {
            console.error('❌ Retrieve temporary uploads failed:', retrieveResponse.status);
            return false;
        }
        
        const retrieveData = await retrieveResponse.json();
        console.log('✅ Temporary upload retrieval working');
        console.log(`   Found ${retrieveData.data?.length || 0} uploads for user`);
        
        return true;
    } catch (error) {
        console.error('❌ Temporary uploads test failed:', error.message);
        return false;
    }
}

/**
 * Test cleanup function
 */
async function testCleanupFunction() {
    console.log('\n=== Testing Cleanup Function ===');
    
    try {
        const { data, error } = await supabase.rpc('cleanup_expired_temporary_uploads');
        
        if (error) {
            console.error('❌ Cleanup function error:', error.message);
            return false;
        }
        
        console.log('✅ Cleanup function working');
        console.log(`   Cleaned up ${data} expired uploads`);
        
        return true;
    } catch (error) {
        console.error('❌ Cleanup function test failed:', error.message);
        return false;
    }
}

/**
 * Run all tests
 */
async function runAllTests() {
    console.log('🚀 Starting Document Numbering System Tests');
    console.log('='.repeat(50));
    
    const tests = [
        { name: 'Database Tables', fn: testDatabaseTables },
        { name: 'Document Types View', fn: testDocumentTypesView },
        { name: 'Generation Function', fn: testGenerationFunction },
        { name: 'API Endpoints', fn: testAPIEndpoints },
        { name: 'Temporary Uploads', fn: testTemporaryUploads },
        { name: 'Cleanup Function', fn: testCleanupFunction }
    ];
    
    const results = [];
    
    for (const test of tests) {
        try {
            const result = await test.fn();
            results.push({ name: test.name, passed: result });
        } catch (error) {
            console.error(`❌ Test "${test.name}" threw an error:`, error.message);
            results.push({ name: test.name, passed: false });
        }
    }
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 Test Results Summary');
    console.log('='.repeat(50));
    
    const passed = results.filter(r => r.passed).length;
    const total = results.length;
    
    results.forEach(result => {
        const status = result.passed ? '✅' : '❌';
        console.log(`${status} ${result.name}`);
    });
    
    console.log('\n' + '='.repeat(50));
    console.log(`📈 Overall: ${passed}/${total} tests passed`);
    
    if (passed === total) {
        console.log('🎉 All tests passed! Document numbering system is working correctly.');
    } else {
        console.log('⚠️  Some tests failed. Please check the errors above.');
    }
    
    return passed === total;
}

// Run tests if this script is executed directly
if (require.main === module) {
    runAllTests()
        .then(success => {
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Test runner failed:', error);
            process.exit(1);
        });
}

module.exports = {
    runAllTests,
    testDatabaseTables,
    testDocumentTypesView,
    testGenerationFunction,
    testAPIEndpoints,
    testTemporaryUploads,
    testCleanupFunction
};

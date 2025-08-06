const { default: fetch } = require('node-fetch');

async function testCollaborationAPI() {
  console.log('🔍 Testing collaboration API endpoints...');
  
  try {
    // Test GET /api/accordion-sections/collaborations
    console.log('\n1. Testing GET /api/accordion-sections/collaborations');
    const collaborationsResponse = await fetch('http://localhost:3060/api/accordion-sections/collaborations');
    
    console.log('Status:', collaborationsResponse.status);
    const collaborationsData = await collaborationsResponse.json();
    console.log('Response:', collaborationsData);
    
    // Test GET /api/accordion-sections/organizations
    console.log('\n2. Testing GET /api/accordion-sections/organizations');
    const organizationsResponse = await fetch('http://localhost:3060/api/accordion-sections/organizations');
    
    console.log('Status:', organizationsResponse.status);
    const organizationsData = await organizationsResponse.json();
    console.log('Response:', organizationsData);
    
    // Test GET /api/accordion-sections/template-mappings
    console.log('\n3. Testing GET /api/accordion-sections/template-mappings');
    const templateMappingsResponse = await fetch('http://localhost:3060/api/accordion-sections/template-mappings');
    
    console.log('Status:', templateMappingsResponse.status);
    const templateMappingsData = await templateMappingsResponse.json();
    console.log('Response:', templateMappingsData);
    
  } catch (error) {
    console.error('❌ Error testing API:', error.message);
  }
}

// Run the test
testCollaborationAPI();

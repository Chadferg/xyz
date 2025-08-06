// Test script for path configurations
const fetch = require('node-fetch');

async function testPathConfigurations() {
  console.log('🧪 Testing Path Configurations API...');
  
  const baseUrl = 'http://localhost:3003/api';
  
  try {
    // Test 1: Get all configurations (should return empty array initially)
    console.log('\n1. Testing GET /path-configurations');
    const getResponse = await fetch(`${baseUrl}/path-configurations`);
    console.log('Status:', getResponse.status);
    const configurations = await getResponse.json();
    console.log('Configurations:', configurations);
    
    // Test 2: Create a new configuration
    console.log('\n2. Testing POST /path-configurations');
    const testConfig = {
      name: 'Test Configuration',
      components: [
        { id: 'test-1', type: 'company-name', label: 'Company', config: {} },
        { id: 'test-2', type: 'project-name', label: 'Project', config: {} }
      ],
      is_default: false
    };
    
    const postResponse = await fetch(`${baseUrl}/path-configurations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testConfig)
    });
    
    console.log('Status:', postResponse.status);
    if (postResponse.ok) {
      const createdConfig = await postResponse.json();
      console.log('Created:', createdConfig);
      
      // Test 3: Get the created configuration
      console.log('\n3. Testing GET /path-configurations/:id');
      const getOneResponse = await fetch(`${baseUrl}/path-configurations/${createdConfig.id}`);
      console.log('Status:', getOneResponse.status);
      const singleConfig = await getOneResponse.json();
      console.log('Single config:', singleConfig);
      
      // Test 4: Update the configuration
      console.log('\n4. Testing PUT /path-configurations/:id');
      const updatedConfig = {
        ...testConfig,
        name: 'Updated Test Configuration'
      };
      
      const putResponse = await fetch(`${baseUrl}/path-configurations/${createdConfig.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedConfig)
      });
      
      console.log('Status:', putResponse.status);
      if (putResponse.ok) {
        const updated = await putResponse.json();
        console.log('Updated:', updated);
      }
      
      // Test 5: Set as default
      console.log('\n5. Testing PATCH /path-configurations/:id/set-default');
      const defaultResponse = await fetch(`${baseUrl}/path-configurations/${createdConfig.id}/set-default`, {
        method: 'PATCH'
      });
      
      console.log('Status:', defaultResponse.status);
      if (defaultResponse.ok) {
        const defaulted = await defaultResponse.json();
        console.log('Set as default:', defaulted);
      }
      
      // Test 6: Delete the configuration
      console.log('\n6. Testing DELETE /path-configurations/:id');
      const deleteResponse = await fetch(`${baseUrl}/path-configurations/${createdConfig.id}`, {
        method: 'DELETE'
      });
      
      console.log('Status:', deleteResponse.status);
      console.log('Deleted successfully');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run tests if server is running
if (require.main === module) {
  testPathConfigurations();
}

module.exports = { testPathConfigurations };

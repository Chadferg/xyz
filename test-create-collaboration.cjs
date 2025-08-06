const { default: fetch } = require('node-fetch');

async function testCreateCollaboration() {
  console.log('🔍 Testing collaboration creation...');
  
  try {
    // First, get organizations to get their IDs
    console.log('\n1. Getting organizations...');
    const organizationsResponse = await fetch('http://localhost:3060/api/accordion-sections/organizations');
    const organizationsData = await organizationsResponse.json();
    
    console.log('Organizations:', organizationsData.organizations);
    
    // Find EPCM and Contractors organizations
    const epcmOrg = organizationsData.organizations.find(org => org.organization_name === 'Organizations - EPCM');
    const contractorsOrg = organizationsData.organizations.find(org => org.organization_name === 'Organizations - Contractors');
    
    if (!epcmOrg || !contractorsOrg) {
      console.error('❌ Could not find required organizations');
      return;
    }
    
    console.log('\n2. Creating collaboration between EPCM and Contractors...');
    console.log('EPCM ID:', epcmOrg.organization_id);
    console.log('Contractors ID:', contractorsOrg.organization_id);
    
    // Test POST /api/accordion-collaborations
    const createCollaborationResponse = await fetch('http://localhost:3060/api/accordion-collaborations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        primary_organization_id: epcmOrg.organization_id,
        collaborating_organization_id: contractorsOrg.organization_id,
        shared_sections: ['00300', '00400'], // Construction and Contracts sections
        agent_sharing_permissions: ['agent-1', 'agent-2'],
        is_active: true
      })
    });
    
    console.log('Create collaboration status:', createCollaborationResponse.status);
    const createCollaborationData = await createCollaborationResponse.json();
    console.log('Create collaboration response:', createCollaborationData);
    
    // Test GET /api/accordion-collaborations again to see the new collaboration
    console.log('\n3. Getting updated collaborations list...');
    const collaborationsResponse = await fetch('http://localhost:3060/api/accordion-collaborations');
    const collaborationsData = await collaborationsResponse.json();
    console.log('Collaborations:', collaborationsData);
    
  } catch (error) {
    console.error('❌ Error testing collaboration creation:', error.message);
  }
}

// Run the test
testCreateCollaboration();

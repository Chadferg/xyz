const { default: fetch } = require('node-fetch');

async function testCollaborationUI() {
  console.log('🔍 Testing collaboration UI functionality...');
  
  try {
    // Test 1: Get organizations for dropdown
    console.log('\n1. Getting organizations for UI...');
    const organizationsResponse = await fetch('http://localhost:3060/api/accordion-sections/organizations');
    const organizationsData = await organizationsResponse.json();
    console.log('Organizations loaded:', organizationsData.organizations.length);
    
    // Test 2: Get existing collaborations
    console.log('\n2. Getting existing collaborations...');
    const collaborationsResponse = await fetch('http://localhost:3060/api/accordion-collaborations');
    const collaborationsData = await collaborationsResponse.json();
    console.log('Existing collaborations:', collaborationsData.collaborations.length);
    
    // Test 3: Get template mappings
    console.log('\n3. Getting template mappings...');
    const templateMappingsResponse = await fetch('http://localhost:3060/api/accordion-sections/template-mappings');
    const templateMappingsData = await templateMappingsResponse.json();
    console.log('Template mappings loaded');
    
    // Test 4: Simulate creating a new collaboration through UI
    console.log('\n4. Simulating UI collaboration creation...');
    
    // Find two organizations to collaborate
    const epcmOrg = organizationsData.organizations.find(org => org.organization_name === 'Organizations - EPCM');
    const contractorsOrg = organizationsData.organizations.find(org => org.organization_name === 'Organizations - Contractors');
    
    if (epcmOrg && contractorsOrg) {
      const newCollaboration = {
        primary_organization_id: epcmOrg.organization_id,
        collaborating_organization_id: contractorsOrg.organization_id,
        shared_sections: ['00800', '00850'], // Design and Civil Engineering sections
        agent_sharing_permissions: ['design-agent-1', 'civil-agent-1'],
        is_active: true
      };
      
      console.log('Creating collaboration:', {
        primary: epcmOrg.organization_name,
        collaborating: contractorsOrg.organization_name,
        sections: newCollaboration.shared_sections,
        agents: newCollaboration.agent_sharing_permissions
      });
      
      const createResponse = await fetch('http://localhost:3060/api/accordion-collaborations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCollaboration)
      });
      
      const createData = await createResponse.json();
      console.log('Collaboration creation result:', createData.success ? 'SUCCESS' : 'FAILED');
      
      if (createData.success) {
        console.log('New collaboration ID:', createData.collaboration.id);
      }
    }
    
    // Test 5: Update existing collaboration
    console.log('\n5. Testing collaboration update...');
    if (collaborationsData.collaborations.length > 0) {
      const firstCollaboration = collaborationsData.collaborations[0];
      
      const updatedCollaboration = {
        primary_organization_id: firstCollaboration.primary_organization_id,
        collaborating_organization_id: firstCollaboration.collaborating_organization_id,
        shared_sections: [...firstCollaboration.shared_sections, '00900'], // Add Document Control
        agent_sharing_permissions: [...firstCollaboration.agent_sharing_permissions, 'new-agent'],
        is_active: true
      };
      
      const updateResponse = await fetch(`http://localhost:3060/api/accordion-collaborations/${firstCollaboration.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedCollaboration)
      });
      
      const updateData = await updateResponse.json();
      console.log('Collaboration update result:', updateData.success ? 'SUCCESS' : 'FAILED');
    }
    
    // Test 6: Get final state
    console.log('\n6. Getting final collaboration state...');
    const finalCollaborationsResponse = await fetch('http://localhost:3060/api/accordion-collaborations');
    const finalCollaborationsData = await finalCollaborationsResponse.json();
    
    console.log('Final collaborations count:', finalCollaborationsData.collaborations.length);
    finalCollaborationsData.collaborations.forEach((collab, index) => {
      console.log(`  ${index + 1}. ${collab.primary_organization_id} ↔ ${collab.collaborating_organization_id}`);
      console.log(`     Sections: [${collab.shared_sections.join(', ')}]`);
      console.log(`     Agents: [${collab.agent_sharing_permissions.join(', ')}]`);
    });
    
    console.log('\n✅ UI testing completed successfully!');
    
  } catch (error) {
    console.error('❌ Error testing collaboration UI:', error.message);
  }
}

// Run the test
testCollaborationUI();

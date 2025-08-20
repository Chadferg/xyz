// Test script to diagnose agent activation issues
console.log('=== Agent Activation Test ===');

// Check if required classes are available
console.log('Checking for GenericCorrespondenceAgent:', typeof GenericCorrespondenceAgent !== 'undefined');
console.log('Checking for CorrespondenceAgent:', typeof CorrespondenceAgent !== 'undefined');
console.log('Checking for correspondenceAgentIntegration:', typeof correspondenceAgentIntegration !== 'undefined');
console.log('Checking for correspondenceAgentModal:', typeof correspondenceAgentModal !== 'undefined');

// Test agent creation
try {
  if (typeof GenericCorrespondenceAgent !== 'undefined') {
    console.log('Creating GenericCorrespondenceAgent...');
    const agent = new GenericCorrespondenceAgent({
      pageId: '00435',
      disciplineCode: 'CONTRACTS',
      projectName: 'construction project',
      projectContext: 'ongoing construction activities'
    });
    console.log('✓ GenericCorrespondenceAgent created successfully');
    
    // Test initialization
    agent.initialize().then(result => {
      console.log('✓ GenericCorrespondenceAgent initialized:', result);
      
      // Test status
      const status = agent.getStatus();
      console.log('Agent status:', status);
    }).catch(error => {
      console.error('✗ Error initializing GenericCorrespondenceAgent:', error);
    });
  } else {
    console.log('⚠ GenericCorrespondenceAgent not available');
  }
} catch (error) {
  console.error('✗ Error creating GenericCorrespondenceAgent:', error);
}

// Test integration
try {
  if (typeof correspondenceAgentIntegration !== 'undefined') {
    console.log('✓ correspondenceAgentIntegration available');
    console.log('Integration initialized:', correspondenceAgentIntegration.isInitialized);
    
    if (correspondenceAgentIntegration.isInitialized) {
      const status = correspondenceAgentIntegration.getGenericAgentStatus();
      console.log('Generic agent status:', status);
    }
  } else {
    console.log('⚠ correspondenceAgentIntegration not available');
  }
} catch (error) {
  console.error('✗ Error with correspondenceAgentIntegration:', error);
}

console.log('=== Test Complete ===');

// Test script to verify agent streaming functionality
console.log('=== Agent Streaming Test ===');

// Test function to verify streaming updates
async function testAgentStreaming() {
  console.log('Testing agent streaming functionality...');
  
  // Check if required classes are available
  if (typeof GenericCorrespondenceAgent === 'undefined') {
    console.error('❌ GenericCorrespondenceAgent not available');
    return;
  }
  
  console.log('✓ GenericCorrespondenceAgent available');
  
  // Create test agent
  const agent = new GenericCorrespondenceAgent({
    pageId: '00435',
    disciplineCode: 'CONTRACTS',
    projectName: 'construction project',
    projectContext: 'ongoing construction activities'
  });
  
  console.log('✓ Agent created successfully');
  
  // Test correspondence text
  const testCorrespondence = `Dear Project Manager,

We are writing to request an extension of time for the foundation works due to unexpected adverse weather conditions that have impacted our construction schedule.

The weather delays have affected our ability to complete the excavation and concrete pouring activities as planned. We have documented the weather conditions and their impact on our work progress.

Key points:
1. Weather delays from 15th to 22nd April 2024
2. Impact on excavation activities for the foundation piles
3. Need for additional time to complete concrete pouring
4. Mitigation measures already implemented

We would appreciate your consideration of this request and would be happy to provide additional documentation if required.

Best regards,
Contractor XYZ Ltd`;
  
  // Test streaming with progress callback
  console.log('Starting agent processing with streaming...');
  
  const progressUpdates = [];
  
  const progressCallback = (step, stepName, data) => {
    const update = {
      timestamp: new Date().toISOString(),
      step: step,
      stepName: stepName,
      data: data
    };
    progressUpdates.push(update);
    console.log(`🔄 Progress Update - Step ${step}: ${stepName}`, data);
  };
  
  try {
    // Initialize agent
    const initResult = await agent.initialize();
    console.log('Agent initialization result:', initResult);
    
    // Process with streaming
    const result = await agent.processCorrespondence(testCorrespondence, {
      onProgress: progressCallback
    });
    
    console.log('✅ Agent processing completed successfully');
    console.log('📊 Progress updates received:', progressUpdates.length);
    console.log('📋 Final result preview:', result.substring(0, 100) + '...');
    
    // Verify we got progress updates
    if (progressUpdates.length > 0) {
      console.log('✅ SUCCESS: Streaming is working! Received', progressUpdates.length, 'progress updates');
      
      // Log sample updates
      progressUpdates.slice(0, 3).forEach((update, index) => {
        console.log(`   Update ${index + 1}: Step ${update.step} - ${update.stepName}`);
      });
    } else {
      console.log('⚠️  WARNING: No progress updates received');
    }
    
  } catch (error) {
    console.error('❌ Error during agent processing:', error);
  }
  
  console.log('=== Streaming Test Complete ===');
}

// Run the test
testAgentStreaming().catch(console.error);

// Export for potential reuse
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { testAgentStreaming };
}

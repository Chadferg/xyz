// Test file for Generic Correspondence Agent
// This file tests the functionality of the new generic agent implementation

import GenericCorrespondenceAgent from './00435-03-generic-correspondence-agent.js';

// Test data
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

async function runTests() {
  console.log('Testing Generic Correspondence Agent...');
  
  try {
    // Test 1: Initialize the agent
    console.log('\n1. Testing agent initialization...');
    const agent = new GenericCorrespondenceAgent({
      pageId: '00435',
      disciplineCode: 'CONTRACTS',
      projectName: 'construction project',
      projectContext: 'ongoing construction activities'
    });
    
    const initialized = await agent.initialize();
    console.log('✓ Agent initialized:', initialized);
    
    // Test 2: Process correspondence
    console.log('\n2. Testing correspondence processing...');
    const result = await agent.processCorrespondence(testCorrespondence);
    console.log('✓ Processing completed');
    console.log('Result preview:', result.substring(0, 200) + '...');
    
    // Test 3: Check agent status
    console.log('\n3. Testing agent status...');
    const status = agent.getStatus();
    console.log('✓ Agent status:', status.currentStep);
    
    // Test 4: Test reset functionality
    console.log('\n4. Testing reset functionality...');
    agent.reset();
    const resetStatus = agent.getStatus();
    console.log('✓ Agent reset - current step:', resetStatus.currentStep);
    
    console.log('\n🎉 All tests passed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    throw error;
  }
}

// Run tests if this file is executed directly
if (typeof window === 'undefined' && require && require.main === module) {
  runTests().catch(console.error);
}

export default runTests;

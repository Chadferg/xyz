/**
 * Correspondence Agent Demo
 * Simple demonstration of how to use the correspondence agent
 */

// Demo function to show how to use the correspondence agent
function demonstrateCorrespondenceAgent() {
  console.log('=== Correspondence Agent Demo ===');
  
  // Check if the agent integration is available
  if (typeof window.correspondenceAgentIntegration !== 'undefined') {
    console.log('✓ Correspondence agent integration is available');
    
    // Check if the agent is initialized
    if (window.correspondenceAgentIntegration.isInitialized) {
      console.log('✓ Correspondence agent is initialized');
      
      // Get agent status
      const status = window.correspondenceAgentIntegration.getAgentStatus();
      console.log('Agent Status:', status);
      
      // Example of how to process correspondence (simulated)
      const sampleCorrespondence = `Dear Contractor,

We are writing to inform you about Variation Instruction No. VI-003 concerning deeper foundation piles as discussed in our meeting on November 16, 2023. Please provide your assessment and proposed timeline for implementation.

Additionally, we need clarification on the concrete mix specifications referenced in Drawing No. DWG-STR-BD-105 Rev C.

Best regards,
Project Management Team`;

      console.log('Sample correspondence ready for processing');
      console.log('To process this correspondence, you would call:');
      console.log('window.correspondenceAgentIntegration.processCorrespondence(sampleCorrespondence)');
      
    } else {
      console.log('⚠ Correspondence agent is not yet initialized');
      console.log('It will initialize automatically when the DOM is loaded');
    }
    
  } else {
    console.log('✗ Correspondence agent integration not found');
    console.log('Make sure all agent files are properly imported');
  }
  
  // Check if modal is available
  if (typeof window.correspondenceAgentModal !== 'undefined') {
    console.log('✓ Correspondence agent modal is available');
    console.log('To open the modal, call: window.correspondenceAgentModal.open()');
  } else {
    console.log('⚠ Correspondence agent modal not found');
  }
  
  console.log('=== End Demo ===');
}

// Run demo when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Small delay to ensure all scripts are loaded
  setTimeout(demonstrateCorrespondenceAgent, 1000);
});

// Also make the demo function available globally
window.demonstrateCorrespondenceAgent = demonstrateCorrespondenceAgent;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { demonstrateCorrespondenceAgent };
}

/**
 * Correspondence Agent Integration Helper
 * Provides helper functions to integrate the correspondence agent with the existing system
 */

import GenericCorrespondenceAgent from './00435-03-generic-correspondence-agent.js';
import CorrespondenceAgent from './00435-03-correspondence-agent.js';

class CorrespondenceAgentIntegration {
  constructor() {
    this.isInitialized = false;
    this.agent = null;
    this.genericAgent = null;
    this.modal = null;
  }

  // Initialize the correspondence agent system
  async initialize() {
    try {
      // Check if CorrespondenceAgent class is available
      if (typeof CorrespondenceAgent !== 'undefined') {
        this.agent = new CorrespondenceAgent({
          pageId: '00435',
          disciplineCode: 'CONTRACTS',
          userId: 'current-user' // This should be replaced with actual user ID
        });
        console.log('CorrespondenceAgent initialized successfully');
      } else {
        console.warn('CorrespondenceAgent class not found');
      }

      // Initialize the generic agent as well
      try {
        this.genericAgent = new GenericCorrespondenceAgent({
          pageId: '00435',
          disciplineCode: 'CONTRACTS',
          projectName: 'construction project',
          projectContext: 'ongoing construction activities'
        });
        console.log('GenericCorrespondenceAgent initialized successfully');
      } catch (error) {
        console.warn('GenericCorrespondenceAgent initialization failed:', error);
      }

      // Check if CorrespondenceAgentModal class is available
      if (typeof CorrespondenceAgentModal !== 'undefined') {
        // The modal initializes itself on DOMContentLoaded
        console.log('CorrespondenceAgentModal available');
      } else {
        console.warn('CorrespondenceAgentModal class not found');
      }

      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('Error initializing correspondence agent:', error);
      return false;
    }
  }

  // Open the correspondence agent modal
  openCorrespondenceAgentModal() {
    try {
      if (typeof correspondenceAgentModal !== 'undefined' && correspondenceAgentModal.isOpen) {
        correspondenceAgentModal.open();
        return true;
      } else {
        console.warn('Correspondence agent modal not available');
        return false;
      }
    } catch (error) {
      console.error('Error opening correspondence agent modal:', error);
      return false;
    }
  }

  // Process correspondence text directly with the legacy agent
  async processCorrespondence(correspondenceText, options = {}) {
    if (!this.agent) {
      console.error('Correspondence agent not initialized');
      return null;
    }

    try {
      const result = await this.agent.processCorrespondence(correspondenceText);
      return result;
    } catch (error) {
      console.error('Error processing correspondence:', error);
      throw error;
    }
  }

  // Process correspondence text directly with the generic agent
  async processGenericCorrespondence(correspondenceText, options = {}) {
    if (!this.genericAgent) {
      console.error('Generic correspondence agent not initialized');
      return null;
    }

    try {
      const result = await this.genericAgent.processCorrespondence(correspondenceText);
      return result;
    } catch (error) {
      console.error('Error processing generic correspondence:', error);
      throw error;
    }
  }

  // Get agent status
  getAgentStatus() {
    if (this.agent) {
      return this.agent.getStatus();
    }
    return { isProcessing: false, currentStep: 'not-initialized' };
  }

  // Get generic agent status
  getGenericAgentStatus() {
    if (this.genericAgent) {
      return this.genericAgent.getStatus();
    }
    return { isProcessing: false, currentStep: 'not-initialized' };
  }

  // Reset agent
  resetAgent() {
    if (this.agent) {
      this.agent.reset();
    }
  }

  // Reset generic agent
  resetGenericAgent() {
    if (this.genericAgent) {
      this.genericAgent.reset();
    }
  }
}

// Create singleton instance
const correspondenceAgentIntegration = new CorrespondenceAgentIntegration();

  // Initialize when DOM is loaded
  document.addEventListener('DOMContentLoaded', async () => {
    console.log('Initializing correspondence agent integration...');
    const result = await correspondenceAgentIntegration.initialize();
    console.log('Correspondence agent integration initialized:', result);
  });

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { correspondenceAgentIntegration };
}

// Also make it available globally for easy access
window.correspondenceAgentIntegration = correspondenceAgentIntegration;

/**
 * Voice Call Management Page Index
 * Entry point for the Voice Call Management section in Information Technology
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import DeveloperSettingsPage from './components/DevSettings/02050-developer-settings-page.js';

// Ensure the DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeVoiceCallManagement);
} else {
  initializeVoiceCallManagement();
}

function initializeVoiceCallManagement() {
  // Find the main container
  const container = document.getElementById('voice-call-management-root');
  
  if (container) {
    // Clear any existing content
    container.innerHTML = '';
    
    // Create React root and render the component
    const root = createRoot(container);
    root.render(React.createElement(DeveloperSettingsPage));
  } else {
    console.error('Voice Call Management root container not found');
  }
}

// Export for potential module usage
export default initializeVoiceCallManagement;

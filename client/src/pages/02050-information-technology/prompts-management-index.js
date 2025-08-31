/**
 * Prompts Management Page Index
 * Accessible via: /information-technology/prompts-management
 */

import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ModalProvider } from '@components/modal/context/00170-ModalProvider.js';
import PromptsManagementComponent from './components/DevSettings/PromptsManagement.jsx';

// --- Style Imports ---
import "@common-css/lib/00200-bootstrap.min.css";
import "@common-css/base/00200-all-base.css";
import "@common-css/components/00200-all-components.css";
import "@common-css/components/00200-all-button-styles.css";
import "@common-css/components/00200-all-modal-styles.css";
import "@common-css/themes/00200-ui-display-settings.css";
import "@common-css/components/00200-all-accordion.css";
import "@common-css/components/00200-all-style.css";
import "@common-css/pages/00200-all-pages-style.css";
import "@common/css/animations/00200-loading-animation.css";
import "../../common/css/pages/02050-information-technology/02050-pages-style.css";
// --- End Style Imports ---

// Basic Error Boundary
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError(error) { return { hasError: true }; }
  componentDidCatch(error, errorInfo) { console.error("❌ [React Error Boundary] Caught error:", error, errorInfo); }
  render() {
    if (this.state.hasError) { return <h1>Something went wrong loading the Prompts Management page.</h1>; }
    return this.props.children;
  }
}

const PromptsManagementIndex = () => {
  const [showEnhanceModal, setShowEnhanceModal] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState('');

  const handleEnhance = (enhancedText) => {
    console.log('Enhanced prompt:', enhancedText);
    // Update the selected prompt with the enhanced content
    // This would typically involve updating the prompt in the database
    // and then refreshing the prompt list
  };

  return (
    <>
      <PromptsManagementComponent
        onEnhancePrompt={(prompt) => {
          setSelectedPrompt(prompt);
          setShowEnhanceModal(true);
        }}
      />
      {showEnhanceModal && (
        <EnhancePromptModal
          initialPrompt={selectedPrompt}
          onEnhance={handleEnhance}
        />
      )}
    </>
  );
};

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <ModalProvider>
          <ErrorBoundary>
            <PromptsManagementIndex />
          </ErrorBoundary>
        </ModalProvider>
      </BrowserRouter>
    </React.StrictMode>
  );
} else {
  console.error('Failed to find the root element for Prompts Management');
}

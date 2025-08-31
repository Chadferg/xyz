import React from 'react';
import ReactDOM from 'react-dom/client';
import CVProcessingPage from './components/01500-cv-processing-page.js';

// Get the root element
const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<CVProcessingPage />);
} else {
  console.error('Root element not found');
}

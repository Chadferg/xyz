import React from 'react';
import ReactDOM from 'react-dom/client';
import HumanResourcesPage from './components/01500-human-resources-page.js';

// Get the root element
const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<HumanResourcesPage />);
} else {
  console.error('Root element not found');
}

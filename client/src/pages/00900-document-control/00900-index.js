import React from 'react';
import { createRoot } from 'react-dom/client';
import DocumentVersionManagementPage from './00900-document-version-management-page.js';

// Render the page
const container = document.getElementById('root');
const root = createRoot(container);

root.render(<DocumentVersionManagementPage />);

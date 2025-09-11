// 01300 Form Creation Page Index
// This file serves as the entry point for the form creation page

import React from 'react';
import FormCreationPage from './components/01300-form-creation-page.js';

// Import PDF extractor to ensure it's bundled by webpack
import './components/enhanced-pdf-extractor.js';

// Export the form creation page component as default
export default FormCreationPage;

// Also export as named export for flexibility
export { FormCreationPage };

// Page metadata for dynamic routing
export const pageMetadata = {
  id: '01300-form-creation',
  title: 'Form Creation & Management',
  description: 'Create, manage, and deploy custom forms and templates',
  route: '/form-creation',
  component: FormCreationPage,
  sector: 'global',
  category: 'governance',
  accessLevel: 'all',
  icon: 'bi-file-text',
  keywords: ['forms', 'templates', 'creation', 'management', 'surveys', 'approval']
};

// Page permissions
export const permissions = {
  view: true,
  create: true,
  edit: true,
  delete: true,
  publish: true,
  archive: true
};

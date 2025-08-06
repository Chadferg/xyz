/**
 * Language Settings Page Entry Point
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import LanguageSettings from './components/00165-LanguageSettings.js';
// Import CSS
import '../../common/css/components/00200-all-components.css';
import './styles/00165-language-settings.css';

// Import i18n configuration
import { initializeI18n } from '@common/js/config/00200-i18n-config.js';

// Initialize i18next before rendering
const init = async () => {
  try {
    await initializeI18n({
      ns: ['0165-settings'],
      defaultNS: '0165-settings'
    });
  } catch (error) {
    console.error('Failed to initialize i18next:', error);
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
  // Initialize i18next and wait for it to complete
  await init();

  const container = document.getElementById('root');
  const root = createRoot(container);
  
  root.render(
    <React.StrictMode>
      <LanguageSettings />
    </React.StrictMode>
  );
});

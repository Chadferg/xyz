// Production implementation to apply corrected sector naming to production code
// This ensures the contracts methodology is applied consistently across the entire system

const fs = require('fs');
const path = require('path');

// Production sector naming mapping based on contracts methodology
const SECTOR_NAMING_CORRECTIONS = {
  // EPCM Organization Sectors (prefixes 100-3010)
  100: 'Home',
  102: 'Administration',
  200: 'Commercial',
  300: 'Construction',
  400: 'Contracts',
  425: 'Contracts Pre-award',
  435: 'Contracts Post-award',
  800: 'Design',
  825: 'Architectural',
  835: 'Chemical Engineering',
  850: 'Civil Engineering',
  860: 'Electrical Engineering - 860',
  870: 'Mechanical Engineering',
  872: 'Developer',
  873: 'Head Office', // Corrected from Developer Subsection
  875: 'Sales',
  876: 'Directors',
  877: 'Sundry',
  880: 'Board of Directors',
  882: 'Director Construction',
  883: 'Director Contracts',
  884: 'Director Engineering',
  885: 'Director HSE',
  886: 'Director Logistics',
  888: 'Director Procurement',
  889: 'Director Finance',
  890: 'Director Projects',
  895: 'Director Project',
  900: 'Document Control',
  1000: 'Electrical Engineering - 1000',
  1100: 'Environmental',
  1200: 'Finance', // Corrected from Geotechnical
  1300: 'Governance', // Corrected from Health & Safety
  1400: 'Health',
  1500: 'Human Resources',
  1600: 'Local Content',
  1700: 'Logistics',
  1750: 'Legal',
  1800: 'Operations',
  1850: 'Other Parties',
  1900: 'Procurement',
  2000: 'Project Controls',
  2025: 'Quantity Surveying',
  2035: 'Scheduling',
  2050: 'Information Technology',
  2075: 'Inspection',
  2100: 'Public Relations',
  2200: 'Quality Assurance', // Corrected from Utilities
  2250: 'Quality Control', // Corrected from Water Management
  2400: 'Safety', // Corrected from Welding
  2500: 'Security', // Corrected from Surveying
  3000: 'Landscaping', // Corrected from Maintenance
  3010: 'Email Management'
};

// Update production configuration files
function updateProductionConfigs() {
  const configFiles = [
    'client/src/common/js/config/00200-sector-config.js',
    'client/src/common/js/config/00200-organization-config.js',
    'client/src/common/js/config/00200-ui-display-mappings.js'
  ];

  configFiles.forEach(filePath => {
    if (fs.existsSync(filePath)) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Update sector names in configuration
      Object.entries(SECTOR_NAMING_CORRECTIONS).forEach(([prefix, name]) => {
        const regex = new RegExp(`['"]${prefix}['"]\\s*:\\s*['"]([^'"]+)['"]`, 'g');
        content = content.replace(regex, `"${prefix}": "${name}"`);
      });
      
      fs.writeFileSync(filePath, content);
      console.log(`✅ Updated ${filePath}`);
    }
  });
}

// Update accordion component to use corrected naming
function updateAccordionComponent() {
  const accordionFiles = [
    'client/src/modules/accordion/00200-accordion-component.js',
    'client/src/common/js/ui/00200-ui-display-settings.js',
    'client/src/common/js/ui/00200-ui-display-settings-enhanced.js'
  ];

  accordionFiles.forEach(filePath => {
    if (fs.existsSync(filePath)) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Update sector name mappings
      Object.entries(SECTOR_NAMING_CORRECTIONS).forEach(([prefix, name]) => {
        const regex = new RegExp(`['"]accordion-button-${prefix}['"]\\s*:\\s*['"]([^'"]+)['"]`, 'g');
        content = content.replace(regex, `"accordion-button-${prefix}": "${name}"`);
      });
      
      fs.writeFileSync(filePath, content);
      console.log(`✅ Updated ${filePath}`);
    }
  });
}

// Update page components to use corrected sector names
function updatePageComponents() {
  const pageFiles = [
    'client/src/pages/00435-contracts-post-award/components/00435-contracts-post-award-page.js',
    'client/src/pages/00425-contracts-pre-award/components/00425-contracts-pre-award-page.js',
    'client/src/pages/00900-document-control/components/00900-document-control-page.js'
  ];

  pageFiles.forEach(filePath => {
    if (fs.existsSync(filePath)) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Update sector references
      Object.entries(SECTOR_NAMING_CORRECTIONS).forEach(([prefix, name]) => {
        const regex = new RegExp(`['"]${prefix}['"]\\s*:\\s*['"]([^'"]+)['"]`, 'g');
        content = content.replace(regex, `"${prefix}": "${name}"`);
      });
      
      fs.writeFileSync(filePath, content);
      console.log(`✅ Updated ${filePath}`);
    }
  });
}

// Main execution
console.log('🚀 Applying corrected sector naming to production...');
updateProductionConfigs();
updateAccordionComponent();
updatePageComponents();
console.log('✅ Production sector naming corrections applied successfully!');

// Export for use in other modules
module.exports = {
  SECTOR_NAMING_CORRECTIONS,
  updateProductionConfigs,
  updateAccordionComponent,
  updatePageComponents
};

// Run if called directly
if (require.main === module) {
  console.log('Production sector naming update complete!');
}

#!/usr/bin/env node

/**
 * Script to update navigation links across all sections
 * Replaces "00200-all-team-chat.html" with "03010-email-management.html"
 * Keeps "00900-document-control.html" (Document control)
 */

import fs from 'fs';
import path from 'path';

const CONFIG_FILE_PATH = 'client/src/common/js/ui/00200-ui-display-mappings.js';

function updateNavigationLinks() {
  try {
    // Read the current configuration file
    const configContent = fs.readFileSync(CONFIG_FILE_PATH, 'utf8');
    
    // Replace all instances of "00200-all-team-chat.html" with "03010-email-management.html"
    const updatedContent = configContent.replace(
      /"00200-all-team-chat\.html"/g,
      '"03010-email-management.html"'
    );
    
    // Also handle the variant without quotes (in case there are any)
    const finalContent = updatedContent.replace(
      /00200-all-team-chat\.html/g,
      '03010-email-management.html'
    );
    
    // Write the updated content back to the file
    fs.writeFileSync(CONFIG_FILE_PATH, finalContent, 'utf8');
    
    console.log('✅ Successfully updated navigation links in:', CONFIG_FILE_PATH);
    console.log('📝 Changes made:');
    console.log('   - Replaced "00200-all-team-chat.html" with "03010-email-management.html"');
    console.log('   - Kept "00900-document-control.html" (Document control)');
    
    // Count the number of replacements made
    const originalMatches = configContent.match(/"00200-all-team-chat\.html"/g);
    const replacementCount = originalMatches ? originalMatches.length : 0;
    console.log(`📊 Total replacements made: ${replacementCount}`);
    
  } catch (error) {
    console.error('❌ Error updating navigation links:', error.message);
    process.exit(1);
  }
}

// Run the update
updateNavigationLinks();

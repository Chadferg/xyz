const fs = require('fs');
const path = require('path');

// Read the current file
const filePath = 'client/src/common/js/ui/00200-ui-display-mappings.js';
let content = fs.readFileSync(filePath, 'utf8');

// Replace all instances of "00900-document-control.html" with "0200-all-documents.html"
const updatedContent = content.replace(/00900-document-control\.html/g, '0200-all-documents.html');

// Write the updated content back to the file
fs.writeFileSync(filePath, updatedContent, 'utf8');

console.log('✅ Updated all Document Control links to point to the new comprehensive UI');
console.log('🔗 All "00900-document-control.html" references have been changed to "0200-all-documents.html"');

#!/usr/bin/env node

/**
 * Script to fix page component export issues
 * This script will:
 * 1. Find all page component files
 * 2. Check for syntax errors (improper comments in JSX)
 * 3. Fix export issues
 */

const fs = require('fs');
const path = require('path');

// Function to recursively find all page component files
function findPageComponents(dir, files = []) {
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      findPageComponents(fullPath, files);
    } else if (item.endsWith('-page.js') && fullPath.includes('/components/')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Function to check and fix syntax errors in a file
function fixPageComponent(filePath) {
  console.log(`Checking: ${filePath}`);
  
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    // Fix improper comments in JSX (like "// Close div-name div")
    const improperCommentRegex = /(\s*<\/div>\s*)\/\/\s*Close\s+[\w-]+\s+div\s*$/gm;
    if (improperCommentRegex.test(content)) {
      console.log(`  ❌ Found improper JSX comment in: ${filePath}`);
      content = content.replace(improperCommentRegex, '$1');
      modified = true;
    }
    
    // Check for duplicate export comments
    const duplicateExportRegex = /\/\/\s*Export\s+the\s+component\s*\n\s*\/\/\s*Export\s+the\s+component\s+as\s+default/g;
    if (duplicateExportRegex.test(content)) {
      console.log(`  ❌ Found duplicate export comments in: ${filePath}`);
      content = content.replace(duplicateExportRegex, '// Export the component as default');
      modified = true;
    }
    
    // Check if file has proper default export
    const hasDefaultExport = /export\s+default\s+\w+/.test(content);
    if (!hasDefaultExport) {
      console.log(`  ❌ Missing default export in: ${filePath}`);
    } else {
      console.log(`  ✅ Has default export: ${filePath}`);
    }
    
    // Write back if modified
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`  ✅ Fixed: ${filePath}`);
    } else {
      console.log(`  ✅ No issues found: ${filePath}`);
    }
    
  } catch (error) {
    console.error(`  ❌ Error processing ${filePath}:`, error.message);
  }
}

// Main execution
const clientPagesDir = path.join(__dirname, 'client', 'src', 'pages');

if (!fs.existsSync(clientPagesDir)) {
  console.error('Client pages directory not found:', clientPagesDir);
  process.exit(1);
}

console.log('🔍 Finding page component files...');
const pageFiles = findPageComponents(clientPagesDir);

console.log(`\n📄 Found ${pageFiles.length} page component files:`);
pageFiles.forEach(file => console.log(`  - ${file}`));

console.log('\n🔧 Checking and fixing page components...');
pageFiles.forEach(fixPageComponent);

console.log('\n✅ Page component check complete!');

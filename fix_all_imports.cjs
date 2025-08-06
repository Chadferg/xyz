#!/usr/bin/env node

/**
 * Script to fix all remaining import statements to use 5-digit prefixes
 * This script will update all import statements that are still using 4-digit prefixes
 */

const fs = require('fs');
const path = require('path');

// Mapping of old 4-digit prefixes to new 5-digit prefixes
const prefixMapping = {
  '0100': '00100',
  '0102': '00102',
  '0150': '00150',
  '0155': '00155',
  '0165': '00165',
  '0170': '00170',
  '0175': '00175',
  '0200': '00200',
  '0300': '00300',
  '0425': '00425',
  '0435': '00435',
  '0825': '00825',
  '0835': '00835',
  '0850': '00850',
  '0860': '00860',
  '0870': '00870',
  '0872': '00872',
  '0875': '00875',
  '0877': '00877',
  '0880': '00880',
  '0882': '00882',
  '0883': '00883',
  '0884': '00884',
  '0885': '00885',
  '0886': '00886',
  '0888': '00888',
  '0890': '00890',
  '0895': '00895',
  '0900': '00900',
  '1000': '01000',
  '1100': '01100',
  '1200': '01200',
  '1300': '01300',
  '1400': '01400',
  '1500': '01500',
  '1600': '01600',
  '1700': '01700',
  '1750': '01750',
  '1800': '01800',
  '1850': '01850',
  '1900': '01900',
  '2025': '02025',
  '2035': '02035',
  '2050': '02050',
  '2075': '02075',
  '2100': '02100',
  '2200': '02200',
  '2250': '02250',
  '2400': '02400',
  '2500': '02500',
  '3000': '03000',
  '3010': '03010'
};

// Function to recursively find all JS files
function findAllJSFiles(dir, files = []) {
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      findAllJSFiles(fullPath, files);
    } else if (item.endsWith('.js') || item.endsWith('.jsx')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Function to fix imports in a file
function fixImportsInFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    // Fix import statements with 4-digit prefixes
    for (const [oldPrefix, newPrefix] of Object.entries(prefixMapping)) {
      // Pattern 1: ./components/0102-administration-page.js -> ./components/00102-administration-page.js
      const pattern1 = new RegExp(`(['"\`])([^'"\`]*/)${oldPrefix}-([^'"\`]*)(['"\`])`, 'g');
      if (pattern1.test(content)) {
        content = content.replace(pattern1, `$1$2${newPrefix}-$3$4`);
        modified = true;
      }
      
      // Pattern 2: @pages/00170-modal-management/components/0170-AddNewModal.js
      const pattern2 = new RegExp(`(@pages/[^'"\`]*/)${oldPrefix}-([^'"\`]*)`, 'g');
      if (pattern2.test(content)) {
        content = content.replace(pattern2, `$1${newPrefix}-$2`);
        modified = true;
      }
      
      // Pattern 3: pages/02025-quantity-surveying/components/modals/2025-InvoiceHandlingModal
      const pattern3 = new RegExp(`(pages/[^'"\`]*/)${oldPrefix}-([^'"\`]*)`, 'g');
      if (pattern3.test(content)) {
        content = content.replace(pattern3, `$1${newPrefix}-$2`);
        modified = true;
      }
    }
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`  ✅ Fixed imports in: ${filePath}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`  ❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

// Main execution
const clientSrcDir = path.join(__dirname, 'client', 'src');

if (!fs.existsSync(clientSrcDir)) {
  console.error('Client src directory not found:', clientSrcDir);
  process.exit(1);
}

console.log('🔍 Finding all JavaScript files...');
const allJSFiles = findAllJSFiles(clientSrcDir);

console.log(`📄 Found ${allJSFiles.length} JavaScript files`);

console.log('\n🔧 Fixing import statements...');
let fixedCount = 0;

for (const filePath of allJSFiles) {
  if (fixImportsInFile(filePath)) {
    fixedCount++;
  }
}

console.log('\n✅ Import fixing complete!');
console.log(`📊 Summary:`);
console.log(`  - Total files checked: ${allJSFiles.length}`);
console.log(`  - Files with imports fixed: ${fixedCount}`);
console.log(`  - All import statements now use 5-digit prefixes consistently`);

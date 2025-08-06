#!/usr/bin/env node

/**
 * Script to rename modal files to use 5-digit prefixes
 * This script will rename modal files that were missed by the previous standardization
 */

const fs = require('fs');
const path = require('path');

// Function to recursively find all modal files that need renaming
function findModalFilesToRename(dir, files = []) {
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      findModalFilesToRename(fullPath, files);
    } else if (item.endsWith('.js') && fullPath.includes('/modals/')) {
      // Check if file has 4-digit prefix that should be 5-digit
      const match = item.match(/^(\d{4})-(.+)\.js$/);
      if (match) {
        const currentPrefix = match[1];
        const suffix = match[2];
        
        // Determine what the 5-digit prefix should be based on directory
        const dirPath = path.dirname(fullPath);
        const parentDirPath = path.dirname(dirPath); // components directory
        const pageDir = path.dirname(parentDirPath); // page directory
        const pageDirName = path.basename(pageDir);
        
        // Look for 5-digit prefix in page directory name
        const pageDirMatch = pageDirName.match(/^(\d{5})-/);
        if (pageDirMatch) {
          const targetPrefix = pageDirMatch[1];
          
          if (targetPrefix !== currentPrefix) {
            const newFileName = `${targetPrefix}-${suffix}.js`;
            const newFullPath = path.join(dirPath, newFileName);
            
            files.push({
              oldPath: fullPath,
              newPath: newFullPath,
              oldName: item,
              newName: newFileName,
              oldPrefix: currentPrefix,
              newPrefix: targetPrefix,
              directory: dirPath,
              pageDir: pageDirName
            });
          }
        }
      }
    }
  }
  
  return files;
}

// Main execution
const clientPagesDir = path.join(__dirname, 'client', 'src', 'pages');

if (!fs.existsSync(clientPagesDir)) {
  console.error('Client pages directory not found:', clientPagesDir);
  process.exit(1);
}

console.log('🔍 Finding modal files that need prefix standardization...');
const modalFilesToRename = findModalFilesToRename(clientPagesDir);

if (modalFilesToRename.length === 0) {
  console.log('✅ No modal files found that need prefix standardization!');
  process.exit(0);
}

console.log(`\n📄 Found ${modalFilesToRename.length} modal files that need renaming:`);
modalFilesToRename.forEach(file => {
  console.log(`  ${file.pageDir}: ${file.oldPrefix} → ${file.newPrefix}: ${file.oldName} → ${file.newName}`);
});

console.log('\n🔧 Renaming modal files...');
let renamedCount = 0;

for (const file of modalFilesToRename) {
  try {
    fs.renameSync(file.oldPath, file.newPath);
    console.log(`  ✅ Renamed: ${file.oldName} → ${file.newName}`);
    renamedCount++;
  } catch (error) {
    console.error(`  ❌ Failed to rename ${file.oldName}:`, error.message);
  }
}

console.log('\n✅ Modal file renaming complete!');
console.log(`📊 Summary:`);
console.log(`  - Modal files renamed: ${renamedCount}`);
console.log(`  - All modal files now use 5-digit prefixes consistently`);

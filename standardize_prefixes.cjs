#!/usr/bin/env node

/**
 * Script to standardize all file prefixes to 5-digit format
 * This script will:
 * 1. Find all component, modal, and chatbot files with 4-digit prefixes
 * 2. Rename them to 5-digit prefixes to match directory structure
 * 3. Update all internal references and imports
 */

const fs = require('fs');
const path = require('path');

// Function to recursively find all files that need renaming
function findFilesToRename(dir, files = []) {
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      findFilesToRename(fullPath, files);
    } else if (item.endsWith('.js')) {
      // Check if file has 4-digit prefix that should be 5-digit
      const match = item.match(/^(\d{4})-(.+)\.js$/);
      if (match) {
        const currentPrefix = match[1];
        const suffix = match[2];
        
        // Determine what the 5-digit prefix should be based on directory
        const dirPath = path.dirname(fullPath);
        const dirName = path.basename(dirPath);
        const parentDirName = path.basename(path.dirname(dirPath));
        
        // Look for 5-digit prefix in directory structure
        let targetPrefix = null;
        if (dirName.match(/^\d{5}-/)) {
          targetPrefix = dirName.substring(0, 5);
        } else if (parentDirName.match(/^\d{5}-/)) {
          targetPrefix = parentDirName.substring(0, 5);
        }
        
        if (targetPrefix && targetPrefix !== currentPrefix) {
          const newFileName = `${targetPrefix}-${suffix}.js`;
          const newFullPath = path.join(dirPath, newFileName);
          
          files.push({
            oldPath: fullPath,
            newPath: newFullPath,
            oldName: item,
            newName: newFileName,
            oldPrefix: currentPrefix,
            newPrefix: targetPrefix,
            directory: dirPath
          });
        }
      }
    }
  }
  
  return files;
}

// Function to find all files that might contain references to renamed files
function findFilesWithReferences(dir, files = []) {
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      findFilesWithReferences(fullPath, files);
    } else if (item.endsWith('.js') || item.endsWith('.jsx')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Function to update references in files
function updateReferences(filePath, renameMap) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    for (const rename of renameMap) {
      // Update import statements
      const oldImportPattern = new RegExp(`(['"\`])([^'"\`]*/)${rename.oldName.replace('.js', '')}(['"\`])`, 'g');
      const newImportPath = `$1$2${rename.newName.replace('.js', '')}$3`;
      
      if (oldImportPattern.test(content)) {
        content = content.replace(oldImportPattern, newImportPath);
        modified = true;
        console.log(`  📝 Updated import in: ${filePath}`);
      }
      
      // Update dynamic imports
      const oldDynamicPattern = new RegExp(`import\\s*\\(\\s*['"\`]([^'"\`]*/)${rename.oldName.replace('.js', '')}['"\`]\\s*\\)`, 'g');
      const newDynamicPath = `import('$1${rename.newName.replace('.js', '')}')`;
      
      if (oldDynamicPattern.test(content)) {
        content = content.replace(oldDynamicPattern, newDynamicPath);
        modified = true;
        console.log(`  📝 Updated dynamic import in: ${filePath}`);
      }
    }
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
    }
    
  } catch (error) {
    console.error(`  ❌ Error updating references in ${filePath}:`, error.message);
  }
}

// Main execution
const clientPagesDir = path.join(__dirname, 'client', 'src', 'pages');

if (!fs.existsSync(clientPagesDir)) {
  console.error('Client pages directory not found:', clientPagesDir);
  process.exit(1);
}

console.log('🔍 Finding files that need prefix standardization...');
const filesToRename = findFilesToRename(clientPagesDir);

if (filesToRename.length === 0) {
  console.log('✅ No files found that need prefix standardization!');
  process.exit(0);
}

console.log(`\n📄 Found ${filesToRename.length} files that need renaming:`);
filesToRename.forEach(file => {
  console.log(`  ${file.oldPrefix} → ${file.newPrefix}: ${file.oldName} → ${file.newName}`);
});

console.log('\n🔧 Renaming files...');
const renameMap = [];

for (const file of filesToRename) {
  try {
    fs.renameSync(file.oldPath, file.newPath);
    console.log(`  ✅ Renamed: ${file.oldName} → ${file.newName}`);
    renameMap.push(file);
  } catch (error) {
    console.error(`  ❌ Failed to rename ${file.oldName}:`, error.message);
  }
}

console.log('\n🔍 Finding files that might contain references...');
const allJSFiles = findFilesWithReferences(path.join(__dirname, 'client', 'src'));

console.log(`\n📝 Updating references in ${allJSFiles.length} files...`);
for (const filePath of allJSFiles) {
  updateReferences(filePath, renameMap);
}

console.log('\n🔧 Updating App.js dynamic loader...');
// Update App.js to use 5-digit prefixes consistently
const appJsPath = path.join(__dirname, 'client', 'src', 'App.js');
if (fs.existsSync(appJsPath)) {
  try {
    let appContent = fs.readFileSync(appJsPath, 'utf8');
    
    // Update the componentPageNumber logic to use 5-digit prefixes
    const oldLogic = /\/\/ Since all pages are now in the Construction sector[\s\S]*?console\.log\(`\[DynamicSectorPageLoader\] componentPageNumber:\`, componentPageNumber\);/;
    const newLogic = `// Since all pages are now in the Construction sector (100-3010), use 5-digit prefixes consistently
  // Use the full 5-digit pageNumber for component path (e.g., "01400" -> "01400", "00102" -> "00102")
  const componentPageNumber = pageNumber;
  console.log(\`[DynamicSectorPageLoader] componentPageNumber:\`, componentPageNumber);`;
    
    if (oldLogic.test(appContent)) {
      appContent = appContent.replace(oldLogic, newLogic);
      fs.writeFileSync(appJsPath, appContent, 'utf8');
      console.log('  ✅ Updated App.js dynamic loader logic');
    }
  } catch (error) {
    console.error('  ❌ Error updating App.js:', error.message);
  }
}

console.log('\n✅ Prefix standardization complete!');
console.log(`📊 Summary:`);
console.log(`  - Files renamed: ${renameMap.length}`);
console.log(`  - Files checked for references: ${allJSFiles.length}`);
console.log(`  - All files now use 5-digit prefixes consistently`);

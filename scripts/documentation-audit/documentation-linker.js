/**
 * Documentation Linker - Phase 0 Tool
 * Verifies React component paths in documentation files
 * Generates report of broken/missing links
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configuration
const DOCS_DIR = path.join(__dirname, '../../docs');
const COMPONENTS_DIR = path.join(__dirname, '../../client/src');
const REPORT_FILE = path.join(__dirname, '../../reports/00000_documentation-links-report.md');

// Main function
async function verifyDocumentationLinks() {
  try {
    // 1. Scan documentation files
    const docs = await scanDocumentationFiles();
    
    // 2. Extract component references
    const componentRefs = extractComponentReferences(docs);
    
    // 3. Verify component paths
    const verificationResults = await verifyComponentPaths(componentRefs);
    
    // 4. Generate report
    await generateReport(verificationResults);
    
    console.log(`Documentation verification complete. Report saved to ${REPORT_FILE}`);
  } catch (error) {
    console.error('Error verifying documentation links:', error);
    process.exit(1);
  }
}

// Scan all documentation files
async function scanDocumentationFiles() {
  const files = await fs.promises.readdir(DOCS_DIR);
  const markdownFiles = files.filter(file => file.endsWith('.md'));
  
  const docs = [];
  for (const file of markdownFiles) {
    const content = await fs.promises.readFile(path.join(DOCS_DIR, file), 'utf8');
    docs.push({ filename: file, content });
  }
  
  return docs;
}

// Extract component references from docs
function extractComponentReferences(docs) {
  const componentRefs = [];
  const componentPattern = /`([0-9]{5}_[A-Za-z0-9-]+\.js)`/g;
  
  for (const doc of docs) {
    let match;
    while ((match = componentPattern.exec(doc.content)) !== null) {
      componentRefs.push({
        docFile: doc.filename,
        componentRef: match[1]
      });
    }
  }
  
  return componentRefs;
}

// Verify component paths exist
async function verifyComponentPaths(refs) {
  const results = [];
  
  for (const ref of refs) {
    const componentPath = await findComponentFile(ref.componentRef);
    results.push({
      ...ref,
      exists: !!componentPath,
      actualPath: componentPath || 'NOT FOUND'
    });
  }
  
  return results;
}

// Find component file in src directory
async function findComponentFile(componentRef) {
  try {
    const files = await walkDir(COMPONENTS_DIR);
    const searchPattern = new RegExp(componentRef.replace('.js', '\\.js$'));
    
    for (const file of files) {
      if (searchPattern.test(file)) {
        return path.relative(process.cwd(), file);
      }
    }
    return null;
  } catch (error) {
    console.error(`Error searching for component ${componentRef}:`, error);
    return null;
  }
}

// Recursive directory walker
async function walkDir(dir) {
  let files = [];
  const items = await fs.promises.readdir(dir, { withFileTypes: true });
  
  for (const item of items) {
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      files = [...files, ...(await walkDir(fullPath))];
    } else if (item.isFile() && item.name.endsWith('.js')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Generate verification report
async function generateReport(results) {
  const date = new Date().toISOString();
  let reportContent = `# Documentation Link Verification Report\n\n`;
  reportContent += `Generated: ${date}\n\n`;
  
  // Summary stats
  const totalLinks = results.length;
  const validLinks = results.filter(r => r.exists).length;
  const brokenLinks = totalLinks - validLinks;
  
  reportContent += `## Summary\n`;
  reportContent += `- Total component references: ${totalLinks}\n`;
  reportContent += `- Valid references: ${validLinks}\n`;
  reportContent += `- Broken references: ${brokenLinks}\n\n`;
  
  // Broken links details
  if (brokenLinks > 0) {
    reportContent += `## Broken References\n`;
    const broken = results.filter(r => !r.exists);
    
    for (const item of broken) {
      reportContent += `### ${item.docFile}\n`;
      reportContent += `- Referenced component: \`${item.componentRef}\`\n`;
      reportContent += `- Status: ❌ Not found\n\n`;
    }
  }
  
  // All results
  reportContent += `## All References\n`;
  reportContent += `| Document | Component Reference | Status | Actual Path |\n`;
  reportContent += `|----------|---------------------|--------|-------------|\n`;
  
  for (const item of results) {
    const status = item.exists ? '✅ Valid' : '❌ Broken';
    reportContent += `| ${item.docFile} | ${item.componentRef} | ${status} | ${item.actualPath} |\n`;
  }
  
  // Ensure reports directory exists
  await fs.promises.mkdir(path.dirname(REPORT_FILE), { recursive: true });
  await fs.promises.writeFile(REPORT_FILE, reportContent);
}

// Run the verification
verifyDocumentationLinks();

/**
 * Status Checker - Phase 0 Tool
 * Scans documentation for status markers (✅/⚠️/❌)
 * Flags documents missing status indicators
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configuration
const DOCS_DIR = path.join(__dirname, '../../docs');
const REPORT_FILE = path.join(__dirname, '../../reports/00000_documentation-status-report.md');

// Main function
async function checkDocumentationStatus() {
  try {
    // 1. Scan documentation files
    const docs = await scanDocumentationFiles();
    
    // 2. Analyze status markers
    const statusResults = analyzeStatusMarkers(docs);
    
    // 3. Generate report
    await generateStatusReport(statusResults);
    
    console.log(`Status verification complete. Report saved to ${REPORT_FILE}`);
  } catch (error) {
    console.error('Error checking documentation status:', error);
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

// Analyze status markers in docs
function analyzeStatusMarkers(docs) {
  const statusPattern = /(✅|⚠️|❌)/g;
  const results = [];
  
  for (const doc of docs) {
    const statusMarkers = [...doc.content.matchAll(statusPattern)].map(m => m[1]);
    const uniqueStatuses = [...new Set(statusMarkers)];
    
    results.push({
      filename: doc.filename,
      hasStatus: statusMarkers.length > 0,
      statusCount: statusMarkers.length,
      statusTypes: uniqueStatuses,
      missingStatus: statusMarkers.length === 0
    });
  }
  
  return results;
}

// Generate status report
async function generateStatusReport(results) {
  const date = new Date().toISOString();
  let reportContent = `# Documentation Status Report\n\n`;
  reportContent += `Generated: ${date}\n\n`;
  
  // Summary stats
  const totalDocs = results.length;
  const docsWithStatus = results.filter(r => r.hasStatus).length;
  const docsMissingStatus = totalDocs - docsWithStatus;
  
  reportContent += `## Summary\n`;
  reportContent += `- Total documents scanned: ${totalDocs}\n`;
  reportContent += `- Documents with status markers: ${docsWithStatus}\n`;
  reportContent += `- Documents missing status markers: ${docsMissingStatus}\n\n`;
  
  // Documents missing status
  if (docsMissingStatus > 0) {
    reportContent += `## Documents Missing Status Markers\n`;
    const missing = results.filter(r => r.missingStatus);
    
    for (const doc of missing) {
      reportContent += `- ${doc.filename}\n`;
    }
    reportContent += `\n`;
  }
  
  // Status distribution
  reportContent += `## Status Marker Distribution\n`;
  reportContent += `| Document | Status Count | Status Types |\n`;
  reportContent += `|----------|--------------|--------------|\n`;
  
  for (const doc of results) {
    const statusTypes = doc.statusTypes.join(', ') || 'None';
    reportContent += `| ${doc.filename} | ${doc.statusCount} | ${statusTypes} |\n`;
  }
  
  // Ensure reports directory exists
  await fs.promises.mkdir(path.dirname(REPORT_FILE), { recursive: true });
  await fs.promises.writeFile(REPORT_FILE, reportContent);
}

// Run the status check
checkDocumentationStatus();

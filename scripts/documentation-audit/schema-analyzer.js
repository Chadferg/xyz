/**
 * Schema Analyzer - Phase 0 Tool
 * Verifies documentation follows standard schema patterns
 * Checks for required sections and structure
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configuration
const DOCS_DIR = path.join(__dirname, '../../docs');
const REPORT_FILE = path.join(__dirname, '../../reports/00000_documentation-schema-report.md');

// Standard schema requirements
const REQUIRED_SECTIONS = [
  { pattern: /^#\s.*/, description: "Main title (H1)" },
  { pattern: /^##\sOverview/, description: "Overview section (H2)" },
  { pattern: /^##\sRequirements/, description: "Requirements section (H2)" },
  { pattern: /^##\sImplementation/, description: "Implementation section (H2)" },
  { pattern: /^##\sStatus/, description: "Status section (H2)" }
];

// 5-digit prefix pattern
const FIVE_DIGIT_PREFIX_PATTERN = /^\d{5}_/;

// Main function
async function analyzeDocumentationSchema() {
  try {
    // 1. Scan documentation files
    const docs = await scanDocumentationFiles();
    
    // 2. Analyze schema compliance
    const analysisResults = analyzeSchemaCompliance(docs);
    
    // 3. Generate report
    await generateSchemaReport(analysisResults);
    
    console.log(`Schema analysis complete. Report saved to ${REPORT_FILE}`);
  } catch (error) {
    console.error('Error analyzing documentation schema:', error);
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

// Analyze schema compliance
function analyzeSchemaCompliance(docs) {
  const results = [];
  
  for (const doc of docs) {
    const lines = doc.content.split('\n');
    const sectionFindings = [];
    
    // Check for each required section
    for (const section of REQUIRED_SECTIONS) {
      const hasSection = lines.some(line => section.pattern.test(line));
      sectionFindings.push({
        section: section.description,
        present: hasSection
      });
    }
    
    // Calculate compliance score
    const presentCount = sectionFindings.filter(f => f.present).length;
    const complianceScore = Math.round((presentCount / REQUIRED_SECTIONS.length) * 100);
    
    const hasValidPrefix = FIVE_DIGIT_PREFIX_PATTERN.test(doc.filename);
    
    results.push({
      filename: doc.filename,
      sections: sectionFindings,
      complianceScore,
      missingSections: sectionFindings.filter(f => !f.present).map(f => f.section),
      hasValidPrefix
    });
  }
  
  return results;
}

// Generate schema report
async function generateSchemaReport(results) {
  const date = new Date().toISOString();
  let reportContent = `# Documentation Schema Compliance Report\n\n`;
  reportContent += `Generated: ${date}\n\n`;
  
  // Summary stats
  const totalDocs = results.length;
  const avgCompliance = results.reduce((sum, r) => sum + r.complianceScore, 0) / totalDocs;
  const validPrefixCount = results.filter(r => r.hasValidPrefix).length;
  
  reportContent += `## Summary\n`;
  reportContent += `- Total documents analyzed: ${totalDocs}\n`;
  reportContent += `- Average compliance score: ${avgCompliance.toFixed(1)}%\n`;
  reportContent += `- Documents with valid 5-digit prefix: ${validPrefixCount}/${totalDocs} (${Math.round((validPrefixCount/totalDocs)*100)}%)\n\n`;
  
  // Compliance distribution
  reportContent += `## Compliance Distribution\n`;
  reportContent += `| Document | Compliance Score | Missing Sections |\n`;
  reportContent += `|----------|------------------|------------------|\n`;
  
  for (const doc of results) {
    const missing = doc.missingSections.join(', ') || 'None';
    reportContent += `| ${doc.filename} | ${doc.complianceScore}% | ${missing} |\n`;
  }
  
  // Files missing 5-digit prefix
  const filesWithoutPrefix = results.filter(r => !r.hasValidPrefix);
  if (filesWithoutPrefix.length > 0) {
    reportContent += `\n## Files Missing 5-Digit Prefix\n`;
    reportContent += `The following documentation files are missing the required 5-digit prefix:\n\n`;
    for (const doc of filesWithoutPrefix) {
      reportContent += `- ${doc.filename}\n`;
    }
    reportContent += `\nAll documentation files should follow the pattern: \`XXXXX_FILENAME.md\` where XXXXX is a 5-digit number.\n\n`;
  }

  // Most common missing sections
  const allMissing = results.flatMap(r => r.missingSections);
  const missingCounts = allMissing.reduce((acc, section) => {
    acc[section] = (acc[section] || 0) + 1;
    return acc;
  }, {});

  if (Object.keys(missingCounts).length > 0) {
    reportContent += `\n## Most Common Missing Sections\n`;
    for (const [section, count] of Object.entries(missingCounts)) {
      reportContent += `- ${section}: ${count} documents\n`;
    }
  }
  
  // Ensure reports directory exists
  await fs.promises.mkdir(path.dirname(REPORT_FILE), { recursive: true });
  await fs.promises.writeFile(REPORT_FILE, reportContent);
}

// Run the schema analysis
analyzeDocumentationSchema();

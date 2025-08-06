import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configuration
const DOCS_DIR = path.join(__dirname, '../../docs');
const MAPPING_FILE = path.join(__dirname, 'prefix-mapping.json');
const MIGRATION_LOG = path.join(__dirname, '../../reports/00000_documentation-prefix-migration.log');

// Load prefix mapping
const mapping = JSON.parse(fs.readFileSync(MAPPING_FILE, 'utf8'));

async function migratePrefixes() {
  try {
    const files = fs.readdirSync(DOCS_DIR);
    const markdownFiles = files.filter(file => file.endsWith('.md'));
    const logContent = [];
    
    for (const file of markdownFiles) {
      // Skip files that already have correct prefix
      if (/^\d{4,5}_/.test(file)) continue;

      // Check specific mappings first
      const newName = mapping.specific_mappings[file] || 
        determinePrefixFromContent(file);

      if (newName && newName !== file) {
        const oldPath = path.join(DOCS_DIR, file);
        const newPath = path.join(DOCS_DIR, newName);
        
        fs.renameSync(oldPath, newPath);
        logContent.push(`Renamed: ${file} -> ${newName}`);
      }
    }

    // Write migration log
    fs.writeFileSync(MIGRATION_LOG, logContent.join('\n'));
    console.log(`Prefix migration complete. Log saved to ${MIGRATION_LOG}`);

  } catch (error) {
    console.error('Error during prefix migration:', error);
    process.exit(1);
  }
}

function determinePrefixFromContent(filename) {
  const content = fs.readFileSync(path.join(DOCS_DIR, filename), 'utf8');
  
  // Simple content analysis to determine prefix
  if (content.includes('accordion')) return `0950_${filename}`;
  if (content.includes('vector') || content.includes('embedding')) 
    return `1350_${filename}`;
  if (content.includes('security')) return `0400_${filename}`;
  
  // Default to 0000 prefix if can't determine
  return `0000_${filename}`; 
}

migratePrefixes();

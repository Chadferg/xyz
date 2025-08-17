#!/usr/bin/env node

/**
 * SQL File Organizer
 * Analyzes and organizes all SQL files in the project into appropriate directories
 */

const fs = require('fs');
const path = require('path');

// Get all .sql files in project root
function getAllSqlFiles() {
  return fs.readdirSync('.')
    .filter(file => file.endsWith('.sql'))
    .map(file => {
      const content = fs.readFileSync(file, 'utf8');
      return {
        filename: file,
        content: content,
        size: fs.statSync(file).size,
        modified: fs.statSync(file).mtime
      };
    });
}

// Analyze SQL file content to determine category
function categorizeFile(file) {
  const { filename, content } = file;
  const contentLower = content.toLowerCase();
  const filenameLower = filename.toLowerCase();
  
  // Table Creation Scripts
  if (filenameLower.includes('create-') && 
      (contentLower.includes('create table') || 
       contentLower.includes('create extension') ||
       contentLower.includes('create schema'))) {
    return {
      category: 'tables',
      subcategory: 'table_creation',
      purpose: extractTablePurpose(filename, content)
    };
  }
  
  // Test Data Scripts
  if (filenameLower.includes('test') || 
      filenameLower.includes('populate') || 
      filenameLower.includes('setup') ||
      contentLower.includes('insert into') && contentLower.includes('test')) {
    return {
      category: 'test_data',
      subcategory: 'data_population',
      purpose: extractDataPurpose(filename, content)
    };
  }
  
  // Schema Modifications/Migrations
  if (filenameLower.includes('add-') || 
      filenameLower.includes('alter') || 
      filenameLower.includes('fix-') || 
      filenameLower.includes('update-') ||
      filenameLower.includes('convert-') ||
      contentLower.includes('alter table') || 
      contentLower.includes('add column') ||
      contentLower.includes('update ')) {
    return {
      category: 'migrations',
      subcategory: 'schema_modification',
      purpose: extractMigrationPurpose(filename, content)
    };
  }
  
  // Cleanup/Maintenance Scripts
  if (filenameLower.includes('cleanup') || 
      filenameLower.includes('clear') || 
      filenameLower.includes('comprehensive') ||
      contentLower.includes('delete from') || 
      contentLower.includes('drop table')) {
    return {
      category: 'migrations',
      subcategory: 'maintenance',
      purpose: extractMaintenancePurpose(filename, content)
    };
  }
  
  // Analysis/Check Scripts
  if (filenameLower.includes('check-') || 
      filenameLower.includes('analyze') || 
      filenameLower.includes('investigate')) {
    return {
      category: 'archive',
      subcategory: 'analysis_scripts',
      purpose: extractAnalysisPurpose(filename, content)
    };
  }
  
  // Default categorization
  return {
    category: 'archive',
    subcategory: 'uncategorized',
    purpose: 'Unknown purpose - requires manual review'
  };
}

function extractTablePurpose(filename, content) {
  if (filename.includes('travel')) return 'Travel management tables';
  if (filename.includes('accordion')) return 'Accordion/UI component tables';
  if (filename.includes('organization')) return 'Organization management tables';
  if (filename.includes('commercial')) return 'Commercial section tables';
  if (filename.includes('director')) return 'Director/leadership tables';
  if (filename.includes('candidate')) return 'Candidate evaluation tables';
  return 'Database table creation';
}

function extractDataPurpose(filename, content) {
  if (filename.includes('travel')) return 'Travel test data population';
  return 'Test data population';
}

function extractMigrationPurpose(filename, content) {
  if (filename.includes('organization-id')) return 'Organization ID column addition';
  if (filename.includes('travel')) return 'Travel system fixes';
  if (filename.includes('page-precedence')) return 'Page precedence system';
  if (filename.includes('sector')) return 'Sector naming updates';
  return 'Schema modification';
}

function extractMaintenancePurpose(filename, content) {
  if (filename.includes('chatbots')) return 'Chatbot cleanup';
  if (filename.includes('organisation')) return 'Organization data fixes';
  return 'Database maintenance';
}

function extractAnalysisPurpose(filename, content) {
  if (filename.includes('projects')) return 'Project structure analysis';
  return 'Database analysis';
}

// Identify potential duplicates/versions
function identifyDuplicates(files) {
  const groups = {};
  const duplicates = [];
  
  files.forEach(file => {
    // Extract base name without version suffixes
    let baseName = file.filename
      .replace(/-fixed\.sql$/, '.sql')
      .replace(/-corrected\.sql$/, '.sql')
      .replace(/-final\.sql$/, '.sql')
      .replace(/-safe\.sql$/, '.sql')
      .replace(/-clean\.sql$/, '.sql')
      .replace(/-enhanced\.sql$/, '.sql');
    
    if (!groups[baseName]) {
      groups[baseName] = [];
    }
    groups[baseName].push(file);
  });
  
  // Find groups with multiple files
  Object.entries(groups).forEach(([baseName, groupFiles]) => {
    if (groupFiles.length > 1) {
      // Sort by modification date, newest first
      groupFiles.sort((a, b) => b.modified - a.modified);
      duplicates.push({
        baseName: baseName,
        files: groupFiles,
        recommended_keep: groupFiles[0].filename,
        recommended_archive: groupFiles.slice(1).map(f => f.filename)
      });
    }
  });
  
  return duplicates;
}

// Generate organization plan
function generateOrganizationPlan(files) {
  console.log('🔍 Analyzing SQL Files...\n');
  
  const categorized = files.map(file => ({
    ...file,
    ...categorizeFile(file)
  }));
  
  const duplicates = identifyDuplicates(files);
  
  // Group by category
  const byCategory = categorized.reduce((acc, file) => {
    if (!acc[file.category]) acc[file.category] = [];
    acc[file.category].push(file);
    return acc;
  }, {});
  
  console.log('📊 CATEGORIZATION RESULTS');
  console.log('=========================');
  console.log(`Total SQL files found: ${files.length}\n`);
  
  Object.entries(byCategory).forEach(([category, files]) => {
    console.log(`📁 ${category.toUpperCase()} (${files.length} files)`);
    files.forEach(file => {
      console.log(`   ${file.filename.padEnd(40)} - ${file.purpose}`);
    });
    console.log();
  });
  
  if (duplicates.length > 0) {
    console.log('🔄 DUPLICATE/VERSION GROUPS');
    console.log('============================');
    duplicates.forEach(group => {
      console.log(`📦 ${group.baseName}`);
      console.log(`   ✅ Keep: ${group.recommended_keep}`);
      group.recommended_archive.forEach(filename => {
        console.log(`   📦 Archive: ${filename}`);
      });
      console.log();
    });
  }
  
  return {
    categorized,
    duplicates,
    byCategory
  };
}

// Execute organization
function executeOrganization(analysis, dryRun = true) {
  const { categorized, duplicates } = analysis;
  
  console.log(`${dryRun ? '🧪 DRY RUN' : '🚀 EXECUTING'} - File Organization`);
  console.log('===============================================\n');
  
  // Create directories
  ['sql/tables', 'sql/test_data', 'sql/migrations', 'sql/archive'].forEach(dir => {
    if (!dryRun) {
      fs.mkdirSync(dir, { recursive: true });
    }
    console.log(`📁 ${dryRun ? 'Would create' : 'Created'} directory: ${dir}`);
  });
  
  // Move files
  categorized.forEach(file => {
    const targetDir = `sql/${file.category}`;
    const targetPath = path.join(targetDir, file.filename);
    
    if (!dryRun) {
      fs.renameSync(file.filename, targetPath);
    }
    console.log(`📄 ${dryRun ? 'Would move' : 'Moved'} ${file.filename} → ${targetPath}`);
  });
  
  // Archive duplicates
  duplicates.forEach(group => {
    group.recommended_archive.forEach(filename => {
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const targetPath = `sql/archive/${filename.replace('.sql', `-archived-${timestamp}.sql`)}`;
      
      if (!dryRun) {
        fs.renameSync(filename, targetPath);
      }
      console.log(`📦 ${dryRun ? 'Would archive' : 'Archived'} ${filename} → ${targetPath}`);
    });
  });
  
  console.log('\n✅ Organization complete!');
}

// Main execution
if (require.main === module) {
  const sqlFiles = getAllSqlFiles();
  if (sqlFiles.length === 0) {
    console.log('No SQL files found in current directory.');
    process.exit(0);
  }
  
  const analysis = generateOrganizationPlan(sqlFiles);
  
  console.log('\n❓ NEXT STEPS');
  console.log('=============');
  console.log('This was a dry run. To execute the organization:');
  console.log('1. Review the categorization above');
  console.log('2. Run: node sql-file-organizer.cjs --execute');
  console.log('3. Or continue with dry run: node sql-file-organizer.cjs --dry-run');
  
  // Check for command line arguments
  if (process.argv.includes('--execute')) {
    console.log('\n⚠️  EXECUTING ORGANIZATION...');
    executeOrganization(analysis, false);
  }
}

module.exports = { getAllSqlFiles, categorizeFile, generateOrganizationPlan };

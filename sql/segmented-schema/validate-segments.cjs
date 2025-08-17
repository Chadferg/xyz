#!/usr/bin/env node

/**
 * Validate table segmentation completeness using current-supabase-schema.json
 * This script checks that all tables are properly categorized across segments
 */

const fs = require('fs');
const path = require('path');

// Load the current schema
function loadSchema() {
  const schemaPath = path.join(__dirname, '../../current-supabase-schema.json');
  if (!fs.existsSync(schemaPath)) {
    console.error('❌ Schema file not found:', schemaPath);
    process.exit(1);
  }
  
  const schemaData = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
  return schemaData.tables || [];
}

// Segmentation logic
function categorizeTable(tableName) {
  const segments = [];
  
  // A-Series Tables (000000-001000)
  if (tableName.match(/^a_(0*[0-9]{1,3}|1000)_/)) {
    segments.push('a_000000-001000');
    return segments; // Return early to avoid duplicates
  }
  
  // A-Series Tables (001001+)
  if (tableName.match(/^a_(0*[1-9][0-9]{3,})_/)) {
    segments.push('a_001001-plus');
    return segments; // Return early to avoid duplicates
  }
  
  // A-Other Series Tables (non-numeric patterns)
  if (tableName.match(/^a[^_]/) || (tableName.match(/^a_/) && !tableName.match(/^a_(0*[0-9]+)_/))) {
    segments.push('a-other-series');
    return segments;
  }
  
  // Underscore Series Tables
  if (tableName.match(/^_/)) {
    segments.push('underscore-series');
    return segments;
  }
  
  // System/Auth Tables (check before other patterns)
  if (tableName.includes('auth.') || 
      tableName.includes('pgsodium.') || 
      tableName.includes('net.') ||
      tableName.includes('_relay_') ||
      tableName.includes('_sso_') ||
      tableName.includes('_mfa_') ||
      tableName.includes('_sessions_')) {
    segments.push('system');
    return segments;
  }
  
  // B-M Series Tables
  if (tableName.match(/^[b-mB-M]/)) {
    segments.push('b-m-series');
    return segments;
  }
  
  // N-Z Series Tables
  if (tableName.match(/^[n-zN-Z]/)) {
    segments.push('n-z-series');
    return segments;
  }
  
  return segments;
}

// Main validation function
function validateSegmentation() {
  console.log('🔍 Validating table segmentation completeness...\n');
  
  const tables = loadSchema();
  const totalTables = tables.length;
  
  const segmentCounts = {
    'a_000000-001000': 0,
    'a_001001-plus': 0,
    'a-other-series': 0,
    'b-m-series': 0,
    'n-z-series': 0,
    'underscore-series': 0,
    'system': 0
  };
  
  const uncategorizedTables = [];
  const duplicateTables = [];
  const segmentSamples = {
    'a_000000-001000': [],
    'a_001001-plus': [],
    'a-other-series': [],
    'b-m-series': [],
    'n-z-series': [],
    'underscore-series': [],
    'system': []
  };
  
  // Process each table
  tables.forEach(table => {
    const tableName = table.table_name;
    const segments = categorizeTable(tableName);
    
    if (segments.length === 0) {
      uncategorizedTables.push(tableName);
    } else if (segments.length > 1) {
      duplicateTables.push({
        table_name: tableName,
        segments: segments
      });
    }
    
    segments.forEach(segment => {
      segmentCounts[segment]++;
      if (segmentSamples[segment].length < 5) {
        segmentSamples[segment].push(tableName);
      }
    });
  });
  
  const categorizedCount = Object.values(segmentCounts).reduce((sum, count) => sum + count, 0);
  const completenessPercentage = totalTables > 0 ? ((categorizedCount / totalTables) * 100).toFixed(2) : 0;
  
  // Display results
  console.log('📊 VALIDATION RESULTS');
  console.log('=====================');
  console.log(`Total tables: ${totalTables}`);
  console.log(`Categorized tables: ${categorizedCount}`);
  console.log(`Completeness: ${completenessPercentage}%\n`);
  
  console.log('📋 SEGMENT BREAKDOWN');
  console.log('====================');
  Object.entries(segmentCounts).forEach(([segment, count]) => {
    console.log(`${segment.padEnd(20)} ${count.toString().padStart(4)} tables`);
    if (segmentSamples[segment].length > 0) {
      console.log(`   Sample: ${segmentSamples[segment].join(', ')}`);
    }
    console.log();
  });
  
  if (uncategorizedTables.length > 0) {
    console.log('⚠️  UNCATEGORIZED TABLES');
    console.log('========================');
    uncategorizedTables.forEach(table => {
      console.log(`   ${table}`);
    });
    console.log();
  }
  
  if (duplicateTables.length > 0) {
    console.log('🔄 DUPLICATE CATEGORIZATIONS');
    console.log('============================');
    duplicateTables.forEach(item => {
      console.log(`   ${item.table_name} -> ${item.segments.join(', ')}`);
    });
    console.log();
  }
  
  // Summary
  if (completenessPercentage == 100 && duplicateTables.length === 0) {
    console.log('✅ Perfect segmentation! All tables categorized exactly once.');
  } else {
    console.log('⚠️  Issues found in segmentation. Review uncategorized/duplicate tables.');
  }
  
  return {
    totalTables,
    categorizedCount,
    completenessPercentage,
    segmentCounts,
    uncategorizedTables,
    duplicateTables,
    segmentSamples
  };
}

// Run validation if called directly
if (require.main === module) {
  validateSegmentation();
}

module.exports = { validateSegmentation, categorizeTable };

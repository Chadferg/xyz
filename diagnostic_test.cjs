#!/usr/bin/env node

/**
 * DIAGNOSTIC TEST FOR ENHANCED PROMPT APPLICATION
 * Tests database connectivity, prompt status, and document retrieval
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Load .env file FIRST before using environment variables
require('dotenv').config();

// Database connection setup (same as server)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('supabase') ? { rejectUnauthorized: false } : undefined,
});

async function testDatabaseConnection() {
  console.log('🔍 TESTING DATABASE CONNECTION...\n');

  try {
    await pool.query('SELECT 1');
    console.log('✅ Database connection: SUCCESS\n');
    return true;
  } catch (error) {
    console.error('❌ Database connection: FAILED');
    console.error('Error:', error.message, '\n');
    return false;
  }
}

async function testEnhancedPrompt() {
  console.log('🎯 TESTING ENHANCED PROMPT STATUS...\n');

  try {
    const result = await pool.query(`
      SELECT
        id,
        name,
        LEFT(content, 200) as content_preview,
        content LIKE '%ENHANCED_PROMPT_ACTIVE_v4.1_TESTING_MODE%' as has_marker1,
        content LIKE '%VERBATIM_CLAUSE_ACTIVE%' as has_marker2,
        content LIKE '%ENTITLEMENT_SUBSTANTIATION_ACTIVE%' as has_marker3,
        updated_at
      FROM prompts
      WHERE id = '550e8400-e29b-41d4-a716-446655440000'
    `);

    if (result.rows.length > 0) {
      const row = result.rows[0];
      console.log('📋 CURRENT PROMPT STATUS:');
      console.log(`   ID: ${row.id}`);
      console.log(`   Name: ${row.name}`);
      console.log(`   Updated: ${row.updated_at}`);
      console.log(`   Has enhanced markers:`);
      console.log(`   - Testing Mode: ${row.has_marker1 ? '✅' : '❌'}`);
      console.log(`   - Verbatim Clauses: ${row.has_marker2 ? '✅' : '❌'}`);
      console.log(`   - Substantiation: ${row.has_marker3 ? '✅' : '❌'}`);

      if (row.has_marker1 && row.has_marker2 && row.has_marker3) {
        console.log('\n✅ ENHANCED PROMPT: FULLY ACTIVE\n');
        return true;
      } else {
        console.log('\n⚠️  ENHANCED PROMPT: PARTIALLY OR NOT ACTIVE');
        console.log('💡 Try running the testable_enhanced_prompt.sql in Supabase\n');
        return false;
      }
    } else {
      console.log('❌ PROMPT: NOT FOUND IN DATABASE');
      console.log('💡 The target prompt ID does not exist\n');
      return false;
    }
  } catch (error) {
    console.error('❌ Error checking prompt:', error.message);
    return false;
  }
}

async function testDocumentTables() {
  console.log('📚 TESTING DOCUMENT TABLES...\n');

  try {
    // Test prompts table
    const promptsResult = await pool.query('SELECT COUNT(*) as count FROM prompts');
    console.log(`📋 Prompts table: ${promptsResult.rows[0].count} records`);

    // Test for document_references table
    try {
      const docRefsResult = await pool.query('SELECT COUNT(*) as count FROM document_references');
      console.log(`📄 Document references table: ${docRefsResult.rows[0].count} records`);
    } catch (error) {
      console.log('❌ Document references table: DOES NOT EXIST');
      console.log('💡 Need to create document metadata extraction tables\n');
    }

    // Test for document_types table
    try {
      const docTypesResult = await pool.query('SELECT COUNT(*) as count FROM document_types');
      console.log(`🏷️  Document types table: ${docTypesResult.rows[0].count} records`);
    } catch (error) {
      console.log('❌ Document types table: DOES NOT EXIST');
    }

    console.log('');
    return true;
  } catch (error) {
    console.error('❌ Error checking tables:', error.message);
    return false;
  }
}

async function testAgentConnection() {
  console.log('🤖 TESTING AGENT CONNECTIVITY...\n');

  // Try to simulate agent document retrieval
  try {
    const testQueries = [
      'SELECT COUNT(*) as count FROM prompts WHERE name LIKE \'%Correspondence%\'',
      'SELECT COUNT(*) as count FROM prompts WHERE content LIKE \'%contractual%\''
    ];

    for (const query of testQueries) {
      const result = await pool.query(query);
      console.log(`   ✅ Query: ${result.rows[0].count} matches`);
    }

    console.log('✅ Agent connectivity test: PASSED\n');
    return true;
  } catch (error) {
    console.error('❌ Agent connectivity test: FAILED');
    console.error('Error:', error.message, '\n');
    return false;
  }
}

async function checkServerStatus() {
  console.log('🖥️  CHECKING SERVER STATUS...\n');

  // Check if server is running
  try {
    const { execSync } = require('child_process');
    let processes;

    try {
      processes = execSync('ps aux | grep -E "(node|serve)" | grep -v grep').toString();
    } catch (e) {
      processes = '';
    }

    if (processes.includes('server/app.js') || processes.includes('build_and_serve')) {
      console.log('✅ Construct AI server: DETECTED RUNNING');
    } else {
      console.log('⚠️  Construct AI server: NOT DETECTED');
      console.log('💡 Recommendation: Run ./build_and_serve.sh if not already running');
    }

    console.log('   Detected processes:');
    if (processes) {
      processes.split('\n').filter(p => p.includes('node') || p.includes('serve')).forEach(p => {
        console.log(`   - ${p.split(/\s+/).slice(10).join(' ')}`);
      });
    }
  } catch (error) {
    console.log('⚠️  Server detection: FAILED');
    console.error('Error checking processes:', error.message);
  }

  console.log('');
}

async function checkDocumentRetrieval() {
  console.log('📄 TESTING DOCUMENT RETRIEVAL MECHANISM...\n');

  // Test if agent can find documents
  try {
    // Try to simulate agent document search
    const testDocuments = [
      { type: 'variation', refs: ['VI-003', 'VO-12', 'VAR-001'] },
      { type: 'technical', refs: ['DWG-STR-FD-012-Rev-B', 'CCTR-DHBEP-Phase1'] },
      { type: 'correspondence', refs: ['BB/DHBEP/C001', 'UIC/DHBEP/E002'] },
      { type: 'clause', refs: ['Clause 5', 'Clause 3.1', 'SoW Clause 2.1.1'] }
    ];

    let totalFound = 0;

    for (const docCategory of testDocuments) {
      console.log(`🔍 Searching for ${docCategory.type.toUpperCase()} documents:`);

      for (const ref of docCategory.refs) {
        // Simulate the document search queries used by the agent
        const found = await simulateDocumentSearch(ref, docCategory.type);
        totalFound += found ? 1 : 0;

        console.log(`   ${ref}: ${found ? '✅ FOUND' : '❌ NOT FOUND'}`);
      }
      console.log('');
    }

    console.log(`📊 DOCUMENT RETRIEVAL SUMMARY:`);
    console.log(`   Documents found: ${totalFound}/12 tested references`);
    console.log(`   Retrieval mechanism: ${totalFound > 0 ? '✅ PARTIALLY WORKING' : '❌ NOT WORKING'}`);

    if (totalFound === 0) {
      console.log('\n🔧 RECOMMENDATIONS:');
      console.log('   1. Ensure document metadata extraction SQL has been run');
      console.log('   2. Check that document_references table is populated');
      console.log('   3. Verify agent can connect to correct database tables');
      console.log('   4. Review agent documentation search implementation');
    }

    console.log('\n✅ Document Retrieval Test Complete\n');
    return totalFound > 0;

  } catch (error) {
    console.error('❌ Document retrieval test: FAILED');
    console.error('Error:', error.message, '\n');
    return false;
  }
}

async function simulateDocumentSearch(identifier, docType) {
  try {
    // Try to search in existing tables first
    if (docType === 'variations' || docType === 'technical' || docType === 'correspondence' || docType === 'clauses') {
      // Check document_references if it exists
      try {
        const result = await pool.query(`
          SELECT COUNT(*) as count FROM document_references
          WHERE identifier ILIKE $1 OR title ILIKE $1
        `, [`%${identifier}%`]);

        if (result.rows[0].count > 0) return true;
      } catch (e) {
        // document_references table doesn't exist yet
      }
    }

    // Fallback: generic search in any textual fields
    const textSearch = `
      SELECT COUNT(*) as count FROM (
        SELECT content FROM prompts WHERE content ILIKE $1
        UNION ALL
        SELECT content::text FROM prompts WHERE content::text ILIKE $1
      ) searches
    `;

    const result = await pool.query(textSearch, [`%${identifier}%`]);
    return result.rows[0].count > 0;

  } catch (error) {
    return false;
  }
}

async function runFullDiagnostic() {
  console.log('🔧 ENHANCED PROMPT DIAGNOSTIC SUITE');
  console.log('====================================\n');

  // Load .env file
  require('dotenv').config();

  if (!process.env.DATABASE_URL) {
    console.error('❌ ERROR: DATABASE_URL not found in .env file');
    console.log('💡 Please ensure .env file exists with DATABASE_URL\n');
    process.exit(1);
  }

  let testsPassed = 0;
  let totalTests = 0;

  // Test functions and their weights
  const testFunctions = [
    { func: testDatabaseConnection, name: 'Database Connection', weight: 1 },
    { func: testEnhancedPrompt, name: 'Enhanced Prompt Status', weight: 1 },
    { func: testDocumentTables, name: 'Document Tables', weight: 1 },
    { func: testAgentConnection, name: 'Agent Connectivity', weight: 1 },
    { func: checkServerStatus, name: 'Server Status', weight: 0.5 },
    { func: checkDocumentRetrieval, name: 'Document Retrieval', weight: 0.5 }
  ];

  for (const test of testFunctions) {
    console.log(`🧪 RUNNING TEST: ${test.name}`);
    const result = await test.func();
    testsPassed += result ? test.weight : 0;
    totalTests += test.weight;
  }

  // Summary
  console.log('🎯 DIAGNOSTIC SUMMARY');
  console.log('====================');
  console.log(`Score: ${Math.round(testsPassed * 100 / totalTests)}% (${testsPassed}/${totalTests})`);

  if (testsPassed >= totalTests * 0.8) {
    console.log('✅ STATUS: MOSTLY HEALTHY');
    console.log('💡 Minor issues detected but core functionality should work');
  } else if (testsPassed >= totalTests * 0.5) {
    console.log('⚠️  STATUS: SOME ISSUES DETECTED');
    console.log('💡 Several components may need attention');
  } else {
    console.log('❌ STATUS: MAJOR ISSUES DETECTED');
    console.log('💡 Significant problems prevent proper operation');
  }

  await pool.end();

  // Action recommendations
  console.log('\n🎯 RECOMMENDED NEXT STEPS:');
  console.log('1. Address any FAILED tests above');
  console.log('2. Apply enhanced prompt SQL if not active');
  console.log('3. Test correspondence analysis to verify markers appear');
  console.log('4. Enable document retrieval tables if missing');
  console.log('5. Verify agent can access document content');

  process.exit(testsPassed >= totalTests * 0.7 ? 0 : 1);
}

// Handle errors gracefully
process.on('unhandledRejection', (error) => {
  console.error('💥 Unhandled rejection:', error.message);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught exception:', error.message);
  process.exit(1);
});

// Run if called directly
if (require.main === module) {
  runFullDiagnostic().catch((error) => {
    console.error('💥 Diagnostic failed:', error.message);
    process.exit(1);
  });
}

module.exports = { runFullDiagnostic };

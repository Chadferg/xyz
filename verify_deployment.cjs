#!/usr/bin/env node

/**
 * VERIFY TEMPLATE WORKFLOW DEPLOYMENT
 * Check if the enhancement scripts were successful
 */

const { Pool } = require('pg');
require('dotenv').config();

console.log('🔍 VERIFYING TEMPLATE WORKFLOW DEPLOYMENT');
console.log('========================================\n');

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('❌ MISSING: DATABASE_URL in .env file');
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false }
});

async function checkTableExists(tableName) {
  try {
    const result = await pool.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_name = $1
        AND table_schema = 'public'
      )
    `, [tableName]);
    return result.rows[0].exists;
  } catch (error) {
    console.error(`Error checking ${tableName}:`, error.message);
    return false;
  }
}

async function getTableCount(tableName) {
  try {
    const result = await pool.query(`SELECT COUNT(*) as count FROM ${tableName}`);
    return result.rows[0].count;
  } catch (error) {
    console.error(`Error counting ${tableName}:`, error.message);
    return 0;
  }
}

async function verifyDeployment() {
  try {
    console.log('🔗 Connecting to database...');
    await pool.query('SELECT 1'); // Test connection
    console.log('✅ Database connection successful\n');

    // Check for new workflow tables
    console.log('📋 CHECKING WORKFLOW TABLES:');

    const workflowTables = {
      'template_customization_rules': 'Template auto-population rules',
      'template_deployments': 'Deployment tracking',
      'agents_tracking': 'AI agent management',
      'agent_template_integrations': 'AI template connections',
      'project_templates': 'Project-template linking'
    };

    let allTablesExist = true;
    for (const [tableName, description] of Object.entries(workflowTables)) {
      const exists = await checkTableExists(tableName);
      const count = exists ? await getTableCount(tableName) : 0;
      const status = exists ? '✅' : '❌';
      console.log(`${status} ${tableName} - ${description}: ${count} records`);
      if (!exists) allTablesExist = false;
    }

    // Check if projects table was enhanced
    console.log('\n🏗️  CHECKING ENHANCED TABLES:');

    const enhancedChecks = [
      { table: 'projects', column: 'project_number' },
      { table: 'projects', column: 'site_location' },
      { table: 'projects', column: 'delivery_date' },
      { table: 'projects', column: 'workflow_status' },
      { table: 'form_templates', column: 'status' },
      { table: 'form_templates', column: 'is_active' },
      { table: 'project_templates', column: 'form_template_id' },
      { table: 'project_templates', column: 'customized_content' },
    ];

    for (const check of enhancedChecks) {
      try {
        const result = await pool.query(`
          SELECT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name = $1
            AND column_name = $2
            AND table_schema = 'public'
          ) as has_column
        `, [check.table, check.column]);

        const hasColumn = result.rows[0].has_column;
        const status = hasColumn ? '✅' : '❌';
        console.log(`${status} ${check.table} has ${check.column} column`);
      } catch (error) {
        console.log(`❌ ${check.table}.${check.column} - Error: ${error.message.split('\n')[0]}`);
      }
    }

    // Summary
    console.log('\n📊 DEPLOYMENT SUMMARY:');
    if (allTablesExist) {
      console.log('🎉 SUCCESS! All workflow tables exist and are ready!');
      console.log('');
      console.log('🚀 READY FOR PRODUCTION USE:');
      console.log('   🗄️  Template Auto-Population: Configure rules in template_customization_rules');
      console.log('   📋 Project Integration: Link templates via project_templates table');
      console.log('   🤖 AI Features: Enable agents through agent_template_integrations');
      console.log('   📊 Audit Trails: Track deployments in template_deployments table');
    } else {
      console.log('⚠️  PARTIAL: Some workflow tables missing - check deployment logs');
    }

  } catch (error) {
    console.error('💥 Verification failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run verification
verifyDeployment();

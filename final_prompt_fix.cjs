#!/usr/bin/env node

/**
 * FINAL Enhanced Prompt Fixer
 * Simple script to apply the enhanced prompt directly
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Database connection setup (same as server)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes('supabase') ? { rejectUnauthorized: false } : undefined,
});

async function checkCurrentPrompt() {
  console.log('🔍 Checking current prompt status...');

  try {
    const result = await pool.query(`
      SELECT id, name, left(content, 300) as preview,
             content LIKE '%verbatim%' as has_verbatim,
             content LIKE '%substantiate%' as has_substantiation,
             updated_at
      FROM prompts
      WHERE id = '550e8400-e29b-41d4-a716-446655440000'
      ORDER BY updated_at DESC
      LIMIT 1
    `);

    if (result.rows.length > 0) {
      const row = result.rows[0];
      console.log('📋 Current Status:');
      console.log(`   ID: ${row.id}`);
      console.log(`   Enhanced Features Present:`);
      console.log(`   - Verbatim extracts: ${row.has_verbatim ? '✅' : '❌'}`);
      console.log(`   - Substantiation: ${row.has_substantiation ? '✅' : '❌'}`);
      console.log(`   Last Updated: ${row.updated_at}`);

      if (row.has_verbatim && row.has_substantiation) {
        console.log('\n🎉 ENHANCED PROMPT IS ALREADY ACTIVE!');
        console.log('No further action needed.');
        return true;
      } else {
        console.log('\n⚠️  NEEDS UPDATING - Missing enhanced features');
        return false;
      }
    } else {
      console.log('❌ Target prompt not found in database');
      return false;
    }
  } catch (error) {
    console.error('❌ Error checking prompt:', error.message);
    return false;
  }
}

async function applyEnhancedPrompt() {
  console.log('🚀 Applying enhanced prompt SQL...');

  const sqlFile = path.join(__dirname, 'update_enhanced_correspondence_prompt_v3.sql');

  if (!fs.existsSync(sqlFile)) {
    console.error('❌ SQL file not found:', sqlFile);
    return false;
  }

  const sql = fs.readFileSync(sqlFile, 'utf8');

  try {
    await pool.query(sql);
    console.log('✅ Enhanced SQL applied successfully');

    // Verify
    const isEnhanced = await checkCurrentPrompt();
    return isEnhanced;

  } catch (error) {
    console.error('❌ Failed to apply SQL:', error.message);
    return false;
  }
}

async function run() {
  console.log('⚡ FINAL ENHANCED PROMPT APPLICATION');
  console.log('====================================');

  // Load .env
  require('dotenv').config();

  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL not found in .env file');
    process.exit(1);
  }

  console.log('✅ Loaded database configuration');

  let poolConnected = false;
  try {
    await pool.query('SELECT 1');
    console.log('✅ Databaseconnection established');
    poolConnected = true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }

  if (!poolConnected) {
    console.error('❌ Cannot proceed without database connection');
    process.exit(1);
  }

  const isAlreadyEnhanced = await checkCurrentPrompt();

  if (!isAlreadyEnhanced) {
    console.log('\n📝 Applying enhanced features...');
    const success = await applyEnhancedPrompt();

    if (success) {
      console.log('\n🎉 SUCCESS! Enhanced contractual compliance prompt is now active!');
      console.log('');
      console.log('📋 ACTIVE FEATURES:');
      console.log('• 📝 Verbatim clause extracts in "...":');
      console.log('• 🔍 Substantiated entitlement analysis');
      console.log('• 📅 Actual vs contractual deadline comparisons');
      console.log('• 💰 Complete financial breakdown by document type');
      console.log('• 📄 Complete analysis of ALL document types (clauses, specs, VOs, dwgs, correspondence)');
      console.log('• 📧 Detailed correspondence history integration');
      console.log('');
      console.log('✅ Your agents will now provide enhanced output!');
    } else {
      console.error('\n❌ Failed to apply enhanced prompt');
      process.exit(1);
    }
  } else {
    console.log('\n✅ Enhanced prompt is already active!');
    console.log('Your agents should already be using the advanced features.');
  }

  await pool.end();
}

// Run immediately
if (require.main === module) {
  run().catch((error) => {
    console.error('💥 Application failed:', error);
    process.exit(1);
  });
}

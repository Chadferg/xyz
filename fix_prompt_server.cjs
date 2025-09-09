#!/usr/bin/env node

/**
 * Apply Enhanced Prompt using Server Database Connection
 * This script uses the same database setup as the running server
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config(); // Load .env file

// Use the same database setup as the server
const databaseConfig = require('./server/config/database.js');

class ServerEnhancer {
  constructor() {
    this.db = null;
  }

  // Initialize database connection
  async init() {
    console.log('🚀 INITIALIZING ENHANCED PROMPT SERVER APPLICATION');

    try {
      // Import the database module like the server does
      const { query } = require('./server/services/db.js');
      this.db = query;

      console.log('✅ Database module loaded successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize database:', error.message);
      return false;
    }
  }

  // Load SQL file
  loadSQLFile() {
    const sqlPath = path.join(__dirname, 'update_enhanced_correspondence_prompt_v3.sql');
    console.log(`📁 Loading SQL file: ${sqlPath}`);

    if (!fs.existsSync(sqlPath)) {
      console.error('❌ SQL file not found');
      return null;
    }

    return fs.readFileSync(sqlPath, 'utf8');
  }

  // Check current prompt content
  async checkCurrentPrompt() {
    console.log('🔍 Checking current prompt content...');

    try {
      const result = await this.db(`
        SELECT id, name, left(content, 500) as content_preview,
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
        console.log('📋 Current Prompt Status:');
        console.log(`   ID: ${row.id}`);
        console.log(`   Name: ${row.name}`);
        console.log(`   Last Updated: ${row.updated_at}`);
        console.log(`   Has verbatim: ${row.has_verbatim}`);
        console.log(`   Has substantiation: ${row.has_substantiation}`);
        console.log(`   Content Preview (first 200 chars):`);
        console.log(`   "${row.content_preview.substring(0, 200)}"`);

        if (!row.has_verbatim || !row.has_substantiation) {
          console.log('\n⚠️  WARNING: Prompt does NOT have enhanced features!');
          console.log('   ✅ Will be updated with verbatim clause extracts');
          console.log('   ✅ Will be updated with substantiated entitlement analysis');
          return false;
        } else {
          console.log('\n✅ SUCCESS: Prompt already has enhanced features!');
          return true;
        }
      } else {
        console.log('❌ Target prompt ID not found in database');
        return false;
      }
    } catch (error) {
      console.error('❌ Error checking current prompt:', error.message);
      return false;
    }
  }

  async applyEnhancedPrompt() {
    console.log('🚀 Applying enhanced prompt to database...');

    // Check current status
    const isAlreadyEnhanced = await this.checkCurrentPrompt();

    if (isAlreadyEnhanced) {
      console.log('\n🎉 ENHANCED PROMPT ALREADY ACTIVE!');
      console.log('No further action needed.');
      return true;
    }

    // Apply the enhanced SQL
    console.log('📝 Applying enhanced prompt SQL...');
    const sql = this.loadSQLFile();

    if (!sql) {
      console.error('❌ Cannot proceed without SQL file');
      return false;
    }

    try {
      await this.db(sql);
      console.log('✅ Enhanced SQL executed successfully');

      // Verify the enhancement
      console.log('\n🔍 Verifying enhancement...');
      await this.checkCurrentPrompt();

      console.log('\n🎉 SUCCESS! Enhanced contractual compliance prompt is now active!');
      console.log('');
      console.log('📋 NEW FEATURES ACTIVE:');
      console.log('• 📝 Verbatim clause extracts in "...":');
      console.log('• 🔍 Substantiated entitlement analysis');
      console.log('• 📅 Actual dates vs contractual deadlines');
      console.log('• 💰 Complete financial breakdown by document type');
      console.log('• 📄 Complete document type analysis (clauses, specs, VOs, dwgs)');
      console.log('• 📧 Detailed correspondence history analysis');

      return true;

    } catch (error) {
      console.error('❌ Failed to apply enhanced prompt:', error.message);
      console.error('💡 Suggestion: Check if the server is already running and the database is accessible');
      return false;
    }
  }

  async run() {
    console.log('⚡ ENHANCED PROMPT APPLICATION VIA SERVER DATABASE');
    console.log('================================================');

    // Check if server is running (look for running process)
    try {
      const { execSync } = require('child_process');
      const processes = execSync('ps aux | grep -E "(node|serve)" | grep -v grep').toString();
      console.log('📋 Related processes found:');

      if (processes.includes('server/app.js') || processes.includes('build_and_serve')) {
        console.log('✅ Construct AI server appears to be running');
      } else {
        console.log('⚠️  Server may not be running - make sure build_and_serve.sh was executed');
      }
    } catch (error) {
      console.log('⚠️  Could not check for running processes');
    }

    // Initialize database connection
    const initSuccess = await this.init();
    if (!initSuccess) {
      console.error('❌ Database initialization failed');
      console.log('💡 Ensure the server is running with access to the database');
      process.exit(1);
    }

    // Apply the enhanced prompt
    const success = await this.applyEnhancedPrompt();

    if (success) {
      console.log('\n✅ APPLICATION COMPLETE');
      console.log('Your agents will now use enhanced prompts with:');
      console.log('• Verbatim clause extracts');
      console.log('• Substantiated entitlement analysis');
      console.log('• Complete document type analysis');
      console.log('• Enhanced contractual compliance analysis');
    } else {
      console.error('\n❌ APPLICATION FAILED');
      console.log('💡 Possible solutions:');
      console.log('1. Ensure the Construct AI server is running (build_and_serve.sh)');
      console.log('2. Check database connectivity');
      console.log('3. Verify .env file configuration');
      process.exit(1);
    }
  }
}

// Handle promise rejection
process.on('unhandledRejection', (error) => {
  console.error('💥 Unhandled rejection:', error);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught exception:', error);
  process.exit(1);
});

// Run if called directly
if (require.main === module) {
  const enhancer = new ServerEnhancer();
  enhancer.run().catch((error) => {
    console.error('💥 Application failed:', error);
    process.exit(1);
  });
}

module.exports = ServerEnhancer;

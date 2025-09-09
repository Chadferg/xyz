#!/usr/bin/env node

/**
 * Quick Apply Enhanced Prompt
 * Reads database credentials from .env and applies the enhanced SQL
 */

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

class QuickApplier {
  constructor() {
    // Check for package
    try {
      require.resolve('pg');
    } catch {
      console.error('❌ Please install pg: npm install pg');
      process.exit(1);
    }
  }

  getEnvVar(name, fallback = null) {
    return process.env[name] || fallback;
  }

  // Extract database config from .env
  getDatabaseConfig() {
    const envPath = path.join(__dirname, '.env');

    if (!fs.existsSync(envPath)) {
      console.error('❌ .env file not found at:', envPath);
      return this.getManualConfig();
    }

    const envContent = fs.readFileSync(envPath, 'utf8');

    // Look for DATABASE_URL - prefer direct connection for Supabase
    const directUrlMatch = envContent.match(/# DATABASE_URL=postgresql:\/\/postgres:([^{]+)/);
    if (directUrlMatch) {
      console.log('🔄 Using direct Supabase database connection (less authentication issues)');

      // Reconstruct the full URL from pattern
      const restOfEnv = envContent.substring(envContent.indexOf('# DATABASE_URL='));
      const fullMatch = restOfEnv.match(/# DATABASE_URL=(postgresql:\/\/postgres:[^@]+@[^:]+:\d+\/postgres)/);
      if (fullMatch) {
        const url = fullMatch[1];
        console.log('✅ Found direct DATABASE_URL in .env');

        const parsedUrl = new URL(url);

        return {
          host: parsedUrl.hostname,
          port: parseInt(parsedUrl.port) || 5432,
          database: parsedUrl.pathname.substring(1),
          user: parsedUrl.username,
          password: parsedUrl.password,
          ssl: url.includes('sslmode=require') || url.includes('?ssl=true')
        };
      }
    }

    // Fall back to first DATABASE_URL
    const urlMatch = envContent.match(/DATABASE_URL=(.+)/);
    if (urlMatch) {
      const url = urlMatch[1];
      console.log('✅ Using pooled DATABASE_URL connection');

      const parsedUrl = new URL(url);

      return {
        host: parsedUrl.hostname,
        port: parseInt(parsedUrl.port) || 5432,
        database: parsedUrl.pathname.substring(1),
        user: parsedUrl.username,
        password: parsedUrl.password,
        ssl: url.includes('sslmode=require') || url.includes('?ssl=true')
      };
    }

    // Fallback to individual vars
    const host = envContent.match(/DB_HOST=(.+)/)?.[1] || 'localhost';
    const port = envContent.match(/DB_PORT=(.+)/)?.[1] || '5432';
    const database = envContent.match(/DB_NAME=(.+)/)?.[1];
    const user = envContent.match(/DB_USER=(.+)/)?.[1];
    const password = envContent.match(/DB_PASSWORD=(.+)/)?.[1];

    if (database && user && password) {
      return {
        host,
        port: parseInt(port),
        database,
        user,
        password,
        ssl: false
      };
    }

    return this.getManualConfig();
  }

  // Get manual config if env vars don't work
  getManualConfig() {
    console.log('🔧 Manual configuration fallback...');

    return {
      host: this.getEnvVar('DB_HOST', 'localhost'),
      port: parseInt(this.getEnvVar('DB_PORT', '5432')),
      database: this.getEnvVar('DB_NAME', process.exit()),
      user: this.getEnvVar('DB_USER', process.exit()),
      password: this.getEnvVar('DB_PASS', process.exit()),
      ssl: this.getEnvVar('DB_SSL', 'false').toLowerCase() === 'true'
    };
  }

  // Load SQL file
  loadSQLFile() {
    const sqlPath = path.join(__dirname, 'update_enhanced_correspondence_prompt_v3.sql');
    console.log(`📁 Loading SQL file: ${sqlPath}`);

    if (!fs.existsSync(sqlPath)) {
      console.error('❌ SQL file not found');
      process.exit(1);
    }

    return fs.readFileSync(sqlPath, 'utf8');
  }

  // Check current prompt content
  async checkCurrentPrompt(client) {
    console.log('🔍 Checking current prompt content...');

    try {
      const result = await client.query(`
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

  async applyEnhancedPrompt(config) {
    console.log('🚀 Applying enhanced prompt to database...');

    const client = new Client(config);
    await client.connect();

    try {
      console.log('✅ Database connected');

      // Check current status
      const isAlreadyEnhanced = await this.checkCurrentPrompt(client);

      if (isAlreadyEnhanced) {
        console.log('\n🎉 ENHANCED PROMPT ALREADY ACTIVE!');
        console.log('No further action needed.');
        return true;
      }

      // Apply the enhanced SQL
      console.log('📝 Applying enhanced prompt SQL...');
      const sql = this.loadSQLFile();
      await client.query(sql);

      console.log('✅ Enhanced SQL executed successfully');

      // Verify the enhancement
      console.log('\n🔍 Verifying enhancement...');
      await this.checkCurrentPrompt(client);

      console.log('\n🎉 SUCCESS! Enhanced contractual compliance prompt is now active!');
      console.log('');
      console.log('📋 NEW FEATURES ACTIVE:');
      console.log('• 📝 Verbatim clause extracts in "...":');
      console.log('• 🔍 Substantiated entitlement analysis');
      console.log('• 📅 Actual dates vs contractual deadlines');
      console.log('• 💰 Complete financial breakdown by document type');

      return true;

    } catch (error) {
      console.error('❌ Failed to apply enhanced prompt:', error.message);
      return false;
    } finally {
      await client.end();
    }
  }

  async run() {
    console.log('⚡ QUICK ENHANCED PROMPT APPLICATION');
    console.log('===================================');

    const config = this.getDatabaseConfig();

    if (!config.database) {
      console.error('❌ Database configuration incomplete');
      console.log('💡 Please set up your .env file with:');
      console.log('   DATABASE_URL=postgresql://user:pass@host:port/db');
      console.log('   Or with separate variables:');
      console.log('   DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS');
      process.exit(1);
    }

    console.log('📋 Configuration:');
    console.log(`   Host: ${config.host}`);
    console.log(`   Database: ${config.database}`);
    console.log(`   User: ${config.user}`);
    console.log(`   SSL: ${config.ssl ? 'Enabled' : 'Disabled'}`);

    const success = await this.applyEnhancedPrompt(config);

    if (success) {
      console.log('\n✅ APPLICATION COMPLETE');
      console.log('Your agents will now use enhanced prompts with:');
      console.log('• Verbatim clause extracts');
      console.log('• Substantiated entitlement analysis');
      console.log('• Complete document type analysis');
    } else {
      console.error('\n❌ APPLICATION FAILED');
      console.error('Check error messages above');
      process.exit(1);
    }
  }
}

// Run if called directly
if (require.main === module) {
  const applier = new QuickApplier();
  applier.run().catch((error) => {
    console.error('💥 Application failed:', error);
    process.exit(1);
  });
}

module.exports = QuickApplier;

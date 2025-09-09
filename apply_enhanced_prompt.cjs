#!/usr/bin/env node

/**
 * Apply Enhanced Correspondence Prompt SQL
 *
 * This script connects to your database and applies the enhanced AI prompt
 * that provides verbatim clause extracts and substantiated entitlement analysis
 */

const fs = require('fs');
const path = require('path');
const { Client } = require('pg'); // or use @supabase/supabase-js
const readline = require('readline');

class SQLExecutor {
  constructor() {
    this.client = null;
    this.sqlFilePath = path.join(__dirname, 'update_enhanced_correspondence_prompt_v3.sql');
  }

  // Create readline interface for user input
  createRL() {
    return readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  // Ask user for database credentials
  async getDatabaseCredentials() {
    const rl = this.createRL();

    return new Promise((resolve) => {
      console.log('\n=== ENHANCED AI PROMPT APPLICATION ===');
      console.log('Enter your database connection details:\n');

      const config = {};

      rl.question('Database Host (e.g., localhost): ', (host) => {
        config.host = host || 'localhost';

        rl.question('Database Port (e.g., 5432): ', (port) => {
          config.port = parseInt(port) || 5432;

          rl.question('Database Name: ', (database) => {
            config.database = database;

            rl.question('Database User: ', (user) => {
              config.user = user;

              rl.question('Database Password: ', (password) => {
                config.password = password;

                rl.question('SSL Enabled? (y/n): ', (ssl) => {
                  config.ssl = ssl.toLowerCase() === 'y';

                  console.log('\n=== ONFIGURATION ===');
                  console.log(`Host: ${config.host}`);
                  console.log(`Port: ${config.port}`);
                  console.log(`Database: ${config.database}`);
                  console.log(`User: ${config.user}`);
                  console.log(`SSL: ${config.ssl ? 'Enabled' : 'Disabled'}`);
                  console.log('Password: ***');

                  rl.close();
                  resolve(config);
                });
              });
            });
          });
        });
      });
    });
  }

  // Test connection
  async testConnection(config) {
    console.log('\n🔗 Testing database connection...');

    try {
      const testClient = new Client(config);
      await testClient.connect();
      console.log('✅ Database connection successful');

      // Also check if prompts table exists
      const checkTable = await testClient.query(`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables
          WHERE table_name = 'prompts'
        ) as table_exists;
      `);

      if (checkTable.rows[0].table_exists) {
        console.log('✅ Prompts table confirmed to exist');

        // Check if our specific prompt ID exists
        const checkPrompt = await testClient.query(`
          SELECT COUNT(*) as prompt_count
          FROM prompts
          WHERE id = '550e8400-e29b-41d4-a716-446655440000';
        `);

        console.log(`✅ Found ${checkPrompt.rows[0].prompt_count} prompts with target ID`);
      } else {
        console.log('❌ Prompts table does not exist');
      }

      await testClient.end();
      return true;
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      console.error('\nTroubleshooting:');
      console.error('- Check your database credentials');
      console.error('- Ensure PostgreSQL is running');
      console.error('- Verify firewall settings');
      console.error('- Try connecting to a Supabase project instead');

      // Try Supabase fallback
      const supabaseConfig = this.getSupabaseConfig(config);
      if (supabaseConfig) {
        return await this.testSupabaseConnection(supabaseConfig);
      }

      return false;
    }
  }

  // Get Supabase config if available
  getSupabaseConfig(config) {
    const envPath = path.join(__dirname, '.env');
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf8');

      const urlMatch = envContent.match(/DATABASE_URL=(.+)/);
      const anonMatch = envContent.match(/SUPABASE_ANON_KEY=(.+)/);
      const urlMatch2 = envContent.match(/SUPABASE_URL=(.+)/);

      if (urlMatch || (anonMatch && urlMatch2)) {
        console.log('🔄 Found Supabase configuration, testing connection...');
        return {
          method: 'supabase',
          url: urlMatch2 ? urlMatch2[1] : urlMatch[1].split('@')[1].split('/')[0].replace(':5432', '').replace('postgres://', ''),
          anonKey: anonMatch ? anonMatch[1] : null,
          databaseUrl: urlMatch ? urlMatch[1] : null
        };
      }
    }

    return null;
  }

  // Test Supabase connection
  async testSupabaseConnection(config) {
    try {
      const { createClient } = require('@supabase/supabase-js');
      console.log('🌐 Testing Supabase connection...');

      let supabase;
      if (config.anonKey && config.url) {
        supabase = createClient(config.url, config.anonKey);
      } else if (config.databaseUrl) {
        // Direct PostgreSQL connection to Supabase
        supabase = createClient('', '', { db: { url: config.databaseUrl } });
      }

      const { error } = await supabase.from('prompts').select('count').limit(1);
      if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
        throw error;
      }

      console.log('✅ Supabase connection successful');
      return true;
    } catch (error) {
      console.error('❌ Supabase connection failed:', error.message);
      return false;
    }
  }

  // Read SQL file
  readSQLFile() {
    console.log(`📁 Reading SQL file: ${this.sqlFilePath}`);

    if (!fs.existsSync(this.sqlFilePath)) {
      console.error('❌ SQL file not found:', this.sqlFilePath);
      console.error('Files in current directory:');
      fs.readdirSync(__dirname).filter(file => file.endsWith('.sql')).forEach(file => {
        console.error(`  - ${file}`);
      });
      return null;
    }

    try {
      const sql = fs.readFileSync(this.sqlFilePath, 'utf8');
      console.log(`✅ SQL file loaded (${sql.length} characters)`);
      return sql;
    } catch (error) {
      console.error('❌ Error reading SQL file:', error.message);
      return null;
    }
  }

  // Execute SQL
  async executeSQL(config, sql) {
    console.log('\n🔄 Executing enhanced prompt SQL...');

    try {
      if (config.method === 'supabase') {
        return await this.executeSupabaseSQL(config, sql);
      } else {
        return await this.executePostgreSQLSQL(config, sql);
      }
    } catch (error) {
      console.error('❌ SQL execution failed:', error.message);
      return false;
    }
  }

  async executePostgreSQLSQL(config, sql) {
    this.client = new Client(config);
    await this.client.connect();

    try {
      await this.client.query(sql);
      console.log('✅ SQL executed successfully');
      return true;
    } finally {
      await this.client.end();
    }
  }

  async executeSupabaseSQL(config, sql) {
    const { createClient } = require('@supabase/supabase-js');

    let supabase;
    if (config.anonKey && config.url) {
      supabase = createClient(config.url, config.anonKey);
    } else if (config.databaseUrl) {
      supabase = createClient('', '', {
        db: {
          schema: 'public'
        }
      });
      // For direct PostgreSQL, we'd need a different approach
      throw new Error('Direct PostgreSQL execution with Supabase requires different setup');
    }

    // Supabase RPC call with SQL
    const { error } = await supabase.rpc('exec_sql', { sql_query: sql });

    if (error) {
      throw error;
    }

    console.log('✅ Supabase SQL executed successfully');
    return true;
  }

  // Backup existing prompt
  async backupExistingPrompt() {
    console.log('📦 Creating backup of existing prompt...');

    try {
      if (!this.client) return false;

      const result = await this.client.query(`
        SELECT name, content
        FROM prompts
        WHERE name LIKE '%Enhanced AI Correspondence%' OR name LIKE '%Correspondence Agent%'
        ORDER BY updated_at DESC
        LIMIT 1
      `);

      if (result.rows.length > 0) {
        const backupFile = `prompt_backup_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
        fs.writeFileSync(backupFile, JSON.stringify(result.rows[0], null, 2));
        console.log(`📚 Backup created: ${backupFile}`);
      } else {
        console.log('ℹ️ No existing prompt found to backup');
      }
    } catch (error) {
      console.warn('⚠️ Could not create backup:', error.message);
    }
  }

  // Verify upgrade
  async verifyUpgrade() {
    console.log('\n🔍 Verifying prompt upgrade...');

    try {
      if (!this.client) return false;

      const result = await this.client.query(`
        SELECT name, description,
               CASE WHEN content LIKE '%verbatim%' THEN 'YES' ELSE 'NO' END as has_verbatim,
               CASE WHEN content LIKE '%substantiate%' THEN 'YES' ELSE 'NO' END as has_substantiation
        FROM prompts
        WHERE name LIKE '%Enhanced AI Correspondence%'
        ORDER BY updated_at DESC
        LIMIT 1
      `);

      if (result.rows.length > 0) {
        const row = result.rows[0];
        console.log('✅ Verification Results:');
        console.log(`   Name: ${row.name}`);
        console.log(`   Has verbatim extracts: ${row.has_verbatim}`);
        console.log(`   Has substantiated analysis: ${row.has_substantiation}`);

        if (row.has_verbatim === 'YES' && row.has_substantiation === 'YES') {
          console.log('\n🎉 SUCCESS! Enhanced prompt is now active with:');
          console.log('   - 📝 Verbatim clause extracts');
          console.log('   - 🔍 Substantiated entitlement analysis');
          console.log('   - 📋 Complete document analysis');
          console.log('   - 📅 Notification requirement comparisons');
        }
      } else {
        console.warn('⚠️ Could not verify prompt update - possibly failed');
      }
    } catch (error) {
      console.warn('⚠️ Verification failed:', error.message);
    }
  }

  // Main execution method
  async run() {
    console.log('🚀 Enhanced AI Prompt Application Tool');
    console.log('======================================');

    // Check prerequisites
    if (!fs.existsSync(this.sqlFilePath)) {
      console.error('❌ Required file not found:', this.sqlFilePath);
      process.exit(1);
    }

    // Get database credentials
    const config = await this.getDatabaseCredentials();

    // Test connection
    const connectionWorks = await this.testConnection(config);
    if (!connectionWorks) {
      console.error('❌ Cannot proceed without database connection');
      process.exit(1);
    }

    // Read SQL
    const sql = this.readSQLFile();
    if (!sql) {
      console.error('❌ Cannot proceed without SQL file');
      process.exit(1);
    }

    // Create backup
    await this.backupExistingPrompt();

    // Execute SQL
    const success = await this.executeSQL(config, sql);

    if (success) {
      // Verify upgrade
      await this.verifyUpgrade();

      console.log('\n✅ APPLICATION COMPLETE!');
      console.log('================================');
      console.log('Your enhanced AI correspondence prompt is now active.');
      console.log('');
      console.log('📋 EXPECTED OUTPUT IMPROVEMENTS:');
      console.log('• Clause text in verbatim quotes "...":');
      console.log('• Substantiated WHY entitlement exists');
      console.log('• Actual dates vs contractual deadlines');
      console.log('• Complete financial breakdown by document type');
      console.log('');
      console.log('🎯 Next: Test correspondence processing to see the enhanced analysis!');
    } else {
      console.error('\n❌ APPLICATION FAILED');
      console.error('Check the error messages above and try again');
      process.exit(1);
    }
  }
}

// Run if called directly
if (require.main === module) {
  const executor = new SQLExecutor();

  // Check for required packages
  try {
    require.resolve('pg');
    console.log('✅ PostgreSQL client found');
  } catch {
    console.log('⚠️ Installing PostgreSQL client...');
    try {
      require('child_process').execSync('npm install pg', { stdio: 'inherit' });
      console.log('✅ PostgreSQL client installed');
    } catch {
      console.error('❌ Failed to install pg package');
      console.error('Please run: npm install pg');
      process.exit(1);
    }
  }

  try {
    // Optional Supabase support
    require.resolve('@supabase/supabase-js');
    console.log('✅ Supabase client found');
  } catch {
    console.warn('⚠️ Supabase client not found - PostgreSQL-only mode');
  }

  executor.run().catch((error) => {
    console.error('💥 Execution failed:', error);
    process.exit(1);
  });
}

module.exports = SQLExecutor;

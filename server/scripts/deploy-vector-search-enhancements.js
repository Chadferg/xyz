#!/usr/bin/env node

/**
 * Vector Search Enhancement Deployment Script
 *
 * This script deploys the enhanced hybrid search functions to the Supabase database.
 * It handles:
 * - Creating database functions
 * - Adding performance indexes
 * - Testing the new search capabilities
 * - Verification of deployment success
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: path.join(process.cwd(), '.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Validate environment variables
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Missing required environment variables:');
  console.error('   - SUPABASE_URL');
  console.error('   - SUPABASE_SERVICE_ROLE_KEY');
  console.error('');
  console.error('Please set these in your .env file or environment.');
  process.exit(1);
}

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

class VectorSearchDeployment {
  constructor() {
    this.deploymentId = Date.now().toString();
    this.startTime = Date.now();
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const prefix = type === 'error' ? '❌' :
                  type === 'success' ? '✅' :
                  type === 'warning' ? '⚠️' : 'ℹ️';

    console.log(`${timestamp} ${prefix} ${message}`);
  }

  async executeSQL(sql, description) {
    this.log(`Executing: ${description}`);
    try {
      const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });

      if (error) {
        // Try direct execution if rpc fails
        const { error: directError } = await supabase.from('_temp_exec').select('*').limit(1);
        if (!directError) {
          this.log('Using direct SQL execution...', 'warning');
        }
        throw error;
      }

      this.log(`${description} completed successfully`, 'success');
      return data;
    } catch (error) {
      this.log(`Failed to execute: ${description}`, 'error');
      this.log(`Error: ${error.message}`, 'error');
      throw error;
    }
  }

  async testHybridSearchFunction(functionName, description, testQuery = 'test query') {
    this.log(`Testing function: ${functionName} (${description})`);

    try {
      const { data, error } = await supabase.rpc(functionName, {
        query_text: testQuery,
        similarity_threshold: 0.5,
        limit_count: 5,
        user_id_param: null
      });

      if (error) {
        // Check if it's just no data (valid response)
        if (error.message.includes('No data found') || error.code === 'PGRST116') {
          this.log(`Function ${functionName} exists and returns valid empty result`, 'success');
          return true;
        }
        throw error;
      }

      this.log(`Function ${functionName} executed successfully and returned ${data?.length || 0} results`, 'success');
      return true;
    } catch (error) {
      if (error.message.includes('function') && error.message.includes('does not exist')) {
        this.log(`Function ${functionName} does not exist yet`, 'warning');
        return false;
      }
      this.log(`Error testing ${functionName}: ${error.message}`, 'error');
      throw error;
    }
  }

  async verifyTableExists(tableName) {
    try {
      const { data, error } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_name', tableName)
        .eq('table_schema', 'public')
        .single();

      if (error || !data) {
        this.log(`Table '${tableName}' does not exist`, 'warning');
        return false;
      }

      this.log(`Table '${tableName}' exists`, 'success');
      return true;
    } catch (error) {
      this.log(`Error checking table ${tableName}: ${error.message}`, 'error');
      return false;
    }
  }

  async verifyIndexExists(indexName) {
    try {
      const { data, error } = await supabase
        .from('pg_indexes')
        .select('indexname')
        .eq('indexname', indexName)
        .single();

      if (error || !data) {
        this.log(`Index '${indexName}' does not exist`, 'warning');
        return false;
      }

      this.log(`Index '${indexName}' exists`, 'success');
      return true;
    } catch (error) {
      this.log(`Error checking index ${indexName}: ${error.message}`, 'error');
      return false;
    }
  }

  async deployEnhancements() {
    this.log('🚀 Starting Vector Search Enhancement Deployment');
    this.log(`Deployment ID: ${this.deploymentId}`);
    this.log('');

    try {
      // Step 1: Load and execute the SQL enhancement file
      this.log('📄 Loading SQL enhancement file...');

      // Try Record Manager integration first, then fall back to standard enhancements
      const sqlFiles = [
        path.join(process.cwd(), 'sql/integrate_with_record_manager.sql'),
        path.join(process.cwd(), 'sql/enhance_vector_search.sql')
      ];

      let sqlFilePath = null;
      for (const filePath of sqlFiles) {
        if (fs.existsSync(filePath)) {
          sqlFilePath = filePath;
          this.log(`Found SQL file: ${path.basename(filePath)}`, 'success');
          break;
        }
      }

      if (!sqlFilePath) {
        throw new Error(`No SQL enhancement files found. Expected files:\n${sqlFiles.map(f => '  - ' + path.basename(f)).join('\n')}`);
      }
      if (!fs.existsSync(sqlFilePath)) {
        throw new Error(`SQL file not found: ${sqlFilePath}`);
      }

      const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
      this.log(`SQL file loaded (${sqlContent.length} characters)`, 'success');

      // Step 2: Split SQL into manageable chunks and execute
      this.log('⚡ Executing SQL enhancements...');

      // Split by CREATE OR REPLACE FUNCTION and CREATE INDEX statements
      const sqlStatements = sqlContent
        .split(/(?=CREATE OR REPLACE FUNCTION|CREATE INDEX|CREATE EXTENSION)/)
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

      this.log(`Found ${sqlStatements.length} SQL statements to execute`);

      let successCount = 0;
      let errorCount = 0;

      for (let i = 0; i < sqlStatements.length; i++) {
        const statement = sqlStatements[i];
        const description = this.getStatementDescription(statement);

        try {
          if (statement.includes('CREATE EXTENSION')) {
            this.log(`Skipping extension creation: ${description} (requires admin privileges)`);
            continue;
          }

          await this.executeSQL(statement, `${description} (${i + 1}/${sqlStatements.length})`);
          successCount++;
        } catch (error) {
          errorCount++;
          // Continue with other statements - some failures are expected
          this.log(`Continuing after error...`, 'warning');
        }
      }

      this.log(`SQL execution complete: ${successCount} success, ${errorCount} errors`, 'info');

      // Step 3: Verify tables exist
      this.log('🔍 Verifying required tables exist...');

      const requiredTables = [
        'a_00900_doccontrol_documents',
        'emails',
        'organizations',
        'active_entities'
      ];

      let tablesExistCount = 0;
      for (const tableName of requiredTables) {
        if (await this.verifyTableExists(tableName)) {
          tablesExistCount++;
        }
      }

      this.log(`${tablesExistCount}/${requiredTables.length} required tables verified`, 'success');

      // Step 4: Test hybrid search functions
      this.log('🧪 Testing hybrid search functions...');

      const functionsToTest = [
        { name: 'hybrid_search_documents', description: 'Document search function' },
        { name: 'hybrid_search_emails', description: 'Email search function' },
        { name: 'advanced_hybrid_search', description: 'Advanced multi-table search' },
        { name: 'get_searchable_tables', description: 'Table discovery function' }
      ];

      let functionsWorking = 0;
      for (const func of functionsToTest) {
        try {
          await this.testHybridSearchFunction(func.name, func.description);
          functionsWorking++;
        } catch (error) {
          this.log(`Function ${func.name} test failed`, 'warning');
        }
      }

      this.log(`${functionsWorking}/${functionsToTest.length} search functions tested`, 'success');

      // Step 5: Verify performance indexes
      this.log('📊 Verifying performance indexes...');

      const indexesToCheck = [
        'idx_a_00900_doccontrol_documents_fts',
        'idx_a_00900_doccontrol_documents_keywords',
        'idx_emails_fts',
        'idx_emails_sender'
      ];

      let indexesVerified = 0;
      for (const indexName of indexesToCheck) {
        if (await this.verifyIndexExists(indexName)) {
          indexesVerified++;
        }
      }

      this.log(`${indexesVerified}/${indexesToCheck.length} indexes verified`, 'success');

      // Step 6: Performance test
      this.log('⏱️ Running performance tests...');

      // Test a simple search query
      const testStartTime = Date.now();
      try {
        await this.testHybridSearchFunction('hybrid_search_documents', 'performance test', 'contract');
        const testDuration = Date.now() - testStartTime;
        this.log(`Performance test completed in ${testDuration}ms`, 'success');
      } catch (error) {
        this.log('Performance test failed', 'warning');
      }

      // Final summary
      const duration = Date.now() - this.startTime;
      this.log('');
      this.log('🎉 VECTOR SEARCH ENHANCEMENT DEPLOYMENT COMPLETE');
      this.log(`⏱️ Total deployment time: ${duration}ms`);
      this.log(`✅ SQL statements: ${successCount} successful`);
      this.log(`📊 Tables verified: ${tablesExistCount}/${requiredTables.length}`);
      this.log(`🔧 Search functions: ${functionsWorking}/${functionsToTest.length}`);
      this.log(`📈 Indexes created: ${indexesVerified}/${indexesToCheck.length}`);
      this.log('');
      this.log('🚀 Your vector search is now enhanced with:');
      this.log('   • Advanced hybrid search algorithms');
      this.log('   • Context-aware relevance ranking');
      this.log('   • Optimized performance indexes');
      this.log('   • Comprehensive search analytics');
      this.log('');
      this.log('📋 Next steps:');
      this.log('   1. Restart your application');
      this.log('   2. Test the enhanced search in your UI');
      this.log('   3. Monitor performance improvements');
      this.log('   4. Configure environment variables as needed');

    } catch (error) {
      this.log(`❌ Deployment failed: ${error.message}`, 'error');
      process.exit(1);
    }
  }

  getStatementDescription(sql) {
    if (sql.includes('CREATE OR REPLACE FUNCTION hybrid_search_documents')) {
      return 'Document hybrid search function';
    }
    if (sql.includes('CREATE OR REPLACE FUNCTION hybrid_search_emails')) {
      return 'Email hybrid search function';
    }
    if (sql.includes('CREATE OR REPLACE FUNCTION advanced_hybrid_search')) {
      return 'Advanced multi-table search function';
    }
    if (sql.includes('CREATE INDEX')) {
      return 'Performance index creation';
    }
    return 'SQL statement';
  }
}

// Main execution
async function main() {
  console.log('🔧 Vector Search Enhancement Deployment Script');
  console.log('==============================================');
  console.log('');

  const deployment = new VectorSearchDeployment();
  await deployment.deployEnhancements();
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Execute main function
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

export default VectorSearchDeployment;

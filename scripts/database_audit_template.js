#!/usr/bin/env node

/**
 * Generic Database Audit Script Template
 * 
 * Usage: node database_audit_template.js [database-url] [options]
 * 
 * This script provides a template for auditing database schemas
 * Customize the auditQueries array with your specific audit requirements
 */

const { Pool } = require('pg');
const fs = require('fs').promises;

// Configuration - Customize these for your audit
const CONFIG = {
  // Database connection - can be passed as argument or from environment
  databaseUrl: process.argv[2] || process.env.DATABASE_URL,
  
  // Audit queries - customize these for your specific needs
  auditQueries: [
    {
      name: 'List All Tables',
      query: `
        SELECT tablename FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename NOT LIKE 'pg_%' 
        AND tablename NOT LIKE 'sql_%'
        ORDER BY tablename
      `,
      description: 'Shows all application tables in the database'
    },
    {
      name: 'Table Structure Analysis',
      query: `
        SELECT 
          table_name,
          COUNT(*) as column_count,
          string_agg(column_name, ', ' ORDER BY ordinal_position) as columns
        FROM information_schema.columns 
        WHERE table_schema = 'public'
        GROUP BY table_name
        ORDER BY table_name
      `,
      description: 'Shows structure of all tables'
    },
    {
      name: 'Missing Required Columns Check',
      query: `
        -- Customize this query for your specific column requirements
        SELECT 
          'form_templates' as table_name,
          CASE WHEN COUNT(*) FILTER (WHERE column_name = 'status') > 0 
               THEN '✅ status column exists' 
               ELSE '❌ status column missing' END as status_check,
          CASE WHEN COUNT(*) FILTER (WHERE column_name = 'is_active') > 0 
               THEN '✅ is_active column exists' 
               ELSE '❌ is_active column missing' END as is_active_check
        FROM information_schema.columns 
        WHERE table_name = 'form_templates' AND table_schema = 'public'
      `,
      description: 'Checks for required columns in form_templates table'
    }
  ],
  
  // Output options
  outputFile: 'database_audit_results.md',
  verbose: true
};

async function runAudit() {
  if (!CONFIG.databaseUrl) {
    console.error('❌ Error: DATABASE_URL not provided');
    console.log('Usage: node database_audit.js [database-url]');
    console.log('Or set DATABASE_URL environment variable');
    process.exit(1);
  }

  // Parse database URL
  const match = CONFIG.databaseUrl.match(/postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)$/);
  if (!match) {
    console.error('❌ Invalid database URL format');
    process.exit(1);
  }

  const [, user, password, host, port, databaseAndParams] = match;
  const [database] = databaseAndParams.split('?');

  const pool = new Pool({
    host,
    port: parseInt(port),
    user,
    password,
    database,
    ssl: host.includes('supabase.com') || host.includes('supabase.co') ? { rejectUnauthorized: false } : false
  });

  console.log('🔍 STARTING DATABASE AUDIT');
  console.log('====================================');
  console.log(`📊 Host: ${host}:${port}`);
  console.log(`🗄️  Database: ${database}`);
  console.log(`📋 Queries to execute: ${CONFIG.auditQueries.length}`);
  console.log('');

  const client = await pool.connect();
  const results = [];
  const markdownOutput = [];

  try {
    // Add header to markdown output
    markdownOutput.push('# Database Audit Report');
    markdownOutput.push(`**Generated:** ${new Date().toISOString()}`);
    markdownOutput.push(`**Database:** ${database} (${host}:${port})`);
    markdownOutput.push('');
    markdownOutput.push('## Audit Results');
    markdownOutput.push('');

    // Execute each audit query
    for (const [index, auditQuery] of CONFIG.auditQueries.entries()) {
      try {
        if (CONFIG.verbose) {
          console.log(`🔍 Running audit ${index + 1}/${CONFIG.auditQueries.length}: ${auditQuery.name}`);
        }

        const result = await client.query(auditQuery.query);
        results.push({
          name: auditQuery.name,
          description: auditQuery.description,
          rows: result.rows,
          rowCount: result.rowCount
        });

        // Add to markdown output
        markdownOutput.push(`### ${auditQuery.name}`);
        markdownOutput.push(`*${auditQuery.description}*`);
        markdownOutput.push('');
        
        if (result.rows.length > 0) {
          // Create markdown table
          const headers = Object.keys(result.rows[0]);
          markdownOutput.push('| ' + headers.join(' | ') + ' |');
          markdownOutput.push('| ' + headers.map(() => '---').join(' | ') + ' |');
          
          result.rows.forEach(row => {
            const values = headers.map(header => String(row[header] || ''));
            markdownOutput.push('| ' + values.join(' | ') + ' |');
          });
        } else {
          markdownOutput.push('*No results found*');
        }
        markdownOutput.push('');

        if (CONFIG.verbose) {
          console.log(`   ✅ ${result.rowCount} rows returned`);
        }

      } catch (error) {
        console.error(`   ❌ Error in query "${auditQuery.name}":`, error.message);
        results.push({
          name: auditQuery.name,
          description: auditQuery.description,
          error: error.message
        });
      }
    }

    // Save results to file
    const outputContent = markdownOutput.join('\n');
    await fs.writeFile(CONFIG.outputFile, outputContent);
    
    console.log('');
    console.log('✅ AUDIT COMPLETED SUCCESSFULLY');
    console.log(`📄 Results saved to: ${CONFIG.outputFile}`);
    console.log(`📊 Total queries executed: ${results.length}`);

  } finally {
    client.release();
    await pool.end();
  }

  return results;
}

// Run the audit
runAudit().catch(error => {
  console.error('💥 Audit failed with error:', error);
  process.exit(1);
});

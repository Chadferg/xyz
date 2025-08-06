#!/usr/bin/env node

/**
 * Apply Accordion Schema to Supabase Database
 * This script applies the dynamic accordion schema to the Supabase database
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Supabase client with service key for admin operations
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:');
  console.error('   SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
  console.error('   SUPABASE_SERVICE_KEY:', supabaseServiceKey ? '✅ Set' : '❌ Missing');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function executeSQL(sql, description) {
  console.log(`\n🔄 ${description}...`);
  
  try {
    // Split SQL into individual statements (basic approach)
    const statements = sql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    let successCount = 0;
    let errorCount = 0;

    for (const statement of statements) {
      if (statement.trim()) {
        try {
          const { data, error } = await supabase.rpc('exec_sql', { 
            sql_query: statement + ';' 
          });
          
          if (error) {
            // Try alternative approach using direct query
            const { data: altData, error: altError } = await supabase
              .from('_temp_sql_exec')
              .select('*')
              .limit(0);
            
            if (altError && altError.code === '42P01') {
              // Table doesn't exist, which is expected - try raw SQL execution
              console.log(`⚠️  Cannot execute via RPC, statement: ${statement.substring(0, 50)}...`);
              errorCount++;
            } else {
              throw error;
            }
          } else {
            successCount++;
          }
        } catch (err) {
          console.log(`⚠️  Error executing statement: ${err.message}`);
          console.log(`   Statement: ${statement.substring(0, 100)}...`);
          errorCount++;
        }
      }
    }

    console.log(`✅ ${description} completed: ${successCount} successful, ${errorCount} errors`);
    return { success: successCount > 0, successCount, errorCount };

  } catch (error) {
    console.error(`❌ Error in ${description}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function checkExistingTables() {
  console.log('\n🔍 Checking existing tables...');
  
  try {
    // Check if accordion_structure view exists
    const { data, error } = await supabase
      .from('accordion_structure')
      .select('*')
      .limit(1);

    if (error) {
      if (error.code === '42P01') {
        console.log('📋 accordion_structure view does not exist - will create');
        return false;
      } else {
        console.log('⚠️  Error checking accordion_structure:', error.message);
        return false;
      }
    } else {
      console.log('✅ accordion_structure view already exists');
      return true;
    }
  } catch (error) {
    console.log('⚠️  Error checking tables:', error.message);
    return false;
  }
}

async function applySchemaManually() {
  console.log('\n🔧 Applying schema manually using individual table creation...');
  
  // Create tables one by one using Supabase client
  const tables = [
    {
      name: 'sections',
      sql: `
        CREATE TABLE IF NOT EXISTS sections (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          section_key VARCHAR(100) UNIQUE NOT NULL,
          section_name VARCHAR(255) NOT NULL,
          section_description TEXT,
          section_icon VARCHAR(50),
          display_order INTEGER NOT NULL DEFAULT 0,
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    },
    {
      name: 'section_organization_mapping',
      sql: `
        CREATE TABLE IF NOT EXISTS section_organization_mapping (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
          organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
          project_id UUID,
          phase_id UUID,
          display_order INTEGER NOT NULL DEFAULT 0,
          is_visible BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(section_id, organization_id, project_id, phase_id)
        );
      `
    },
    {
      name: 'section_pages',
      sql: `
        CREATE TABLE IF NOT EXISTS section_pages (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
          page_id UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
          display_order INTEGER NOT NULL DEFAULT 0,
          is_subsection BOOLEAN DEFAULT false,
          parent_page_id UUID REFERENCES pages(id),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(section_id, page_id)
        );
      `
    }
  ];

  for (const table of tables) {
    console.log(`\n📋 Creating table: ${table.name}`);
    try {
      // Use a more direct approach - create via SQL editor or manual execution
      console.log(`SQL for ${table.name}:`);
      console.log(table.sql);
      console.log('\n⚠️  Please execute this SQL manually in your Supabase SQL editor');
    } catch (error) {
      console.error(`❌ Error creating ${table.name}:`, error.message);
    }
  }
}

async function main() {
  console.log('🚀 Starting Accordion Schema Application');
  console.log('=====================================');
  
  // Check current state
  const tablesExist = await checkExistingTables();
  
  if (tablesExist) {
    console.log('✅ Schema appears to already be applied');
    return;
  }

  // Read the schema file
  const schemaPath = path.join(__dirname, 'create-accordion-sections-schema.sql');
  
  if (!fs.existsSync(schemaPath)) {
    console.error(`❌ Schema file not found: ${schemaPath}`);
    process.exit(1);
  }

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  console.log(`📄 Loaded schema file: ${schemaPath}`);
  console.log(`📊 Schema size: ${schemaSql.length} characters`);

  // Try to apply the schema
  const result = await executeSQL(schemaSql, 'Applying accordion schema');
  
  if (!result.success) {
    console.log('\n⚠️  Direct SQL execution failed. Providing manual instructions...');
    await applySchemaManually();
    
    console.log('\n📋 MANUAL SETUP INSTRUCTIONS:');
    console.log('==============================');
    console.log('1. Open your Supabase dashboard');
    console.log('2. Go to SQL Editor');
    console.log('3. Copy and paste the contents of create-accordion-sections-schema.sql');
    console.log('4. Execute the SQL');
    console.log('5. Refresh your application');
    console.log('\nAlternatively, you can execute this command:');
    console.log('psql "your-supabase-connection-string" -f create-accordion-sections-schema.sql');
  } else {
    console.log('\n✅ Schema application completed successfully!');
    
    // Verify the installation
    const verification = await checkExistingTables();
    if (verification) {
      console.log('✅ Verification successful - accordion_structure view is accessible');
    } else {
      console.log('⚠️  Verification failed - please check manually');
    }
  }

  console.log('\n🎉 Process completed!');
}

// Run the script
main().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});

#!/usr/bin/env node

console.log('🔍 EXTRACTING TABLE INFORMATION FROM SUPABASE DATABASE');
console.log('=====================================================\n');

// Check .env file first
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

async function extractTableInfo() {
  try {
    // Check .env file
    const envPath = path.join(__dirname, '.env');
    if (!fs.existsSync(envPath)) {
      console.log('❌ .env file not found');
      return;
    }

    console.log('✅ Found .env file');

    // Read environment
    require('dotenv').config({ path: envPath });

    // Connect to Supabase
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY
    );

    console.log(`🔌 Connecting to Supabase at: ${process.env.SUPABASE_URL}\n`);

    console.log('📋 FINDING ALL TABLES IN SUPABASE DATABASE:\n');

    // Step 1: Direct test to see if we can connect
    try {
      const { data, error } = await supabase
        .from('information_schema.tables')
        .select('table_name, table_type, table_schema')
        .limit(50);

      if (error) {
        if (error.message.includes('does not exist') || error.code === 'PGRST116') {
          console.log('✅ Supabase connection working, but schema tables may not be accessible');
          console.log('🔍 Let\'s try to query actual application tables...\n');

          // Try hardcoded table names that might exist based on the code
          const potentialTables = [
            'documents',
            'document_versions',
            'a_00900_doccontrol_documents',
            'a_00900_doccontrol_document_versions',
            'files',
            'file_versions'
          ];

          console.log('🔍 TESTING COMMON TABLES:');
          let foundTables = [];

          for (const tableName of potentialTables) {
            try {
              const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .limit(1);

              if (!error) {
                console.log(`  ✅ \${tableName} - ACCESSIBLE (${data?.length || 0} records)`,
                          data?.length > 1 ? '(showing 1 of many)' : '');
                foundTables.push(tableName);

                // Show first record structure if available
                if (data && data.length > 0) {
                  console.log(`     📝 Columns available:`, Object.keys(data[0]).join(', '));
                }
              }
            } catch (tableError) {
              console.log(`  ❌ \${tableName} - NOT FOUND OR NO ACCESS`);
            }
          }

          // Step 2: Check the companion file for schema information
          const currentSupabaseSchemaPath = path.join(__dirname, 'current-supabase-schema.json');
          if (fs.existsSync(currentSupabaseSchemaPath)) {
            console.log('\n📄 FOUND SCHEMA FILE:', currentSupabaseSchemaPath);
            try {
              const schemaData = fs.readFileSync(currentSupabaseSchemaPath, 'utf8');
              const schema = JSON.parse(schemaData);
              console.log('📋 Document-related tables from schema:');
              if (schema.definitions) {
                Object.keys(schema.definitions).forEach(tableName => {
                  if (tableName.includes('doc') || tableName.includes('document') || tableName.includes('version')) {
                    console.log(`  - \${tableName}`);
                  }
                });
              }
            } catch (schemaError) {
              console.log('  ❌ Error reading schema file:', schemaError.message);
            }
          }

          console.log('\n📊 SUMMARY:');
          console.log(`  - Database connection: ✅ SUCCESSFUL`);
          console.log(`  - Found accessible tables: \${foundTables.length}`);
          console.log(`  - Document control tables needed: 2`);

          if (foundTables.length === 0) {
            console.log('  ❌ No document control tables found - need to create them');
            console.log('  💡 RECOMMENDATION: Update 00900 page to use mock data temporarily');
          }

        } else {
          console.log(`❌ Database query failed: \${error.message}`);
        }
      } else {
        console.log('✅ Connected to Supabase successfully!');
        console.log(`Found \${data?.length || 0} tables (first 50):\n`);
        data?.slice(0, 20).forEach(row => {
          console.log(`  - \${row.table_schema}.\${row.table_name} (\${row.table_type})`);
        });

        if (data && data.length > 20) {
          console.log(`  ... and \${data.length - 20} more`);
        }

        // Look for document-related tables
        const docTables = data?.filter(row =>
          row.table_name?.includes('doc') ||
          row.table_name?.includes('document') ||
          row.table_name?.includes('version')
        );

        if (docTables.length > 0) {
          console.log(`\\n📄 DOCUMENT-RELATED TABLES FOUND (\${docTables.length}):`);
          docTables.forEach(row => {
            console.log(`  - \${row.table_schema}.\${row.table_name} (\${row.table_type})`);
          });
        }
      }

    } catch (connError) {
      console.log(`❌ Supabase connection failed:`, connError.message);

      // Alternative: Check for companion schema file
      const schemaPath = path.join(__dirname, 'current-supabase-schema.json');
      if (fs.existsSync(schemaPath)) {
        console.log('📄 Checking companion schema file instead...\n');
        try {
          const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
          console.log('📋 Tables from current-supabase-schema.json:');

          if (schema.definitions) {
            Object.keys(schema.definitions).forEach(tableName => {
              if (tableName.includes('doc') || tableName.includes('document') || tableName.includes('version')) {
                console.log(`  - \${tableName}`);
                const tableDef = schema.definitions[tableName];
                if (tableDef.properties) {
                  console.log(`    📍 Properties: \${Object.keys(tableDef.properties).join(', ')}\n`);
                }
              }
            });
          }
        } catch (schemaError) {
          console.log('❌ Could not read schema file:', schemaError.message);
        }
      }
    }

    console.log('\\n✅ Table extraction completed!');

  } catch (error) {
    console.log(`❌ Script error:`, error.message);
    console.log('\\n💡 Make sure:');
    console.log('1. .env file exists with SUPABASE_URL and SUPABASE_ANON_KEY');
    console.log('2. Install package: npm install @supabase/supabase-js dotenv');
    console.log('3. Network connectivity to Supabase');
  }
}

extractTableInfo().catch(console.error);

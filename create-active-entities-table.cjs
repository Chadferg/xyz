const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createActiveEntitiesTable() {
  console.log('Creating a_0900_active_entities table...');
  
  try {
    // First, let's create a simplified version for development that doesn't require auth.users
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: `
        -- Drop existing table if it exists
        DROP TABLE IF EXISTS a_0900_active_entities CASCADE;
        
        -- Create table for storing active entity settings (development version)
        CREATE TABLE a_0900_active_entities (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id TEXT NOT NULL, -- Using TEXT for temporary user IDs in development
            company_id UUID,
            organisation_id UUID,
            project_id UUID,
            project_phase_id UUID,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE(user_id) -- Each user can have only one active entities record
        );

        -- Create index for faster lookups
        CREATE INDEX IF NOT EXISTS idx_active_entities_user_id ON a_0900_active_entities(user_id);

        -- Trigger for updated_at
        CREATE OR REPLACE FUNCTION update_active_entities_updated_at()
        RETURNS TRIGGER AS $$
        BEGIN
            NEW.updated_at = NOW();
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;

        CREATE TRIGGER trigger_update_active_entities_updated_at
        BEFORE UPDATE ON a_0900_active_entities
        FOR EACH ROW
        EXECUTE FUNCTION update_active_entities_updated_at();
      `
    });

    if (error) {
      console.error('Error creating table:', error);
      
      // Try alternative approach using direct SQL execution
      const { data: tableData, error: tableError } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_name', 'a_0900_active_entities');
        
      if (tableError) {
        console.log('Trying direct table creation...');
        
        // Create table directly
        const createTableSQL = `
          CREATE TABLE IF NOT EXISTS a_0900_active_entities (
              id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
              user_id TEXT NOT NULL,
              company_id UUID,
              organisation_id UUID,
              project_id UUID,
              project_phase_id UUID,
              created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
              updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
              UNIQUE(user_id)
          );
        `;
        
        console.log('Executing SQL:', createTableSQL);
        
        // Since we can't execute DDL directly, let's test if the table exists by trying to insert
        const { data: testData, error: testError } = await supabase
          .from('a_0900_active_entities')
          .select('id')
          .limit(1);
          
        if (testError && testError.code === '42P01') {
          console.error('Table does not exist and cannot be created automatically.');
          console.log('Please run the following SQL in your Supabase SQL editor:');
          console.log(createTableSQL);
          return false;
        } else if (testError) {
          console.error('Other error:', testError);
          return false;
        } else {
          console.log('Table already exists or was created successfully');
          return true;
        }
      } else {
        console.log('Table exists:', tableData);
        return true;
      }
    } else {
      console.log('Table created successfully:', data);
      return true;
    }
  } catch (error) {
    console.error('Unexpected error:', error);
    return false;
  }
}

async function testTableAccess() {
  console.log('Testing table access...');
  
  try {
    const { data, error } = await supabase
      .from('a_0900_active_entities')
      .select('*')
      .limit(1);
      
    if (error) {
      console.error('Table access error:', error);
      return false;
    } else {
      console.log('Table access successful. Current records:', data?.length || 0);
      return true;
    }
  } catch (error) {
    console.error('Table access test failed:', error);
    return false;
  }
}

async function main() {
  console.log('Setting up active entities table...');
  
  const tableCreated = await createActiveEntitiesTable();
  if (tableCreated) {
    const tableAccessible = await testTableAccess();
    if (tableAccessible) {
      console.log('✅ Active entities table is ready for use');
    } else {
      console.log('❌ Table created but not accessible');
    }
  } else {
    console.log('❌ Failed to create table');
  }
}

main().catch(console.error);

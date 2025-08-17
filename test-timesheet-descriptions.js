import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Supabase URL:', supabaseUrl);
console.log('Service Key exists:', !!supabaseServiceKey);

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

try {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  
  console.log('Attempting to connect to Supabase...');
  
  // Test connection
  const { data, error } = await supabase
    .from('projects')
    .select('id, name, project_code')
    .limit(1);
  
  if (error) {
    console.error('Supabase connection failed:', error);
    process.exit(1);
  }
  
  console.log('Supabase connection successful!');
  console.log('Sample project data:', data);
  
  // Test creating timesheet descriptions table
  console.log('Creating timesheet_descriptions table...');
  
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS timesheet_descriptions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
      code VARCHAR(50) NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(100),
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      created_by UUID,
      updated_by UUID
    );
    
    -- Create indexes
    CREATE INDEX IF NOT EXISTS idx_timesheet_descriptions_project_id ON timesheet_descriptions(project_id);
    CREATE INDEX IF NOT EXISTS idx_timesheet_descriptions_code ON timesheet_descriptions(code);
    CREATE INDEX IF NOT EXISTS idx_timesheet_descriptions_category ON timesheet_descriptions(category);
    CREATE INDEX IF NOT EXISTS idx_timesheet_descriptions_is_active ON timesheet_descriptions(is_active);
    
    -- Add unique constraint
    CREATE UNIQUE INDEX IF NOT EXISTS idx_timesheet_descriptions_unique_code_project 
    ON timesheet_descriptions(code, project_id) 
    WHERE code IS NOT NULL;
    
    -- Create trigger function
    CREATE OR REPLACE FUNCTION update_timesheet_descriptions_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
    
    -- Create trigger
    CREATE TRIGGER trigger_update_timesheet_descriptions_updated_at
      BEFORE UPDATE ON timesheet_descriptions
      FOR EACH ROW
      EXECUTE FUNCTION update_timesheet_descriptions_updated_at();
  `;
  
  // Note: In practice, you would run this SQL in the Supabase SQL editor
  console.log('Table creation SQL:');
  console.log(createTableQuery);
  
  console.log('\n✅ Test completed successfully!');
  console.log('\nNext steps:');
  console.log('1. Run the SQL above in your Supabase SQL editor to create the table');
  console.log('2. Insert sample data for testing');
  console.log('3. Test the timesheet page functionality');
  
} catch (error) {
  console.error('Failed to connect to Supabase:', error);
  process.exit(1);
}

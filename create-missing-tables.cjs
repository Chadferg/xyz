const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function createMissingTables() {
  console.log('Checking and creating missing tables...');
  
  // Check if companies table exists
  try {
    const { data, error } = await supabase.from('companies').select('*').limit(1);
    if (error && error.message.includes('does not exist')) {
      console.log('Creating companies table...');
      const { error: createError } = await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS companies (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
          
          INSERT INTO companies (name, description) VALUES 
          ('Simandou Iron Ore Project', 'Main project company'),
          ('Rio Tinto', 'Mining company'),
          ('Chalco Iron Ore Holdings', 'Chinese partner'),
          ('Government of Guinea', 'Government entity');
        `
      });
      if (createError) {
        console.error('Error creating companies table:', createError);
      } else {
        console.log('✅ Companies table created successfully');
      }
    } else {
      console.log('✅ Companies table already exists');
    }
  } catch (err) {
    console.log('Creating companies table (fallback method)...');
    // Fallback: try direct SQL execution
    try {
      await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS companies (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      });
      console.log('✅ Companies table created (fallback)');
    } catch (fallbackErr) {
      console.error('❌ Failed to create companies table:', fallbackErr.message);
    }
  }

  // Check if organisations table exists
  try {
    const { data, error } = await supabase.from('organisations').select('*').limit(1);
    if (error && error.message.includes('does not exist')) {
      console.log('Creating organisations table...');
      const { error: createError } = await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS organisations (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
          
          INSERT INTO organisations (name, description) VALUES 
          ('EPCM Contractor', 'Engineering, Procurement, Construction Management'),
          ('Mining Operations', 'Mining operations team'),
          ('Infrastructure Development', 'Infrastructure development team'),
          ('Environmental & Social', 'Environmental and social compliance');
        `
      });
      if (createError) {
        console.error('Error creating organisations table:', createError);
      } else {
        console.log('✅ Organisations table created successfully');
      }
    } else {
      console.log('✅ Organisations table already exists');
    }
  } catch (err) {
    console.log('Creating organisations table (fallback method)...');
    try {
      await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS organisations (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      });
      console.log('✅ Organisations table created (fallback)');
    } catch (fallbackErr) {
      console.error('❌ Failed to create organisations table:', fallbackErr.message);
    }
  }

  // Check if projects table exists
  try {
    const { data, error } = await supabase.from('projects').select('*').limit(1);
    if (error && error.message.includes('does not exist')) {
      console.log('Creating projects table...');
      const { error: createError } = await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS projects (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            status VARCHAR(50) DEFAULT 'active',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
          
          INSERT INTO projects (name, description, status) VALUES 
          ('Simandou Blocks 3&4', 'Main iron ore mining project', 'active'),
          ('Infrastructure Development', 'Railway and port infrastructure', 'active'),
          ('Community Development', 'Local community programs', 'active'),
          ('Environmental Compliance', 'Environmental monitoring and compliance', 'active');
        `
      });
      if (createError) {
        console.error('Error creating projects table:', createError);
      } else {
        console.log('✅ Projects table created successfully');
      }
    } else {
      console.log('✅ Projects table already exists');
    }
  } catch (err) {
    console.log('Creating projects table (fallback method)...');
    try {
      await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS projects (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            status VARCHAR(50) DEFAULT 'active',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      });
      console.log('✅ Projects table created (fallback)');
    } catch (fallbackErr) {
      console.error('❌ Failed to create projects table:', fallbackErr.message);
    }
  }

  // Check if project_phases table exists
  try {
    const { data, error } = await supabase.from('project_phases').select('*').limit(1);
    if (error && error.message.includes('does not exist')) {
      console.log('Creating project_phases table...');
      const { error: createError } = await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS project_phases (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            phase_order INTEGER,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
          
          INSERT INTO project_phases (name, description, phase_order) VALUES 
          ('Pre-Development', 'Initial planning and feasibility studies', 1),
          ('Development', 'Construction and development phase', 2),
          ('Operations', 'Operational phase', 3),
          ('Closure', 'Mine closure and rehabilitation', 4);
        `
      });
      if (createError) {
        console.error('Error creating project_phases table:', createError);
      } else {
        console.log('✅ Project phases table created successfully');
      }
    } else {
      console.log('✅ Project phases table already exists');
    }
  } catch (err) {
    console.log('Creating project_phases table (fallback method)...');
    try {
      await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS project_phases (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            phase_order INTEGER,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      });
      console.log('✅ Project phases table created (fallback)');
    } catch (fallbackErr) {
      console.error('❌ Failed to create project_phases table:', fallbackErr.message);
    }
  }

  console.log('\nTable creation process completed!');
}

createMissingTables().catch(console.error);

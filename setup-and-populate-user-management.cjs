const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase configuration
const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU';

const supabase = createClient(supabaseUrl, supabaseKey);

// User data from CSV plus additional dummy users
const userData = [
  // Real users from CSV
  {
    user_id: '22564dd8-9bcb-41c3-acc5-569e87551fd1',
    email: 'alistair.tennant@constructai.biz',
    status: 'active'
  },
  {
    user_id: 'e71d98f5-2200-48ec-9862-3857b277b6a2',
    email: 'tennantalistair@gmail.com',
    status: 'active'
  },
  // Additional dummy users for testing
  {
    user_id: '550e8400-e29b-41d4-a716-446655440003',
    email: 'manager@project-one.com',
    status: 'active'
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440004',
    email: 'user@project-one.com',
    status: 'active'
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440005',
    email: 'contractor@epcm.com',
    status: 'active'
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440006',
    email: 'inactive@project-one.com',
    status: 'inactive'
  }
];

// Role assignments data
const roleAssignments = [
  // Real users - both admin
  {
    user_id: '22564dd8-9bcb-41c3-acc5-569e87551fd1',
    role_name: 'admin',
    is_active: true
  },
  {
    user_id: 'e71d98f5-2200-48ec-9862-3857b277b6a2',
    role_name: 'admin',
    is_active: true
  },
  // Additional dummy users
  {
    user_id: '550e8400-e29b-41d4-a716-446655440003',
    role_name: 'manager',
    is_active: true
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440004',
    role_name: 'user',
    is_active: true
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440005',
    role_name: 'contractor',
    is_active: true
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440006',
    role_name: 'user',
    is_active: false
  }
];

// Personnel records data
const personnelRecords = [
  {
    user_id: '22564dd8-9bcb-41c3-acc5-569e87551fd1',
    employee_id: 'EMP001',
    department: 'Administration',
    position: 'System Administrator',
    hire_date: '2023-01-15',
    employment_type: 'full-time'
  },
  {
    user_id: 'e71d98f5-2200-48ec-9862-3857b277b6a2',
    employee_id: 'EMP002',
    department: 'Administration',
    position: 'Project Administrator',
    hire_date: '2023-01-15',
    employment_type: 'full-time'
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440003',
    employee_id: 'EMP003',
    department: 'Operations',
    position: 'Operations Manager',
    hire_date: '2023-02-01',
    employment_type: 'full-time'
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440004',
    employee_id: 'EMP004',
    department: 'Engineering',
    position: 'Engineer',
    hire_date: '2023-03-15',
    employment_type: 'full-time'
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440005',
    employee_id: 'CON001',
    department: 'Construction',
    position: 'Site Supervisor',
    hire_date: '2023-04-01',
    employment_type: 'contract'
  },
  {
    user_id: '550e8400-e29b-41d4-a716-446655440006',
    employee_id: 'EMP005',
    department: 'Finance',
    position: 'Accountant',
    hire_date: '2023-01-01',
    employment_type: 'full-time'
  }
];

async function executeSQL(sqlContent) {
  console.log('📝 Executing SQL...');
  
  // Split SQL into individual statements
  const statements = sqlContent
    .split(';')
    .map(stmt => stmt.trim())
    .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

  for (const statement of statements) {
    if (statement.trim()) {
      try {
        console.log(`   Executing: ${statement.substring(0, 50)}...`);
        const { error } = await supabase.rpc('exec_sql', { sql_query: statement });
        if (error) {
          console.log(`   ⚠️  SQL execution note: ${error.message}`);
        } else {
          console.log(`   ✅ Success`);
        }
      } catch (err) {
        console.log(`   ⚠️  SQL execution note: ${err.message}`);
      }
    }
  }
}

async function setupAndPopulateUserManagement() {
  try {
    console.log('🚀 Starting user management setup and population...');

    // 1. First, try to create tables using SQL
    console.log('📋 Step 1: Creating tables...');
    try {
      const sqlPath = path.join(__dirname, 'sql', 'create_user_management_tables.sql');
      if (fs.existsSync(sqlPath)) {
        const sqlContent = fs.readFileSync(sqlPath, 'utf8');
        await executeSQL(sqlContent);
      } else {
        console.log('   ⚠️  SQL file not found, tables may already exist');
      }
    } catch (error) {
      console.log('   ⚠️  Table creation note:', error.message);
    }

    // 2. Insert user management records
    console.log('📝 Step 2: Inserting user management records...');
    const { data: userMgmtData, error: userMgmtError } = await supabase
      .from('user_management')
      .upsert(userData, { onConflict: 'user_id' })
      .select();

    if (userMgmtError) {
      console.error('❌ Error inserting user management data:', userMgmtError);
      throw userMgmtError;
    }

    console.log('✅ User management records inserted:', userMgmtData?.length || 0);

    // 3. Insert role assignments
    console.log('👥 Step 3: Inserting role assignments...');
    const { data: roleData, error: roleError } = await supabase
      .from('user_role_assignments')
      .upsert(roleAssignments, { onConflict: 'user_id,role_name' })
      .select();

    if (roleError) {
      console.error('❌ Error inserting role assignments:', roleError);
      throw roleError;
    }

    console.log('✅ Role assignments inserted:', roleData?.length || 0);

    // 4. Insert personnel records
    console.log('👤 Step 4: Inserting personnel records...');
    const { data: personnelData, error: personnelError } = await supabase
      .from('personnel_records')
      .upsert(personnelRecords, { onConflict: 'user_id' })
      .select();

    if (personnelError) {
      console.error('❌ Error inserting personnel records:', personnelError);
      throw personnelError;
    }

    console.log('✅ Personnel records inserted:', personnelData?.length || 0);

    // 5. Verify data
    console.log('🔍 Step 5: Verifying data...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('user_management')
      .select('*')
      .order('created_at');

    if (verifyError) {
      console.error('❌ Error verifying data:', verifyError);
    } else {
      console.log('✅ Total records in user_management table:', verifyData?.length || 0);
      verifyData?.forEach(user => {
        console.log(`   - ${user.email} (${user.status})`);
      });
    }

    console.log('🎉 User management setup and population completed successfully!');
    
    // Display summary
    console.log('\n📊 Summary:');
    console.log(`- Users: ${userData.length}`);
    console.log(`- Role assignments: ${roleAssignments.length}`);
    console.log(`- Personnel records: ${personnelRecords.length}`);
    
    console.log('\n👥 Users added:');
    userData.forEach(user => {
      const role = roleAssignments.find(r => r.user_id === user.user_id)?.role_name || 'unknown';
      console.log(`  - ${user.email} (${role}) - ${user.status}`);
    });

  } catch (error) {
    console.error('💥 Failed to setup and populate user management:', error);
    process.exit(1);
  }
}

// Run the setup and population script
if (require.main === module) {
  setupAndPopulateUserManagement()
    .then(() => {
      console.log('✨ Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Script failed:', error);
      process.exit(1);
    });
}

module.exports = { setupAndPopulateUserManagement };

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Use service role key for admin operations
);

async function setupUserManagementTables() {
  try {
    console.log('🚀 Setting up user management tables...');

    // Read the SQL file
    const sqlContent = fs.readFileSync('./sql/create_user_management_tables.sql', 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    for (const statement of statements) {
      try {
        console.log(`Executing: ${statement.substring(0, 50)}...`);
        const { error } = await supabase.rpc('exec_sql', { sql: statement });
        if (error) {
          console.warn(`Warning for statement: ${error.message}`);
        }
      } catch (err) {
        console.warn(`Warning executing statement: ${err.message}`);
      }
    }

    console.log('✅ Database setup completed');

    // Test table access
    console.log('\n🔍 Testing table access...');
    
    const { data: userMgmt, error: userMgmtError } = await supabase
      .from('user_management')
      .select('*')
      .limit(1);
    
    console.log('user_management table accessible:', !userMgmtError);
    if (userMgmtError) console.log('user_management error:', userMgmtError.message);
    
    const { data: roleAssign, error: roleAssignError } = await supabase
      .from('user_role_assignments')
      .select('*')
      .limit(1);
    
    console.log('user_role_assignments table accessible:', !roleAssignError);
    if (roleAssignError) console.log('user_role_assignments error:', roleAssignError.message);
    
    const { data: personnel, error: personnelError } = await supabase
      .from('personnel_records')
      .select('*')
      .limit(1);
    
    console.log('personnel_records table accessible:', !personnelError);
    if (personnelError) console.log('personnel_records error:', personnelError.message);

    // Create some sample data if tables are empty
    console.log('\n📝 Creating sample data...');
    
    // Check if we have any users in auth.users
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
    
    if (authError) {
      console.log('Cannot access auth users:', authError.message);
    } else if (authUsers.users.length > 0) {
      const firstUser = authUsers.users[0];
      
      // Add to user_management if not exists
      const { data: existingUser, error: checkError } = await supabase
        .from('user_management')
        .select('*')
        .eq('user_id', firstUser.id)
        .single();
      
      if (checkError && checkError.code === 'PGRST116') {
        // User doesn't exist, create it
        const { error: insertError } = await supabase
          .from('user_management')
          .insert({
            user_id: firstUser.id,
            email: firstUser.email,
            status: 'active'
          });
        
        if (!insertError) {
          console.log(`✅ Added user ${firstUser.email} to user_management`);
          
          // Add admin role
          const { error: roleError } = await supabase
            .from('user_role_assignments')
            .insert({
              user_id: firstUser.id,
              role_name: 'admin',
              is_active: true
            });
          
          if (!roleError) {
            console.log(`✅ Added admin role for ${firstUser.email}`);
          }
        }
      } else {
        console.log('Sample user already exists in user_management');
      }
    }

    console.log('\n🎉 User management setup completed successfully!');

  } catch (error) {
    console.error('❌ Error setting up user management:', error);
  }
}

// Run the setup
setupUserManagementTables();

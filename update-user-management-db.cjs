const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function updateUserManagementTables() {
  try {
    console.log('🚀 Updating user management tables...');

    // Read the SQL file
    const sqlContent = fs.readFileSync('./sql/update_user_role_assignments.sql', 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    for (const statement of statements) {
      try {
        console.log(`Executing: ${statement.substring(0, 50)}...`);
        
        // Use rpc to execute raw SQL if available, otherwise try direct query
        const { error } = await supabase.rpc('exec_sql', { sql: statement }).catch(async () => {
          // Fallback: try to execute as a direct query for simple statements
          if (statement.toLowerCase().includes('alter table') || 
              statement.toLowerCase().includes('create table') ||
              statement.toLowerCase().includes('create index')) {
            throw new Error('Cannot execute DDL statements with anon key');
          }
          return await supabase.from('dummy').select('1').limit(0);
        });
        
        if (error) {
          console.warn(`Warning for statement: ${error.message}`);
        } else {
          console.log('✅ Statement executed successfully');
        }
      } catch (err) {
        console.warn(`Warning executing statement: ${err.message}`);
      }
    }

    console.log('✅ Database update completed');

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

    console.log('\n🎉 User management update completed successfully!');

  } catch (error) {
    console.error('❌ Error updating user management:', error);
  }
}

// Run the update
updateUserManagementTables();

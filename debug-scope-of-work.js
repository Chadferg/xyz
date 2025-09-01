import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

// Create Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function debugScopeOfWork() {
  console.log('=== Scope of Work Debug Script ===\n');

  try {
    // Check if scope_of_work table exists and get sample data
    console.log('1. Checking scope_of_work table...');
    const { data: scopes, error: scopesError } = await supabase
      .from('scope_of_work')
      .select('*')
      .limit(5);

    if (scopesError) {
      console.log('   ❌ Error fetching scope_of_work:', scopesError.message);
    } else {
      console.log('   ✅ scope_of_work table accessible');
      console.log('   Found records:', scopes?.length || 0);
      if (scopes && scopes.length > 0) {
        console.log('   Sample record:', JSON.stringify(scopes[0], null, 2));
      }
    }

    // Check projects table
    console.log('\n2. Checking projects table...');
    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select('id, name')
      .limit(3);

    if (projectsError) {
      console.log('   ❌ Error fetching projects:', projectsError.message);
    } else {
      console.log('   ✅ Projects table accessible');
      console.log('   Found projects:', projects?.length || 0);
      if (projects && projects.length > 0) {
        console.log('   Sample projects:', projects);
      }
    }

    // Check personnel_records table for users
    console.log('\n3. Checking personnel_records table...');
    const { data: personnel, error: personnelError } = await supabase
      .from('personnel_records')
      .select('user_id, full_name, email')
      .limit(3);

    if (personnelError) {
      console.log('   ❌ Error fetching personnel_records:', personnelError.message);
    } else {
      console.log('   ✅ Personnel records accessible');
      console.log('   Found personnel:', personnel?.length || 0);
      if (personnel && personnel.length > 0) {
        console.log('   Sample personnel:', personnel);
      }
    }

    // Check user_management table as fallback
    console.log('\n4. Checking user_management table...');
    const { data: users, error: usersError } = await supabase
      .from('user_management')
      .select('user_id, email')
      .limit(3);

    if (usersError) {
      console.log('   ❌ Error fetching user_management:', usersError.message);
    } else {
      console.log('   ✅ User management accessible');
      console.log('   Found users:', users?.length || 0);
      if (users && users.length > 0) {
        console.log('   Sample users:', users);
      }
    }

  } catch (error) {
    console.error('Fatal error:', error.message);
    console.error('Stack:', error.stack);
  }

  console.log('\n=== Debug Complete ===');
}

debugScopeOfWork();

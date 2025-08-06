const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Get Supabase credentials from environment
const supabaseUrl = process.env.SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

console.log('🔍 Checking if organization_collaborations table exists...');

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkOrganizationCollaborationsTable() {
  try {
    // Try to query the organization_collaborations table
    const { data, error } = await supabase
      .from('organization_collaborations')
      .select('id')
      .limit(1);
    
    if (error) {
      if (error.message.includes('relation "organization_collaborations" does not exist')) {
        console.log('❌ organization_collaborations table does not exist');
        return false;
      } else {
        console.error('❌ Error querying table:', error.message);
        return false;
      }
    }
    
    console.log('✅ organization_collaborations table exists');
    console.log('Sample data check - found records:', data ? data.length : 0);
    return true;
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    return false;
  }
}

// Run the function
checkOrganizationCollaborationsTable().then((exists) => {
  if (exists) {
    console.log('=== TABLE EXISTS ===');
  } else {
    console.log('=== TABLE DOES NOT EXIST ===');
  }
  process.exit(exists ? 0 : 1);
}).catch(error => {
  console.error('❌ Script failed:', error.message);
  process.exit(1);
});

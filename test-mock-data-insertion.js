import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testMockDataInsertion() {
  try {
    console.log('🧪 Testing Mock Scope of Work Data Insertion...\n');

    // Step 1: Create scope_of_work table if it doesn't exist
    console.log('📄 Step 1: Creating scope_of_work table...');
    const schemaSQL = readFileSync('./sql/create_scope_of_work_table.sql', 'utf8');
    
    // Note: We can't use rpc('exec_sql') as it doesn't exist in this instance
    // Users should run this manually: psql -d database -f sql/create_scope_of_work_table.sql
    console.log('⚠️  Please run the schema creation manually:');
    console.log('   psql -d your_database -f sql/create_scope_of_work_table.sql\n');

    // Step 2: Test data insertion by checking if we can query existing data
    console.log('📊 Step 2: Testing data access...');
    
    // Test if scope_of_work table exists and query sample data
    const { data: scopeData, error: scopeError } = await supabase
      .from('scope_of_work')
      .select('id, title, status, priority, estimated_cost')
      .limit(5);

    if (scopeError) {
      console.error('❌ Error accessing scope_of_work table:', scopeError.message);
      console.log('💡 Run the mock data insertion: psql -d your_database -f sql/mock_scope_of_work_data.sql');
      return false;
    }

    console.log('✅ Scope of work table accessible!');
    console.log(`📋 Found ${scopeData?.length || 0} scope of work records`);

    if (scopeData && scopeData.length > 0) {
      console.log('\n📝 Sample scope of work records:');
      scopeData.forEach((item, index) => {
        const cost = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0
        }).format(item.estimated_cost);
        
        console.log(`   ${index + 1}. ${item.title}`);
        console.log(`      Status: ${item.status} | Priority: ${item.priority} | Cost: ${cost}`);
      });
    }

    // Step 3: Test related data
    console.log('\n🔗 Step 3: Testing related data...');
    
    const { data: projectData } = await supabase
      .from('projects')
      .select('id, name, status, project_code')
      .ilike('project_code', 'SIM-%')
      .limit(3);

    console.log(`📋 Found ${projectData?.length || 0} Simandou projects`);
    if (projectData && projectData.length > 0) {
      projectData.forEach(project => {
        console.log(`   - ${project.name} (${project.project_code})`);
      });
    }

    const { data: userData } = await supabase
      .from('user_management')
      .select('email')
      .ilike('email', '%simandou%')
      .limit(3);

    console.log(`👥 Found ${userData?.length || 0} Simandou users`);
    if (userData && userData.length > 0) {
      userData.forEach(user => {
        console.log(`   - ${user.email}`);
      });
    }

    console.log('\n✅ Mock data test completed successfully!');
    return true;

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    return false;
  }
}

console.log('='.repeat(80));
console.log('SCOPE OF WORK MOCK DATA TEST');
console.log('='.repeat(80));

testMockDataInsertion().then(success => {
  if (!success) {
    console.log('\n💡 To insert mock data:');
    console.log('1. First create the schema: psql -d your_database -f sql/create_scope_of_work_table.sql');
    console.log('2. Then insert test data: psql -d your_database -f sql/mock_scope_of_work_data.sql');
    console.log('3. Run this test again to verify: node test-mock-data-insertion.js');
  }
  
  console.log('\n' + '='.repeat(80));
  process.exit(success ? 0 : 1);
});

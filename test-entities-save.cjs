const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testEntitiesSave() {
  console.log('Testing entities active save functionality...');
  
  try {
    // Test saving to a_0900_active_entities table
    const tempUserId = 'temp-dev-user-' + Date.now();
    
    // First, let's get some sample IDs from the tables
    const [companiesRes, organisationsRes, projectsRes, projectPhasesRes] = await Promise.all([
      supabase.from("companies").select("id, name").limit(1),
      supabase.from("organisations").select("id, name").limit(1),
      supabase.from("projects").select("id, name").limit(1),
      supabase.from("project_phases").select("id, name").limit(1)
    ]);

    console.log('Sample data:');
    console.log('Company:', companiesRes.data?.[0]);
    console.log('Organisation:', organisationsRes.data?.[0]);
    console.log('Project:', projectsRes.data?.[0]);
    console.log('Project Phase:', projectPhasesRes.data?.[0]);

    // Test the upsert operation
    const { data, error } = await supabase
      .from('a_0900_active_entities')
      .upsert({
        user_id: tempUserId,
        company_id: companiesRes.data?.[0]?.id || null,
        organisation_id: organisationsRes.data?.[0]?.id || null,
        project_id: projectsRes.data?.[0]?.id || null,
        project_phase_id: projectPhasesRes.data?.[0]?.id || null
      }, {
        onConflict: 'user_id'
      });

    if (error) {
      console.error('❌ Upsert failed:', error);
    } else {
      console.log('✅ Upsert successful:', data);
    }

    // Test reading back the data
    const { data: readData, error: readError } = await supabase
      .from('a_0900_active_entities')
      .select('*')
      .eq('user_id', tempUserId)
      .single();

    if (readError) {
      console.error('❌ Read failed:', readError);
    } else {
      console.log('✅ Read successful:', readData);
    }

    // Clean up test data
    await supabase
      .from('a_0900_active_entities')
      .delete()
      .eq('user_id', tempUserId);

    console.log('✅ Test completed successfully');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testEntitiesSave().catch(console.error);

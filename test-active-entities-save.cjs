const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testActiveEntitiesSave() {
  console.log('Testing active entities save functionality...');
  
  try {
    // First, get some sample IDs from the tables
    const [companiesRes, organisationsRes, projectsRes, projectPhasesRes] = await Promise.all([
      supabase.from("companies").select("id, name").limit(1),
      supabase.from("organisations").select("id, name").limit(1),
      supabase.from("projects").select("id, name").limit(1),
      supabase.from("project_phases").select("id, name").limit(1)
    ]);

    console.log('Sample data available:');
    console.log('Company:', companiesRes.data?.[0]);
    console.log('Organisation:', organisationsRes.data?.[0]);
    console.log('Project:', projectsRes.data?.[0]);
    console.log('Project Phase:', projectPhasesRes.data?.[0]);

    // Generate a proper UUID for testing
    const { data: uuidData } = await supabase.rpc('gen_random_uuid');
    const testUserId = uuidData;
    
    console.log('\nUsing test user ID:', testUserId);

    // Test the upsert operation with proper UUID
    const { data, error } = await supabase
      .from('a_0900_active_entities')
      .upsert({
        user_id: testUserId,
        company_id: companiesRes.data?.[0]?.id || null,
        organisation_id: organisationsRes.data?.[0]?.id || null,
        project_id: projectsRes.data?.[0]?.id || null,
        project_phase_id: projectPhasesRes.data?.[0]?.id || null
      }, {
        onConflict: 'user_id'
      })
      .select();

    if (error) {
      console.error('❌ Upsert failed:', error);
    } else {
      console.log('✅ Upsert successful:', data);
    }

    // Test reading back the data
    const { data: readData, error: readError } = await supabase
      .from('a_0900_active_entities')
      .select('*')
      .eq('user_id', testUserId)
      .single();

    if (readError) {
      console.error('❌ Read failed:', readError);
    } else {
      console.log('✅ Read successful:', readData);
    }

    // Check if the table has any records at all
    const { data: allRecords, error: allError } = await supabase
      .from('a_0900_active_entities')
      .select('*');

    if (allError) {
      console.error('❌ Failed to read all records:', allError);
    } else {
      console.log(`\n📊 Total records in a_0900_active_entities: ${allRecords.length}`);
      if (allRecords.length > 0) {
        console.log('Sample record:', allRecords[0]);
      }
    }

    // Clean up test data
    await supabase
      .from('a_0900_active_entities')
      .delete()
      .eq('user_id', testUserId);

    console.log('\n✅ Test completed successfully');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testActiveEntitiesSave().catch(console.error);

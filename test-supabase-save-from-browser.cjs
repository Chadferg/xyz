const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testSupabaseSaveFromBrowser() {
  console.log('🧪 Testing Supabase save functionality (simulating browser behavior)...');
  
  try {
    // First, let's check what's currently in the table
    console.log('\n📊 Current records in a_0900_active_entities:');
    const { data: currentRecords, error: currentError } = await supabase
      .from('a_0900_active_entities')
      .select('*');

    if (currentError) {
      console.error('❌ Error reading current records:', currentError);
    } else {
      console.log(`Found ${currentRecords.length} records:`);
      currentRecords.forEach((record, index) => {
        console.log(`  Record ${index + 1}:`, {
          id: record.id,
          user_id: record.user_id,
          company_id: record.company_id,
          organisation_id: record.organisation_id,
          project_id: record.project_id,
          project_phase_id: record.project_phase_id,
          created_at: record.created_at,
          updated_at: record.updated_at
        });
      });
    }

    // Get sample data for testing
    const [companiesRes, organisationsRes, projectsRes, projectPhasesRes] = await Promise.all([
      supabase.from("companies").select("id, name").limit(1),
      supabase.from("organisations").select("id, name").limit(1),
      supabase.from("projects").select("id, name").limit(1),
      supabase.from("project_phases").select("id, name").limit(1)
    ]);

    console.log('\n📋 Sample data for testing:');
    console.log('Company:', companiesRes.data?.[0]);
    console.log('Organisation:', organisationsRes.data?.[0]);
    console.log('Project:', projectsRes.data?.[0]);
    console.log('Project Phase:', projectPhasesRes.data?.[0]);

    // Simulate the exact same save operation that the browser would do
    console.log('\n💾 Simulating browser save operation...');
    
    // This mimics what happens when user is not authenticated (development mode)
    const userId = null; // Same as in the browser code
    
    const { data: saveData, error: saveError } = await supabase
      .from('a_0900_active_entities')
      .upsert({
        user_id: userId,
        company_id: companiesRes.data?.[0]?.id || null,
        organisation_id: organisationsRes.data?.[0]?.id || null,
        project_id: projectsRes.data?.[0]?.id || null,
        project_phase_id: projectPhasesRes.data?.[0]?.id || null
      }, {
        onConflict: 'user_id'
      })
      .select();

    if (saveError) {
      console.error('❌ Save operation failed:', saveError);
      console.error('❌ Error details:', JSON.stringify(saveError, null, 2));
      
      // Let's check if it's a constraint issue
      if (saveError.code === '23505') {
        console.log('\n🔍 This is a unique constraint violation. Let\'s check the constraint:');
        
        // Try to read existing record with NULL user_id
        const { data: existingRecord, error: readError } = await supabase
          .from('a_0900_active_entities')
          .select('*')
          .is('user_id', null)
          .single();
          
        if (readError) {
          console.log('No existing record with NULL user_id found:', readError.message);
        } else {
          console.log('Found existing record with NULL user_id:', existingRecord);
          
          // Try to update it instead
          console.log('\n🔄 Trying to update existing record...');
          const { data: updateData, error: updateError } = await supabase
            .from('a_0900_active_entities')
            .update({
              company_id: companiesRes.data?.[0]?.id || null,
              organisation_id: organisationsRes.data?.[0]?.id || null,
              project_id: projectsRes.data?.[0]?.id || null,
              project_phase_id: projectPhasesRes.data?.[0]?.id || null
            })
            .is('user_id', null)
            .select();
            
          if (updateError) {
            console.error('❌ Update failed:', updateError);
          } else {
            console.log('✅ Update successful:', updateData);
          }
        }
      }
    } else {
      console.log('✅ Save operation successful:', saveData);
    }

    // Final check of all records
    console.log('\n📊 Final state of a_0900_active_entities:');
    const { data: finalRecords, error: finalError } = await supabase
      .from('a_0900_active_entities')
      .select('*');

    if (finalError) {
      console.error('❌ Error reading final records:', finalError);
    } else {
      console.log(`Total records: ${finalRecords.length}`);
      finalRecords.forEach((record, index) => {
        console.log(`  Record ${index + 1}:`, {
          id: record.id,
          user_id: record.user_id,
          company_id: record.company_id,
          organisation_id: record.organisation_id,
          project_id: record.project_id,
          project_phase_id: record.project_phase_id,
          updated_at: record.updated_at
        });
      });
    }

    console.log('\n✅ Supabase save test completed!');

  } catch (error) {
    console.error('❌ Test failed with exception:', error);
  }
}

testSupabaseSaveFromBrowser().catch(console.error);

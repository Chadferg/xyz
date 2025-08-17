// Test if timesheet_descriptions table exists
const SUPABASE_URL = 'https://mseizswoiwyewsidknta.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

async function testTimesheetTable() {
  try {
    console.log('🔍 Testing timesheet_descriptions table...');
    
    // Test timesheet_descriptions table
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/timesheet_descriptions?select=*&limit=1`,
      {
        headers: {
          'apikey': SERVICE_ROLE_KEY,
          'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ timesheet_descriptions table exists!');
      console.log('📊 Records found:', data.length);
      if (data.length > 0) {
        console.log('📋 Sample record:', JSON.stringify(data[0], null, 2));
      } else {
        console.log('💡 Table exists but is empty');
      }
    } else {
      const errorText = await response.text();
      console.log('❌ Error querying timesheet_descriptions:', response.status);
      console.log('📝 Error details:', errorText);
      
      if (errorText.includes('relation') && errorText.includes('does not exist')) {
        console.log('💡 The timesheet_descriptions table has not been created yet.');
        console.log('💡 Please run the SQL script: sql/create_timesheet_descriptions_table.sql');
      }
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testTimesheetTable();

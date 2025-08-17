// Test script to verify timesheet database functionality
import dotenv from 'dotenv';
dotenv.config();

// Simple HTTP-based test to check if the timesheet_descriptions table exists
async function testTimesheetTable() {
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    console.error('❌ Missing Supabase configuration in .env file');
    return;
  }

  try {
    console.log('🔍 Testing timesheet_descriptions table...');
    
    // Test if the table exists by querying it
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
      console.log('📊 Sample data count:', data.length);
      if (data.length > 0) {
        console.log('📋 Sample record:', JSON.stringify(data[0], null, 2));
      }
    } else {
      const errorText = await response.text();
      console.log('❌ Error querying timesheet_descriptions:', response.status, errorText);
      
      // Check if it's a "relation does not exist" error
      if (errorText.includes('relation') && errorText.includes('does not exist')) {
        console.log('💡 The timesheet_descriptions table may not be created yet.');
        console.log('💡 Please run the SQL script: sql/create_timesheet_descriptions_table.sql');
      }
    }
    
    // Also test projects table
    console.log('\n🔍 Testing projects table...');
    const projectsResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/projects?select=*&limit=3`,
      {
        headers: {
          'apikey': SERVICE_ROLE_KEY,
          'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (projectsResponse.ok) {
      const projectsData = await projectsResponse.json();
      console.log('✅ projects table exists!');
      console.log('📊 Projects found:', projectsData.length);
      if (projectsData.length > 0) {
        console.log('📋 Sample project:', projectsData[0].name);
      }
    } else {
      console.log('❌ Error querying projects:', projectsResponse.status);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testTimesheetTable();

// Simple test to check database connectivity
const SUPABASE_URL = 'https://mseizswoiwyewsidknta.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

async function testConnection() {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test projects table
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/projects?select=*&limit=1`,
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
      console.log('✅ Database connection successful!');
      console.log('📊 Projects table accessible');
      if (data.length > 0) {
        console.log('📋 Sample project:', data[0].name);
      }
    } else {
      console.log('❌ Error:', response.status, await response.text());
    }
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
  }
}

testConnection();

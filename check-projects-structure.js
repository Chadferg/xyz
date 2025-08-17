// Simple script to check projects table structure using fetch
import dotenv from 'dotenv';
dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing Supabase configuration in .env file');
  process.exit(1);
}

async function checkProjectsStructure() {
  try {
    console.log('Checking projects table structure...');
    
    // Test query to get column info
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
    
    if (!response.ok) {
      console.error('Error fetching projects:', response.status, await response.text());
      // Try to get table info using information schema
      console.log('Trying to get column information...');
      const columnsResponse = await fetch(
        `${SUPABASE_URL}/rest/v1/?select=column_name,data_type&table_name=projects`,
        {
          headers: {
            'apikey': SERVICE_ROLE_KEY,
            'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (columnsResponse.ok) {
        const columns = await columnsResponse.json();
        console.log('Available columns:', columns);
      } else {
        console.error('Error fetching column info:', columnsResponse.status);
      }
      return;
    }
    
    const data = await response.json();
    console.log('Projects table structure:');
    if (data && data.length > 0) {
      Object.keys(data[0]).forEach(key => {
        console.log(`  ${key}: ${typeof data[0][key]}`);
      });
    } else {
      console.log('No projects data found');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkProjectsStructure();

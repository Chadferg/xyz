import { createClient } from '@supabase/supabase-js';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Supabase URL:', supabaseUrl);
console.log('Service Key exists:', !!supabaseServiceKey);

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

try {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  
  console.log('Attempting to connect to Supabase...');
  
  // Test query to projects table to check structure
  supabase
    .from('projects')
    .select('*')
    .limit(1)
    .then(({ data, error }) => {
      if (error) {
        console.error('Supabase connection failed:', error);
        // Try sectors table as fallback
        return supabase
          .from('sectors')
          .select('*')
          .limit(1)
          .then(({ data: sectorData, error: sectorError }) => {
            if (sectorError) {
              console.error('Supabase connection failed for sectors:', sectorError);
            } else {
              console.log('Supabase connection successful!');
              console.log('Sample sectors data:', sectorData);
            }
            process.exit(0);
          });
      } else {
        console.log('Supabase connection successful!');
        console.log('Projects table structure:');
        if (data && data.length > 0) {
          Object.keys(data[0]).forEach(key => {
            console.log(`  ${key}: ${typeof data[0][key]}`);
          });
        } else {
          console.log('No projects data found');
        }
      }
      process.exit(0);
    })
    .catch(err => {
      console.error('Connection error:', err);
      process.exit(1);
    });
    
} catch (error) {
  console.error('Failed to create Supabase client:', error);
  process.exit(1);
}

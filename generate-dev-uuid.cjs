const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function generateDevUUID() {
  console.log('Generating a proper UUID for development use...');
  
  try {
    // Generate a proper UUID using Supabase
    const { data: uuid, error } = await supabase.rpc('gen_random_uuid');
    
    if (error) {
      console.error('Error generating UUID:', error);
      // Fallback to a manually created valid UUID
      const fallbackUUID = '00000000-0000-4000-8000-000000000001';
      console.log('Using fallback UUID:', fallbackUUID);
      return fallbackUUID;
    }
    
    console.log('Generated UUID:', uuid);
    return uuid;
  } catch (error) {
    console.error('Failed to generate UUID:', error);
    // Fallback to a manually created valid UUID
    const fallbackUUID = '00000000-0000-4000-8000-000000000001';
    console.log('Using fallback UUID:', fallbackUUID);
    return fallbackUUID;
  }
}

generateDevUUID().then(uuid => {
  console.log('\nUse this UUID in the code:', uuid);
}).catch(console.error);

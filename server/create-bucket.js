import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function createBucket() {
  console.log('Creating documents bucket...');
  console.log('Using URL prefix:', process.env.SUPABASE_URL?.substring(0, 20) + '...');
  
  const { data, error } = await supabase.storage.createBucket('documents', {
    public: false,
    allowedMimeTypes: ['*'],
    fileSizeLimit: 52428800 // 50MB
  });
  
  if (error) {
    console.error('Error creating bucket:', error);
    if (error.message.includes('already exists')) {
      console.log('✅ Bucket already exists, that\'s fine.');
    }
  } else {
    console.log('✅ Bucket created successfully:', data);
  }
}

createBucket().catch(console.error);

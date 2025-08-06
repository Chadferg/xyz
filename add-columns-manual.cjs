const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function addColumnsManually() {
  try {
    console.log('🔧 Adding columns manually to document_stores table...');
    
    // First, let's check the current table structure
    console.log('🔍 Checking current table structure...');
    const { data: currentData, error: currentError } = await supabase
      .from('document_stores')
      .select('*')
      .limit(1);
    
    if (currentError) {
      console.log('❌ Error checking table:', currentError.message);
      return;
    }
    
    console.log('📊 Current columns:', Object.keys(currentData[0] || {}));
    
    // Since we can't add columns via Supabase client, let's work with what we have
    // and update the stores with the information we can store
    
    console.log('\n🔧 Updating known stores with available information...');
    
    // Check if we can update the stores we know about
    const knownStores = [
      {
        name: '00435-Contracts post-award',
        updates: { 
          description: 'Flowise ID: 977a0660-2843-4ea0-bcd0-37e3194ceb1f | Discipline: 00435 | Security: high'
        }
      },
      {
        name: '00435-Contracts Post Award',
        updates: { 
          description: 'Flowise ID: a4172f65-250f-4f4f-8740-3169a51942af | Discipline: 00435 | Security: high | Status: inactive'
        }
      }
    ];
    
    for (const store of knownStores) {
      const { data, error } = await supabase
        .from('document_stores')
        .update(store.updates)
        .eq('name', store.name);
      
      if (error) {
        console.log('❌ Error updating', store.name, ':', error.message);
      } else {
        console.log('✅ Updated', store.name, 'with metadata');
      }
    }
    
    console.log('\n📋 Current store status:');
    const { data: stores, error: fetchError } = await supabase
      .from('document_stores')
      .select('name, description')
      .ilike('name', '%00435%');
    
    if (fetchError) {
      console.log('❌ Error fetching stores:', fetchError.message);
    } else {
      stores.forEach(store => {
        console.log(`  - ${store.name}`);
        console.log(`    ${store.description || 'No description'}`);
      });
    }
    
  } catch (err) {
    console.log('❌ Error:', err.message);
  }
}

addColumnsManually();

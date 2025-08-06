const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function runMigration() {
  try {
    console.log('🚀 Starting document_stores table migration...');
    
    // Read the SQL file
    const sqlContent = fs.readFileSync('add-document-stores-columns.sql', 'utf8');
    
    // Split into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📋 Found ${statements.length} SQL statements to execute`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      console.log(`\n${i + 1}. Executing: ${statement.substring(0, 60)}...`);
      
      try {
        // Use the SQL editor approach
        const { data, error } = await supabase
          .from('_sql_editor')
          .insert({ query: statement });
        
        if (error) {
          // Try direct query approach
          const { data: queryData, error: queryError } = await supabase
            .rpc('exec', { sql: statement });
          
          if (queryError) {
            console.log('❌ Error:', queryError.message);
          } else {
            console.log('✅ Success');
          }
        } else {
          console.log('✅ Success');
        }
      } catch (err) {
        console.log('❌ Error:', err.message);
      }
    }
    
    console.log('\n🔍 Verifying migration results...');
    
    // Check if columns were added
    const { data: stores, error: fetchError } = await supabase
      .from('document_stores')
      .select('name, flowise_id, discipline_code, security_level')
      .limit(5);
    
    if (fetchError) {
      console.log('❌ Error verifying:', fetchError.message);
    } else {
      console.log('✅ Migration verification:');
      stores.forEach(store => {
        console.log(`  - ${store.name} | ${store.discipline_code} | ${store.security_level} | ${store.flowise_id ? 'Has Flowise ID' : 'No Flowise ID'}`);
      });
    }
    
  } catch (err) {
    console.log('❌ Migration failed:', err.message);
  }
}

runMigration();

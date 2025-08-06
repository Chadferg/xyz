const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function runMigration() {
  try {
    console.log('Starting document system rationalization migration...');
    
    // Read the migration SQL file
    const migrationSQL = fs.readFileSync('sql/migrate-document-system-rationalization.sql', 'utf8');
    
    // Split the SQL into individual statements (rough approach)
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`Found ${statements.length} SQL statements to execute`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      // Skip comments and empty statements
      if (statement.startsWith('--') || statement.trim() === '') {
        continue;
      }
      
      console.log(`Executing statement ${i + 1}/${statements.length}...`);
      
      try {
        const { data, error } = await supabase.rpc('exec_sql', { 
          sql_query: statement + ';' 
        });
        
        if (error) {
          console.error(`Error in statement ${i + 1}:`, error);
          // Continue with other statements for non-critical errors
        } else {
          console.log(`Statement ${i + 1} executed successfully`);
        }
      } catch (err) {
        console.error(`Exception in statement ${i + 1}:`, err.message);
      }
    }
    
    console.log('Migration completed. Checking results...');
    
    // Verify the migration results
    const { data: categories, error: catError } = await supabase
      .from('document_categories')
      .select('*')
      .limit(5);
    
    if (catError) {
      console.error('Error checking document_categories:', catError);
    } else {
      console.log('Sample document categories:', categories);
    }
    
    // Check document mapping
    const { data: docs, error: docError } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('id, discipline, page_number, category_id')
      .limit(5);
    
    if (docError) {
      console.error('Error checking documents:', docError);
    } else {
      console.log('Sample documents with categories:', docs);
    }
    
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

runMigration();

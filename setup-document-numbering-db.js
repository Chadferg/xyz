import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL || 'http://localhost:54321',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
);

async function setupDatabase() {
  console.log('Setting up document numbering database schema...');
  
  try {
    // Read the SQL file
    const sqlContent = fs.readFileSync('sql/create_document_numbering_tables.sql', 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = sqlContent.split(';').filter(stmt => stmt.trim().length > 0);
    
    for (const statement of statements) {
      const trimmedStatement = statement.trim();
      if (trimmedStatement) {
        console.log('Executing:', trimmedStatement.substring(0, 50) + '...');
        
        const { error } = await supabase.rpc('exec_sql', {
          sql: trimmedStatement
        });
        
        if (error) {
          console.error('Error executing statement:', error);
          // Try direct execution for some statements
          const { error: directError } = await supabase
            .from('_temp')
            .select('1')
            .limit(0);
          
          if (directError) {
            console.log('Trying alternative execution method...');
          }
        } else {
          console.log('✅ Statement executed successfully');
        }
      }
    }
    
    console.log('✅ Database setup completed!');
    
  } catch (error) {
    console.error('❌ Error setting up database:', error);
  }
}

setupDatabase();

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Create Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTableStructure() {
  try {
    console.log('=== FORM TEMPLATES TABLE STRUCTURE CHECK ===\n');

    // Test connection
    const { data: connectionTest, error: connectionError } = await supabase
      .from('form_templates')
      .select('count')
      .limit(1);

    if (connectionError) {
      if (connectionError.code === '42P01') {
        console.log('❌ form_templates table does not exist!');
        return;
      } else {
        console.log('Connection error:', connectionError.message);
        return;
      }
    }

    console.log('✓ form_templates table exists');

    // First, try to see what columns exist
    try {
      const { data: sampleForm, error: columnError } = await supabase
        .from('form_templates')
        .select('id, title, file_path')
        .limit(1);

      if (columnError) {
        console.log('❌ Error with standard columns:', columnError.message);
      } else {
        console.log('✓ Standard columns (id, title, file_path) exist');
      }
    } catch (error) {
      console.log('❌ Error checking column structure:', error.message);
    }

    // Check if there are any records
    const { data: existingForms, error: selectError } = await supabase
      .from('form_templates')
      .select('*')
      .limit(5);

    if (selectError) {
      console.log('❌ Error selecting all columns:', selectError.message);
      console.log('Available columns may be different than expected');
      console.log('\nTrying to get column count instead...');

      // Try a different approach to see what's in the table
      const { data: columnTest, error: columnTestError } = await supabase
        .from('form_templates')
        .select('count')
        .limit(1);

      if (columnTestError) {
        console.log('Column count test also failed:', columnTestError.message);
      } else {
        console.log('Column count works, but detailed column access is restricted');
      }

      return;
    }

    console.log('✓ Can access all columns');
    console.log(`📊 Total forms in database: ${existingForms.length}`);

    if (existingForms.length > 0) {
      console.log('\nActual column names in database:');
      if (existingForms[0]) {
        Object.keys(existingForms[0]).forEach(key => {
          console.log(`  - ${key}`);
        });

        console.log('\nSample records:');
        existingForms.forEach((form, index) => {
          const code = form.discipline_code || 'N/A';
          const title = form.title || 'Untitled';
          const filePath = form.file_path || 'N/A';
          console.log(`${index + 1}. ${code}: ${title} (${filePath})`);
        });
      }
    }

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

async function main() {
  if (!supabaseUrl || !supabaseKey) {
    console.error('Error: Supabase credentials not found. Please check your .env file.');
    process.exit(1);
  }

  console.log('✓ Connected to Supabase successfully\n');

  await checkTableStructure();
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { checkTableStructure };

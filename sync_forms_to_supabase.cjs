const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

// Create Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkExistingForms() {
  console.log('Checking existing forms in form_templates table...\n');

  const { data: existingForms, error } = await supabase
    .from('form_templates')
    .select('*')
    .order('discipline');

  if (error) {
    console.error('Error fetching existing forms:', error);
    return [];
  }

  console.log(`Found ${existingForms.length} existing forms in database:`);
  existingForms.forEach(form => {
    console.log(`  - ${form.discipline}: ${form.name || 'Untitled'}`);
  });
  console.log('');

  return existingForms;
}

async function insertForm(form) {
  // Generate UUID for the id field
  const uuid = crypto.randomUUID();

  // Map discovered form data to actual table structure
  const formData = {
    id: uuid,
    name: form.title,
    description: form.description || `${form.discipline_name} - ${form.title}`,
    schema: JSON.stringify({
      fields: form.fields,
      file_path: form.full_path,
      content_length: form.content_length,
      form_type: form.form_type
    }),
    discipline: form.discipline_code,
    category: form.discipline_name,
    // organization_id: Will use default/null which is allowed in the table
    // version: 1,  // Version field causing issues - removing for now
    status: 'active',
    is_active: true
  };

  const { error } = await supabase
    .from('form_templates')
    .insert(formData);

  if (error) {
    console.error(`Error inserting form "${form.title}":`, error.message);
    return false;
  }

  console.log(`✓ Successfully inserted: ${form.discipline_code} - ${form.title}`);
  return true;
}

async function syncFormsToDatabase() {
  try {
    // Load discovered forms
    const formsData = JSON.parse(fs.readFileSync('all_forms_found.json', 'utf8'));
    console.log(`Loaded ${formsData.length} forms from discovery script.\n`);

    // Check existing forms in database
    const existingForms = await checkExistingForms();

    // Create a map of existing forms for quick lookup
    const existingFormMap = new Map();
    existingForms.forEach(form => {
      try {
        // Extract file_path from schema JSON if it exists
        let filePath = '';
        if (form.schema && typeof form.schema === 'string') {
          const schema = JSON.parse(form.schema);
          filePath = schema.file_path || '';
        } else if (form.schema && typeof form.schema === 'object') {
          filePath = form.schema.file_path || '';
        }

        const key = `${form.discipline}-${filePath}`;
        existingFormMap.set(key, form);
      } catch (error) {
        // If we can't parse schema, fall back to just discipline
        console.log(`Warning: Could not parse schema for form ${form.name || 'Unknown'}`);
        const key = `${form.discipline}-${form.name || ''}`;
        existingFormMap.set(key, form);
      }
    });

    // Filter out forms that already exist
    const newForms = formsData.filter(form => {
      const key = `${form.discipline_code}-${form.full_path}`;
      const exists = existingFormMap.has(key);

      if (exists) {
        console.log(`⏭️  Skipping existing form: ${form.discipline_code} - ${form.title}`);
      }

      return !exists;
    });

    console.log(`\nFound ${newForms.length} new forms to insert into database.\n`);

    if (newForms.length === 0) {
      console.log('No new forms to insert. All forms are already in the database.');
      return;
    }

    // Insert new forms
    let successCount = 0;
    let errorCount = 0;

    for (const form of newForms) {
      try {
        const success = await insertForm(form);
        if (success) {
          successCount++;
        } else {
          errorCount++;
        }
      } catch (error) {
        console.error(`Unexpected error processing form "${form.title}":`, error);
        errorCount++;
      }
    }

    console.log('\n=== SYNC SUMMARY ===');
    console.log(`Total forms discovered: ${formsData.length}`);
    console.log(`Existing forms in database: ${existingForms.length}`);
    console.log(`New forms inserted: ${successCount}`);
    console.log(`Errors: ${errorCount}`);

    if (errorCount === 0) {
      console.log('\n🎉 All forms have been successfully synced to the database!');
    } else {
      console.log('\n⚠️  Some forms could not be inserted. Check the errors above.');
    }

  } catch (error) {
    console.error('Error during sync process:', error);
    process.exit(1);
  }
}

async function main() {
  console.log('=== FORM TEMPLATES DATABASE SYNC ===\n');

  if (!supabaseUrl || !supabaseKey) {
    console.error('Error: Supabase credentials not found. Please check your .env file.');
    process.exit(1);
  }

  // Test connection
  try {
    const { data, error } = await supabase.from('form_templates').select('count').limit(1);
    if (error) {
      throw error;
    }
    console.log('✓ Connected to Supabase successfully');
  } catch (error) {
    console.error('Error connecting to Supabase:', error.message);
    process.exit(1);
  }

  await syncFormsToDatabase();
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { checkExistingForms, insertForm, syncFormsToDatabase };

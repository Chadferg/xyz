const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Create Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function getAllDisciplines() {
  const { data: disciplines, error } = await supabase
    .from('disciplines')
    .select('code, name')
    .order('code');

  if (error) {
    console.error('Error fetching disciplines:', error);
    return {};
  }

  const codeToName = {};
  disciplines.forEach(disc => {
    codeToName[disc.code] = disc.name;
  });

  console.log('=== COMPLETE DISCIPLINE MAPPING ===');
  Object.entries(codeToName).forEach(([code, name]) => {
    console.log(`${code} -> ${name}`);
  });

  return codeToName;
}

async function updateFormDisciplines() {
  console.log('\n=== UPDATING FORM TEMPLATES DISCIPLINE COLUMN ===\n');

  // Get all disciplines mapping
  const codeToName = await getAllDisciplines();

  // Get all forms that need updating (those with codes instead of names)
  const { data: formsToUpdate, error: selectError } = await supabase
    .from('form_templates')
    .select('id, discipline, name')
    .order('discipline');

  if (selectError) {
    console.error('Error selecting forms:', selectError);
    return;
  }

  console.log(`\nFound ${formsToUpdate.length} forms to check for updates`);

  let updateCount = 0;

  // Update each form's discipline if it's a code that needs replacement
  for (const form of formsToUpdate) {
    const currentDiscipline = form.discipline;

    // Check if this is a code that should be replaced with a name
    if (codeToName[currentDiscipline]) {
      const newDisciplineName = codeToName[currentDiscipline];

      console.log(`Updating: ${form.name}`);
      console.log(`  FROM: "${currentDiscipline}"`);
      console.log(`  TO: "${newDisciplineName}"`);

      // Update the form
      const { error: updateError } = await supabase
        .from('form_templates')
        .update({ discipline: newDisciplineName })
        .eq('id', form.id);

      if (updateError) {
        console.error(`❌ Error updating form ${form.name}:`, updateError);
      } else {
        console.log(`✓ Successfully updated ${form.name}`);
        updateCount++;
      }

    } else {
      // This might already be a name, not a code
      console.log(`⏭️  Skipping: ${form.name} (${currentDiscipline} already looks correct)`);
    }
  }

  console.log(`\n=== UPDATE SUMMARY ===`);
  console.log(`Total forms processed: ${formsToUpdate.length}`);
  console.log(`Forms updated: ${updateCount}`);
  console.log(`Forms already correct: ${formsToUpdate.length - updateCount}`);

  if (updateCount > 0) {
    console.log('\n✅ Discipline column updates completed successfully!');
  } else {
    console.log('\nℹ️  No updates needed - disciplines are already correct.');
  }

  return updateCount;
}

if (require.main === module) {
  updateFormDisciplines().catch(console.error);
}

module.exports = { getAllDisciplines, updateFormDisciplines };

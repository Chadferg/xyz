const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDescriptionValues() {
  console.log('=== CHECKING FORM DESCRIPTION VALUES ===\n');

  const { data: forms, error } = await supabase
    .from('form_templates')
    .select('id, name, description, discipline')
    .order('id');

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log(`Found ${forms.length} forms. Checking description values:\n`);

  let invalidDescriptions = 0;
  let formsWithHtml = [];

  forms.forEach((form, index) => {
    console.log(`${index + 1}. ${form.name}`);
    console.log(`   Discipline: ${form.discipline}`);
    console.log(`   Description: "${form.description}"`);

    // Check if description contains HTML or invalid content
    if (form.description && (
        form.description.includes('>') ||
        form.description.includes('<') ||
        form.description.includes('*') ||
        form.description.includes('Section') ||
        form.description.startsWith('"'))) {

      console.log(`   ❌ INVALID DESCRIPTION DETECTED`);
      invalidDescriptions++;
      formsWithHtml.push(form);

      // Show a cleaned version suggestion
      const cleanedDescription = form.description
        .replace(/^"?\s*/, '') // Remove leading quotes and spaces
        .replace(/["*]+$/, '') // Remove trailing quotes and asterisks
        .split('>')[1] || form.description; // Extract content after '>' if present

      console.log(`   Suggested clean: "${cleanedDescription}"`);
    } else if (!form.description || form.description.trim() === '') {
      console.log(`   ⚠️  Missing or empty description`);
      invalidDescriptions++;
    } else {
      console.log(`   ✅ Valid description`);
    }
    console.log('');
  });

  console.log(`=== SUMMARY ===`);
  console.log(`Total forms: ${forms.length}`);
  console.log(`Forms with valid descriptions: ${forms.length - invalidDescriptions}`);
  console.log(`Forms with invalid/missing descriptions: ${invalidDescriptions}`);
  console.log(`Forms with HTML content: ${formsWithHtml.length}`);

  if (invalidDescriptions > 0) {
    console.log('\n❌ Issues found with descriptions. Need to fix them.');
    return formsWithHtml; // Return forms that need fixing
  } else {
    console.log('\n✅ All description values look correct!');
    return [];
  }
}

async function getDisciplineNames() {
  const { data: disciplines, error } = await supabase
    .from('disciplines')
    .select('code, name')
    .order('code');

  if (error) {
    console.error('Error fetching discipline names:', error);
    return {};
  }

  const codeToName = {};
  disciplines.forEach(disc => {
    codeToName[disc.code] = disc.name;
  });

  return codeToName;
}

async function updateDescriptionValues() {
  console.log('\n=== UPDATING FORM DESCRIPTIONS ===\n');

  // Get discipline mapping to create better descriptions
  const disciplineNames = await getDisciplineNames();

  const { data: forms, error } = await supabase
    .from('form_templates')
    .select('id, name, description, discipline')
    .order('discipline');

  if (error) {
    console.error('Error fetching forms:', error);
    return;
  }

  let updateCount = 0;

  for (const form of forms) {
    let needsUpdate = false;
    let newDescription = form.description;

    // Handle missing descriptions
    if (!form.description || form.description.trim() === '') {
      newDescription = `${form.discipline} - ${form.name}`;
      needsUpdate = true;
      console.log(`Creating description for ${form.name}: "${newDescription}"`);
    }
    // Handle HTML/formatting issues
    else if (form.description.includes('>') || form.description.includes('<') ||
             form.description.includes('*') || form.description.startsWith('"')) {

      // Parse out the useful content
      let cleanDescription = form.description
        .replace(/^"?\s*/, '') // Remove leading quotes and spaces
        .replace(/["*]+$/, '') // Remove trailing quotes and asterisks
        .split('>')[1] || form.description; // Extract content after '>'

      // If the cleaning left us with little content, create a better description
      if (cleanDescription.length < 10) {
        cleanDescription = `${form.discipline} - ${form.name} form`;
      }

      newDescription = cleanDescription;
      needsUpdate = true;
      console.log(`Cleaning ${form.name}:`);
      console.log(`  FROM: "${form.description}"`);
      console.log(`  TO: "${newDescription}"`);
    }

    if (needsUpdate) {
      // Update the description
      const { error: updateError } = await supabase
        .from('form_templates')
        .update({ description: newDescription })
        .eq('id', form.id);

      if (updateError) {
        console.error(`❌ Error updating ${form.name}:`, updateError);
      } else {
        console.log(`✓ Successfully updated ${form.name}`);
        updateCount++;
      }
    }
  }

  console.log(`\n=== UPDATE SUMMARY ===`);
  console.log(`Total forms processed: ${forms.length}`);
  console.log(`Forms updated: ${updateCount}`);

  return updateCount;
}

// Run both checks in sequence
async function main() {
  const formsToFix = await checkDescriptionValues();

  if (formsToFix.length > 0) {
    console.log(`\nFound ${formsToFix.length} forms with description issues.`);
    console.log('Would you like to fix these?');

    // For now, auto-fix the issues
    console.log('\nAuto-fixing description issues...');
    const updateCount = await updateDescriptionValues();

    console.log(`\n✅ Fixed ${updateCount} form descriptions.`);
  } else {
    console.log('No fixes needed.');
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { checkDescriptionValues, updateDescriptionValues };

xconst { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function cleanDescriptionValue(description) {
  if (!description) return '';

  return description
    .replace(/^\s*['"]*/, '') // Remove leading quotes and spaces
    .replace(/["']*\s*$/, '') // Remove trailing quotes
    .replace(/\*+$/, '') // Remove trailing asterisks
    .replace(/<\s*h[1-6][^>]*>.*?<\/\s*h[1-6]\s*>/gi, '') // Remove h1-h6 tags
    .replace(/<\s*strong[^>]*>.*?<\/\s*strong\s*>/gi, '') // Remove strong tags
    .replace(/<\s*em[^>]*>.*?<\/\s*em\s*>/gi, '') // Remove em tags
    .replace(/<\s*p[^>]*>.*?<\/\s*p\s*>/gi, '') // Remove p tags
    .replace(/<[^>]*>/g, '') // Remove any remaining HTML tags
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .trim(); // Remove leading/trailing whitespace
}

async function cleanAllDescriptions() {
  console.log('=== CLEANING ALL FORM DESCRIPTIONS ===\n');

  const { data: forms, error } = await supabase
    .from('form_templates')
    .select('id, name, description, discipline')
    .order('id');

  if (error) {
    console.error('Error fetching forms:', error);
    return;
  }

  console.log(`Found ${forms.length} forms to check.\n`);

  let updateCount = 0;
  let warningsShown = 0;

  for (const form of forms) {
    if (!form.description) continue;

    const originalDesc = form.description;
    const cleanedDesc = cleanDescriptionValue(originalDesc);

    // Only update if the description changed significantly
    if (cleanedDesc !== originalDesc && Math.abs(cleanedDesc.length - originalDesc.length) > 5) {

      if (warningsShown < 5) { // Limit output
        console.log(`Cleaning: ${form.name}`);
        console.log(`  FROM: "${originalDesc}"`);
        console.log(`  TO: "${cleanedDesc}"`);
        warningsShown++;
      }

      const { error: updateError } = await supabase
        .from('form_templates')
        .update({ description: cleanedDesc })
        .eq('id', form.id);

      if (updateError) {
        console.error(`❌ Error updating ${form.name}:`, updateError);
      } else {
        if (warningsShown < 5) {
          console.log(`✓ Updated ${form.name}\n`);
        }
        updateCount++;
      }
    }
  }

  // Handle completely empty descriptions
  const emptyDescForms = forms.filter(form => !form.description || form.description.trim() === '');
  for (const form of emptyDescForms) {
    const defaultDescription = `${form.discipline} - ${form.name} form`;
    console.log(`Adding description for ${form.name}: "${defaultDescription}"`);

    const { error: updateError } = await supabase
      .from('form_templates')
      .update({ description: defaultDescription })
      .eq('id', form.id);

    if (updateError) {
      console.error(`❌ Error updating ${form.name}:`, updateError);
    } else {
      updateCount++;
    }
  }

  console.log(`\n=== CLEANING COMPLETE ===`);
  console.log(`Total forms processed: ${forms.length}`);
  console.log(`Forms updated: ${updateCount}`);
  console.log(`Empty descriptions filled: ${emptyDescForms.length}`);

  return updateCount;
}

if (require.main === module) {
  cleanAllDescriptions().catch(console.error);
}

module.exports = { cleanDescriptionValue, cleanAllDescriptions };

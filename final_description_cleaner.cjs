const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function cleanDescriptionValue(description) {
  if (!description || typeof description !== 'string') return '';

  let cleaned = description;

  // Remove JavaScript-related content
  cleaned = cleaned
    .replace(/s,\s*you\s*can:\\n'\s*\+\s*$/gi, '') // Remove "s, you can:\n' +"
    .replace(/,\s*you\s*can:\\n'\s*\+\s*$/gi, '') // Remove ", you can:\n' +"
    .replace(/^\s*Section\s*-->\s*$/gi, '') // Remove "Section -->"
    .replace(/\s*Section\s*-->\s*$/gi, '') // Remove trailing "Section -->"
    .replace(/\s*-->\s*$/gi, '') // Remove trailing "-->"

  // Remove HTML-related content
  cleaned = cleaned
    .replace(/>\s*[^*]*\*\s*$/gi, '') // Remove ">Section name *" patterns
    .replace(/^>\s*[^*]*\*\s*$/gi, '') // Remove ">Section name *" at start
    .replace(/<\s*!--[^>]*-->/gi, '') // Remove HTML comments
    .replace(/<\s*h[1-6][^>]*>.*?<\/\s*h[1-6]\s*>/gi, '') // Remove h1-h6 tags
    .replace(/<\s*strong[^>]*>.*?<\/\s*strong\s*>/gi, '') // Remove strong tags
    .replace(/<\s*em[^>]*>.*?<\/\s*em\s*>/gi, '') // Remove em tags
    .replace(/<\s*p[^>]*>.*?<\/\s*p\s*>/gi, '') // Remove p tags
    .replace(/<[^>]*>/g, '') // Remove any remaining HTML tags

  // Remove quotes and formatting artifacts
  cleaned = cleaned
    .replace(/^['"]*\s*/, '') // Remove leading quotes and spaces
    .replace(/\s*['"]*\s*$/, '') // Remove trailing quotes and spaces
    .replace(/\*+$/, '') // Remove trailing asterisks
    .replace(/,\s*$/g, '') // Remove trailing commas
    .replace(/\n\s*,?\s*$/g, '') // Remove newlines and trailing commas
    .replace(/'?\s*\+\s*$/g, '') // Remove JavaScript concatenation artifacts

  // Clean up whitespace
  cleaned = cleaned
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .trim(); // Remove leading/trailing whitespace

  return cleaned;
}

function generateBetterDescriptions(form) {
  // If we have a clean description after cleaning
  if (form.discipline && form.name) {
    return `${form.discipline} - ${form.name}`;
  }
  return '';
}

async function finalCleaningPass() {
  console.log('=== FINAL DESCRIPTION CLEANING PASS ===\n');

  const { data: forms, error } = await supabase
    .from('form_templates')
    .select('id, name, description, discipline')
    .order('id');

  if (error) {
    console.error('Error fetching forms:', error);
    return;
  }

  console.log(`Found ${forms.length} forms to clean.\n`);

  let updateCount = 0;
  let problemsFound = [];

  for (const form of forms) {
    const originalDesc = form.description || '';
    const cleanedOnce = cleanDescriptionValue(originalDesc);

    let finalDesc = cleanedOnce;

    // Ensure cleanedOnce is a string
    const safeCleanedOnce = typeof cleanedOnce === 'string' ? cleanedOnce : '';

    // Check for specific problematic patterns
    if (safeCleanedOnce.length < 5 ||
        safeCleanedOnce.includes('you can') ||
        safeCleanedOnce.includes('Section') ||
        safeCleanedOnce.includes('-->') ||
        safeCleanedOnce.includes('\\n') ||
        safeCleanedOnce.includes('\\') ||
        /^[^a-zA-Z]*$/.test(safeCleanedOnce)) { // Only non-alphabetic characters

      problemsFound.push({
        form: form.name,
        original: originalDesc,
        current: cleanedOnce
      });

      // Generate a completely new description
      finalDesc = generateBetterDescriptions(form);
      console.log(`🔄 Replacing entirely: ${form.name}`);
      console.log(`  Original: "${originalDesc}"`);
      console.log(`  New: "${finalDesc}"`);
    } else if (originalDesc !== cleanedOnce) {
      // We made some improvements
      console.log(`🧹 Cleaned: ${form.name}`);
      console.log(`  FROM: "${originalDesc}"`);
      console.log(`  TO: "${cleanedOnce}"`);
    }

    if (originalDesc !== finalDesc) {
      const { error: updateError } = await supabase
        .from('form_templates')
        .update({ description: finalDesc })
        .eq('id', form.id);

      if (updateError) {
        console.error(`❌ Error updating ${form.name}:`, updateError);
      } else {
        console.log(`✓ Updated ${form.name}\n`);
        updateCount++;
      }
    }
  }

  console.log(`=== PROBLEMATIC DESCRIPTIONS FOUND ===`);
  console.log(`Total problematic: ${problemsFound.length}`);
  if (problemsFound.length > 0) {
    console.log('Specific issues:');
    problemsFound.forEach((problem, index) => {
      console.log(`${index + 1}. ${problem.form}: "${problem.current}"`);
    });
  }

  console.log(`\n=== FINAL CLEANING SUMMARY ===`);
  console.log(`Total forms processed: ${forms.length}`);
  console.log(`Forms updated: ${updateCount}`);
  console.log(`Issues identified: ${problemsFound.length}`);

  return { updateCount, problemsFound };
}

if (require.main === module) {
  finalCleaningPass().catch(console.error);
}

module.exports = { cleanDescriptionValue, finalCleaningPass, generateBetterDescriptions };

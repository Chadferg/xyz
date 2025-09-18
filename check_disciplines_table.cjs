const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Create Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDisciplinesStructure() {
  try {
    console.log('=== DISCIPLINES TABLE CHECK ===\n');

    // Check disciplines table structure
    const { data: disciplines, error: discError } = await supabase
      .from('disciplines')
      .select('*')
      .limit(10);

    if (discError) {
      console.log('❌ Disciplines table error:', discError.message);
    } else {
      console.log('✓ Disciplines table found:');
      if (disciplines.length > 0) {
        console.log('Sample disciplines:');
        disciplines.forEach(disc => {
          console.log(`  - Code: ${disc.code || disc.discipline_code} | Name: ${disc.name || disc.discipline_name}`);
        });
        console.log(`\nAvailable columns: ${Object.keys(disciplines[0]).join(', ')}`);
      }
    }

    console.log('\n=== CURRENT FORM_TEMPLATES DISCIPLINE VALUES ===\n');

    // Check current form_templates discipline values
    const { data: formDisciplines, error: formError } = await supabase
      .from('form_templates')
      .select('id, discipline, name')
      .order('discipline');

    if (formError) {
      console.log('❌ Form templates query error:', formError.message);
    } else {
      const uniqueDisciplines = [...new Set(formDisciplines.map(f => f.discipline))];
      console.log('Current discipline values in form_templates:');
      uniqueDisciplines.forEach(disc => {
        console.log(`  - "${disc}"`);
      });
    }

    return { disciplines, formDisciplines };

  } catch (error) {
    console.error('Error:', error);
  }
}

async function createDisciplineMapping() {
  const { disciplines } = await checkDisciplinesStructure();

  if (!disciplines || disciplines.length === 0) {
    console.log('❌ No disciplines found to create mapping');
    return {};
  }

  // Create mapping from code to name
  const codeToNameMapping = {};
  disciplines.forEach(disc => {
    const code = disc.code || disc.discipline_code;
    const name = disc.name || disc.discipline_name;
    if (code && name) {
      codeToNameMapping[code] = name;
    }
  });

  console.log('\n=== DISCIPLINE CODE TO NAME MAPPING ===');
  Object.entries(codeToNameMapping).forEach(([code, name]) => {
    console.log(`${code} -> ${name}`);
  });

  return codeToNameMapping;
}

if (require.main === module) {
  checkDisciplinesStructure().then(() => {
    return createDisciplineMapping();
  }).catch(console.error);
}

module.exports = { checkDisciplinesStructure, createDisciplineMapping };

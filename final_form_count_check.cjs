const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Create Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function getFinalCount() {
  const { data: allForms, error } = await supabase
    .from('form_templates')
    .select('discipline, name')
    .order('discipline');

  if (error) {
    console.error('Error:', error.message);
    return;
  }

  console.log(`\n=== FINAL FORM COUNT CHECK ===`);
  console.log(`📊 Total forms in database: ${allForms.length}`);

  // Group by discipline
  const formsByDiscipline = allForms.reduce((acc, form) => {
    if (!acc[form.discipline]) {
      acc[form.discipline] = [];
    }
    acc[form.discipline].push(form);
    return acc;
  }, {});

  console.log('\nForms by discipline:');
  Object.entries(formsByDiscipline).forEach(([code, forms]) => {
    console.log(`${code}: ${forms.length} forms`);
    forms.forEach(form => {
      console.log(`  - ${form.name}`);
    });
  });

  console.log(`\n🎉 Task completed successfully! ${allForms.length} forms now captured in form_templates table.`);
}

if (require.main === module) {
  getFinalCount().catch(console.error);
}

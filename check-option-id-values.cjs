const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function checkOptionIdValues() {
  console.log('=== CHECKING OPTION_ID VALUES ===\n');
  
  try {
    const { data: accordionSections, error } = await supabase
      .from('accordion_sections')
      .select('section_key, title, option_id')
      .order('option_id');
    
    if (error) {
      console.log('Error:', error.message);
      return;
    }
    
    console.log('Current option_id values:');
    accordionSections.forEach(section => {
      console.log(`  ${section.section_key}: option_id=${section.option_id}, title="${section.title}"`);
    });
    
    // Find the max option_id to know what to start from
    const maxOptionId = Math.max(...accordionSections.map(s => s.option_id || 0));
    console.log(`\nMax option_id: ${maxOptionId}`);
    console.log(`Next available option_id: ${maxOptionId + 1}`);
    
  } catch (e) {
    console.log('Error:', e.message);
  }
}

checkOptionIdValues();

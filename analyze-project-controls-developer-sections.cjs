const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function analyzeTargetSections() {
  console.log('=== ANALYZING PROJECT CONTROLS AND DEVELOPER SECTIONS ===\n');
  
  // Get Project Controls main section (02000)
  const { data: projectControls, error: pcError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02000')
    .eq('hierarchy_level', 0)
    .eq('is_active', true);
    
  console.log('PROJECT CONTROLS MAIN SECTION (02000):');
  if (pcError) {
    console.error('Error:', pcError);
  } else if (projectControls.length === 0) {
    console.log('❌ No active 02000 Project Controls main section found');
  } else {
    projectControls.forEach(page => {
      console.log(`✅ ${page.page_prefix} - ${page.page_name} (ID: ${page.id})`);
      console.log(`   Parent: ${page.parent_page_id || 'NULL'}, Level: ${page.hierarchy_level}`);
    });
  }
  
  // Get Developer main section (00872)
  const { data: developer, error: devError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00872')
    .eq('hierarchy_level', 0)
    .eq('is_active', true);
    
  console.log('\nDEVELOPER MAIN SECTION (00872):');
  if (devError) {
    console.error('Error:', devError);
  } else if (developer.length === 0) {
    console.log('❌ No active 00872 Developer main section found');
  } else {
    developer.forEach(page => {
      console.log(`✅ ${page.page_prefix} - ${page.page_name} (ID: ${page.id})`);
      console.log(`   Parent: ${page.parent_page_id || 'NULL'}, Level: ${page.hierarchy_level}`);
    });
  }
  
  console.log('\n=== CHECKING EXISTING SUB-SECTIONS ===\n');
  
  // Check for existing sub-sections under Project Controls
  if (projectControls && projectControls.length > 0) {
    const pcMainId = projectControls[0].id;
    const { data: pcSubs } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', pcMainId)
      .eq('is_active', true)
      .order('page_prefix');
      
    console.log('PROJECT CONTROLS SUB-SECTIONS:');
    if (pcSubs && pcSubs.length > 0) {
      pcSubs.forEach(page => {
        console.log(`  - ${page.page_prefix} - ${page.page_name} (Level: ${page.hierarchy_level})`);
      });
    } else {
      console.log('  No sub-sections found');
    }
  }
  
  // Check for existing sub-sections under Developer
  if (developer && developer.length > 0) {
    const devMainId = developer[0].id;
    const { data: devSubs } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', devMainId)
      .eq('is_active', true)
      .order('page_prefix');
      
    console.log('\nDEVELOPER SUB-SECTIONS:');
    if (devSubs && devSubs.length > 0) {
      devSubs.forEach(page => {
        console.log(`  - ${page.page_prefix} - ${page.page_name} (Level: ${page.hierarchy_level})`);
      });
    } else {
      console.log('  No sub-sections found');
    }
  }
  
  console.log('\n=== LOOKING FOR POTENTIAL SUB-SECTIONS ===\n');
  
  // Look for sections that might be sub-sections of Project Controls
  const { data: allPages } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .order('page_prefix');
    
  if (allPages) {
    // Find sections that might belong under Project Controls (02000)
    const projectControlsRelated = allPages.filter(page => {
      const prefix = page.page_prefix;
      const name = page.page_name.toLowerCase();
      
      // Look for prefixes in 020xx range or names containing project control related terms
      return (prefix.startsWith('020') && prefix !== '02000') ||
             name.includes('scheduling') ||
             name.includes('quantity') ||
             name.includes('estimating') ||
             name.includes('planning');
    });
    
    console.log('POTENTIAL PROJECT CONTROLS SUB-SECTIONS:');
    projectControlsRelated.forEach(page => {
      console.log(`  - ${page.page_prefix} - ${page.page_name}`);
      console.log(`    Current Parent: ${page.parent_page_id || 'NULL'}, Level: ${page.hierarchy_level}`);
    });
    
    // Find sections that might belong under Developer (00872)
    const developerRelated = allPages.filter(page => {
      const prefix = page.page_prefix;
      const name = page.page_name.toLowerCase();
      
      // Look for prefixes in 0087x range or developer-related terms
      return (prefix.startsWith('0087') && prefix !== '00872') ||
             (prefix.startsWith('872') && prefix !== '00872') ||
             (name.includes('developer') && prefix !== '00872') ||
             name.includes('settings');
    });
    
    console.log('\nPOTENTIAL DEVELOPER SUB-SECTIONS:');
    developerRelated.forEach(page => {
      console.log(`  - ${page.page_prefix} - ${page.page_name}`);
      console.log(`    Current Parent: ${page.parent_page_id || 'NULL'}, Level: ${page.hierarchy_level}`);
    });
  }
}

analyzeTargetSections().catch(console.error);

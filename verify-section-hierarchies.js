import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function verifySectionHierarchy(sectionPrefix, sectionName) {
  console.log(`\n=== ${sectionName.toUpperCase()} SECTION HIERARCHY ===`);
  
  // Get main section
  const { data: mainSection, error: mainError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', sectionPrefix)
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (mainError || !mainSection || mainSection.length === 0) {
    console.log(`❌ No active main ${sectionName} section found`);
    return;
  }
  
  const mainPage = mainSection[0];
  console.log(`✅ Main Section: ${mainPage.page_prefix} - ${mainPage.page_name} (ID: ${mainPage.page_id})`);
  
  // Get all children of main section
  const { data: children, error: childrenError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainPage.page_id)
    .eq('is_active', true)
    .order('display_order');
    
  if (childrenError) {
    console.log(`❌ Error fetching children:`, childrenError);
    return;
  }
  
  console.log(`📊 Found ${children.length} child pages:`);
  
  if (children.length === 0) {
    console.log(`📋 Structure: Main button with direct links only`);
    console.log(`   ${mainPage.page_prefix} - ${mainPage.page_name} (main button)`);
    console.log(`     ├── ${mainPage.page_prefix} - ${mainPage.page_name} (direct link)`);
    
    // Check for standard links directly under main
    const { data: standardLinks } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', mainPage.page_id)
      .eq('is_standard_link', true)
      .eq('is_active', true)
      .order('display_order');
      
    if (standardLinks && standardLinks.length > 0) {
      standardLinks.forEach(link => {
        console.log(`     ├── ${link.page_prefix} - ${link.page_name} (standard link)`);
      });
    }
  } else {
    console.log(`📋 Structure: Main button with sub-buttons`);
    console.log(`   ${mainPage.page_prefix} - ${mainPage.page_name} (main button)`);
    console.log(`     ├── ${mainPage.page_prefix} - ${mainPage.page_name} (direct link)`);
    
    // Check for standard links directly under main
    const { data: mainStandardLinks } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', mainPage.page_id)
      .eq('is_standard_link', true)
      .eq('is_active', true)
      .order('display_order');
      
    if (mainStandardLinks && mainStandardLinks.length > 0) {
      mainStandardLinks.forEach(link => {
        console.log(`     ├── ${link.page_prefix} - ${link.page_name} (standard link)`);
      });
    }
    
    // Check each sub-button
    for (const child of children) {
      if (!child.is_standard_link) { // Skip standard links, only show sub-buttons
        console.log(`     └── ${child.page_prefix} - ${child.page_name} (sub-button)`);
        
        // Get children of this sub-button
        const { data: subChildren } = await supabase
          .from('pages')
          .select('*')
          .eq('parent_page_id', child.page_id)
          .eq('is_active', true)
          .order('display_order');
          
        if (subChildren && subChildren.length > 0) {
          const standardLinks = subChildren.filter(page => page.is_standard_link);
          const selfLinks = subChildren.filter(page => !page.is_standard_link);
          
          selfLinks.forEach((link, index) => {
            const isLast = index === selfLinks.length - 1 && standardLinks.length === 0;
            console.log(`         ${isLast ? '└──' : '├──'} ${link.page_prefix} - ${link.page_name} (self-link)`);
          });
          
          standardLinks.forEach((link, index) => {
            const isLast = index === standardLinks.length - 1;
            console.log(`         ${isLast ? '└──' : '├──'} ${link.page_prefix} - ${link.page_name} (standard link)`);
          });
        }
      }
    }
  }
}

async function verifyAllSections() {
  console.log('🔍 VERIFYING ACCORDION SECTION HIERARCHIES');
  console.log('==========================================');
  
  // Verify each section mentioned in the task
  await verifySectionHierarchy('00400', 'Contracts');
  await verifySectionHierarchy('00800', 'Design');
  await verifySectionHierarchy('00872', 'Developer');
  await verifySectionHierarchy('02050', 'IT');
  await verifySectionHierarchy('02000', 'Project Controls');
  
  console.log('\n✅ HIERARCHY VERIFICATION COMPLETE');
}

verifyAllSections().catch(console.error);

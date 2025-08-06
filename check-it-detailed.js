import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function checkITDetail() {
  console.log('🔍 DETAILED IT SECTION ANALYSIS');
  console.log('===============================');
  
  // Get main IT section
  const { data: mainIT, error: mainError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02050')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (mainError) {
    console.error('Error fetching main IT section:', mainError);
    return;
  }
    
  if (mainIT && mainIT.length > 0) {
    const mainITPage = mainIT[0];
    console.log('Main IT Section:');
    console.log(`  ID: ${mainITPage.page_id}`);
    console.log(`  Name: ${mainITPage.page_name}`);
    console.log(`  Slug: ${mainITPage.page_slug}`);
    console.log(`  Prefix: ${mainITPage.page_prefix}`);
    
    // Get all children
    const { data: children, error: childrenError } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', mainITPage.page_id)
      .eq('is_active', true)
      .order('page_prefix');
      
    if (childrenError) {
      console.error('Error fetching children:', childrenError);
      return;
    }
      
    console.log(`\nChildren (${children.length}):`);
    children.forEach((child, index) => {
      console.log(`  ${index + 1}. Prefix: ${child.page_prefix}, Name: ${child.page_name}, ID: ${child.page_id}`);
      console.log(`     Is Standard Link: ${child.is_standard_link}, Slug: ${child.page_slug}`);
    });
    
    // Check for duplicate 02050 entries
    const duplicate02050 = children.filter(child => child.page_prefix === '02050');
    if (duplicate02050.length > 0) {
      console.log('\n⚠️  DUPLICATE 02050 ENTRIES FOUND:');
      duplicate02050.forEach((dup, index) => {
        console.log(`  ${index + 1}. ID: ${dup.page_id}, Name: ${dup.page_name}, Standard Link: ${dup.is_standard_link}`);
      });
    }
    
    // Check all 02050 pages in system
    console.log('\n🔍 ALL 02050 PAGES IN SYSTEM:');
    const { data: all02050, error: all02050Error } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '02050')
      .eq('is_active', true)
      .order('parent_page_id');
      
    if (!all02050Error && all02050) {
      all02050.forEach((page, index) => {
        console.log(`  ${index + 1}. ID: ${page.page_id}, Name: ${page.page_name}, Parent: ${page.parent_page_id || 'NULL'}`);
      });
    }
  } else {
    console.log('❌ No main IT section found');
  }
}

checkITDetail().catch(console.error);

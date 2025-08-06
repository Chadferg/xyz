import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function checkPCDetail() {
  console.log('🔍 DETAILED PROJECT CONTROLS SECTION ANALYSIS');
  console.log('=============================================');
  
  // Get main Project Controls section
  const { data: mainPC, error: mainError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02000')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (mainError) {
    console.error('Error fetching main Project Controls section:', mainError);
    return;
  }
    
  if (mainPC && mainPC.length > 0) {
    const mainPCPage = mainPC[0];
    console.log('Main Project Controls Section:');
    console.log(`  ID: ${mainPCPage.page_id}`);
    console.log(`  Name: ${mainPCPage.page_name}`);
    console.log(`  Slug: ${mainPCPage.page_slug}`);
    console.log(`  Prefix: ${mainPCPage.page_prefix}`);
    
    // Get all children
    const { data: children, error: childrenError } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', mainPCPage.page_id)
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
    
    // Check for duplicate 02000 entries
    const duplicate02000 = children.filter(child => child.page_prefix === '02000');
    if (duplicate02000.length > 0) {
      console.log('\n⚠️  DUPLICATE 02000 ENTRIES FOUND:');
      duplicate02000.forEach((dup, index) => {
        console.log(`  ${index + 1}. ID: ${dup.page_id}, Name: ${dup.page_name}, Standard Link: ${dup.is_standard_link}`);
      });
    }
    
    // Check all 02000 pages in system
    console.log('\n🔍 ALL 02000 PAGES IN SYSTEM:');
    const { data: all02000, error: all02000Error } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '02000')
      .eq('is_active', true)
      .order('parent_page_id');
      
    if (!all02000Error && all02000) {
      all02000.forEach((page, index) => {
        console.log(`  ${index + 1}. ID: ${page.page_id}, Name: ${page.page_name}, Parent: ${page.parent_page_id || 'NULL'}`);
      });
    }
  } else {
    console.log('❌ No main Project Controls section found');
  }
}

checkPCDetail().catch(console.error);

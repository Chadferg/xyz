import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function checkDesignDetail() {
  console.log('🔍 DETAILED DESIGN SECTION ANALYSIS');
  console.log('====================================');
  
  // Get main Design section
  const { data: mainDesign, error: mainError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00800')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (mainError) {
    console.error('Error fetching main Design section:', mainError);
    return;
  }
    
  if (mainDesign && mainDesign.length > 0) {
    const mainDesignPage = mainDesign[0];
    console.log('Main Design Section:');
    console.log(`  ID: ${mainDesignPage.page_id}`);
    console.log(`  Name: ${mainDesignPage.page_name}`);
    console.log(`  Slug: ${mainDesignPage.page_slug}`);
    console.log(`  Prefix: ${mainDesignPage.page_prefix}`);
    
    // Get all children
    const { data: children, error: childrenError } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', mainDesignPage.page_id)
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
    
    // Check for duplicate 00800 entries
    const duplicate00800 = children.filter(child => child.page_prefix === '00800');
    if (duplicate00800.length > 0) {
      console.log('\n⚠️  DUPLICATE 00800 ENTRIES FOUND:');
      duplicate00800.forEach((dup, index) => {
        console.log(`  ${index + 1}. ID: ${dup.page_id}, Name: ${dup.page_name}, Standard Link: ${dup.is_standard_link}`);
      });
    }
    
    // Check all 00800 pages in system
    console.log('\n🔍 ALL 00800 PAGES IN SYSTEM:');
    const { data: all00800, error: all00800Error } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00800')
      .eq('is_active', true)
      .order('parent_page_id');
      
    if (!all00800Error && all00800) {
      all00800.forEach((page, index) => {
        console.log(`  ${index + 1}. ID: ${page.page_id}, Name: ${page.page_name}, Parent: ${page.parent_page_id || 'NULL'}`);
      });
    }
  } else {
    console.log('❌ No main Design section found');
  }
}

checkDesignDetail().catch(console.error);

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function simpleSalesFix() {
  console.log('=== SIMPLE SALES SECTION FIX ===\n');
  
  try {
    // 1. Get current Sales pages
    console.log('1. ANALYZING CURRENT SALES PAGES:');
    const { data: salesPages, error: salesError } = await supabase
      .from('pages')
      .select('page_id, page_name, page_prefix, parent_page_id, is_active, display_order')
      .eq('page_prefix', '00875');
    
    if (salesError) {
      console.error('Error fetching sales pages:', salesError);
      return;
    }
    
    console.log(`   Found ${salesPages.length} Sales pages`);
    salesPages.forEach((page, index) => {
      console.log(`   ${index + 1}. ${page.page_name} (${page.page_id}) - Parent: ${page.parent_page_id} - Active: ${page.is_active}`);
    });
    
    // 2. Identify the main Sales page (active page that references Developer)
    console.log('\n2. IDENTIFYING MAIN SALES PAGE:');
    const mainDeveloperPageId = '7367b4ce-6746-43d0-bdad-10feb992b86a';
    const mainSalesPage = salesPages.find(p => 
      p.parent_page_id === mainDeveloperPageId && p.is_active
    );
    
    if (!mainSalesPage) {
      console.error('❌ No main Sales page found');
      return;
    }
    
    console.log(`   Main Sales page: ${mainSalesPage.page_name} (${mainSalesPage.page_id})`);
    
    // 3. Check if standard links already exist
    console.log('\n3. CHECKING EXISTING STANDARD LINKS:');
    const { data: existingLinks, error: linksError } = await supabase
      .from('pages')
      .select('page_id, page_name, page_prefix, parent_page_id')
      .eq('page_prefix', '00875')
      .in('page_name', ['All Documents', 'Email Management', 'Email Mgmt']);
    
    if (linksError) {
      console.error('Error checking existing links:', linksError);
      return;
    }
    
    const hasAllDocs = existingLinks.some(link => link.page_name === 'All Documents');
    const hasEmail = existingLinks.some(link => 
      link.page_name === 'Email Management' || link.page_name === 'Email Mgmt'
    );
    
    console.log(`   All Documents: ${hasAllDocs ? '✅ EXISTS' : '❌ MISSING'}`);
    console.log(`   Email Management: ${hasEmail ? '✅ EXISTS' : '❌ MISSING'}`);
    
    // 4. Create missing standard links using only confirmed columns
    const linksToCreate = [];
    
    if (!hasAllDocs) {
      linksToCreate.push({
        page_id: `00875-${Date.now()}-alldocs`,
        page_name: 'All Documents',
        page_prefix: '00875',
        parent_page_id: mainSalesPage.page_id,
        display_order: 10,
        is_active: true
      });
      console.log('   Will create: All Documents');
    }
    
    if (!hasEmail) {
      linksToCreate.push({
        page_id: `00875-${Date.now()}-email`,
        page_name: 'Email Management',
        page_prefix: '00875',
        parent_page_id: mainSalesPage.page_id,
        display_order: 20,
        is_active: true
      });
      console.log('   Will create: Email Management');
    }
    
    // 5. Insert missing links
    if (linksToCreate.length > 0) {
      console.log('\n4. CREATING MISSING STANDARD LINKS:');
      const { error: insertError } = await supabase
        .from('pages')
        .insert(linksToCreate);
      
      if (insertError) {
        console.error('❌ Error creating standard links:', insertError);
      } else {
        console.log(`   ✅ Successfully created ${linksToCreate.length} standard links`);
      }
    } else {
      console.log('\n4. NO MISSING LINKS - STANDARD LINKS ALREADY EXIST');
    }
    
    // 6. Deactivate duplicate inactive Sales pages to clean up
    console.log('\n5. CLEANING UP DUPLICATE PAGES:');
    const inactiveSalesPages = salesPages.filter(p => !p.is_active);
    if (inactiveSalesPages.length > 0) {
      console.log(`   Found ${inactiveSalesPages.length} inactive Sales pages to clean up:`);
      inactiveSalesPages.forEach(page => {
        console.log(`   - ${page.page_name} (${page.page_id})`);
      });
      
      // Note: We'll just log these for now - actual deletion should be done carefully
      console.log('   ℹ️  Inactive pages identified (manual cleanup recommended)');
    } else {
      console.log('   ✅ No inactive duplicate pages found');
    }
    
    // 7. Final verification
    console.log('\n6. FINAL VERIFICATION:');
    const { data: finalSalesPages, error: finalError } = await supabase
      .from('pages')
      .select('page_id, page_name, page_prefix, parent_page_id, is_active, display_order')
      .eq('page_prefix', '00875')
      .order('page_name, is_active desc');
    
    if (finalError) {
      console.error('Error in final verification:', finalError);
    } else {
      console.log(`   Final Sales section has ${finalSalesPages.length} pages:`);
      finalSalesPages.forEach((page, index) => {
        console.log(`   ${index + 1}. ${page.page_name} (${page.page_id})`);
        console.log(`      - Active: ${page.is_active}`);
        console.log(`      - Parent: ${page.parent_page_id}`);
        console.log(`      - Display Order: ${page.display_order}`);
        console.log('---');
      });
      
      // Count standard links
      const finalStandardLinks = finalSalesPages.filter(page => 
        page.page_name === 'All Documents' || 
        page.page_name === 'Email Management' || 
        page.page_name === 'Email Mgmt'
      );
      console.log(`\n   Standard links: ${finalStandardLinks.length}/2 present`);
      if (finalStandardLinks.length >= 2) {
        console.log('   ✅ SALES SECTION HIERARCHY FIXED SUCCESSFULLY');
      }
    }
    
    console.log('\n=== SIMPLE SALES FIX COMPLETE ===');
    
  } catch (e) {
    console.error('Error:', e);
  }
}

simpleSalesFix();

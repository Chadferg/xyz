const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function comprehensiveSalesFix() {
  console.log('=== COMPREHENSIVE SALES SECTION FIX ===\n');
  
  try {
    // 1. First, let's see what we're working with
    console.log('1. CURRENT SALES SECTION STATE:');
    const { data: currentSalesPages, error: currentError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00875');
    
    if (currentError) {
      console.error('Error fetching current sales pages:', currentError);
      return;
    }
    
    console.log(`   Found ${currentSalesPages.length} Sales pages in database:`);
    currentSalesPages.forEach((page, index) => {
      console.log(`   ${index + 1}. ${page.page_name} (${page.page_id})`);
      console.log(`      - Active: ${page.is_active}`);
      console.log(`      - Parent: ${page.parent_page_id}`);
      console.log(`      - Display Order: ${page.display_order}`);
      console.log('---');
    });
    
    // 2. Get the Developer parent page (from backup data)
    console.log('\n2. VERIFYING DEVELOPER PARENT STRUCTURE:');
    const { data: devPages, error: devError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00872');
    
    if (devError) {
      console.error('Error fetching Developer pages:', devError);
      return;
    }
    
    const mainDeveloperPage = devPages.find(p => p.is_active && !p.parent_page_id);
    console.log(`   Main Developer page: ${mainDeveloperPage ? mainDeveloperPage.page_name : 'NOT FOUND'} (${mainDeveloperPage ? mainDeveloperPage.page_id : 'N/A'})`);
    
    // 3. Based on the backup, there should be only ONE Sales page
    console.log('\n3. IMPLEMENTING CORRECT SALES STRUCTURE:');
    console.log('   According to backup, Sales section should have:');
    console.log('   - 1 main Sales page (00875 prefix)');
    console.log('   - 1 All Documents page (00875 prefix, child of Sales)');
    console.log('   - 1 Email Management page (00875 prefix, child of Sales)');
    
    // 4. Find the correct Sales page from current data (the one that matches backup)
    const correctSalesPage = currentSalesPages.find(p => 
      p.parent_page_id === '7367b4ce-6746-43d0-bdad-10feb992b86a' && p.is_active
    );
    
    if (!correctSalesPage) {
      console.error('❌ Could not find correct Sales page that references Developer as parent');
      return;
    }
    
    console.log(`\n   Identified correct Sales page: ${correctSalesPage.page_name} (${correctSalesPage.page_id})`);
    
    // 5. Check what standard links already exist
    console.log('\n4. CHECKING EXISTING STANDARD LINKS:');
    const existingStandardLinks = currentSalesPages.filter(page => 
      page.page_name === 'All Documents' || 
      page.page_name === 'Email Management' || 
      page.page_name === 'Email Mgmt'
    );
    
    console.log(`   Found ${existingStandardLinks.length} existing standard links:`);
    existingStandardLinks.forEach(link => {
      console.log(`   - ${link.page_name} (${link.page_id}) - Parent: ${link.parent_page_id}`);
    });
    
    // 6. Create missing standard links
    const linksToCreate = [];
    const timestamp = Date.now();
    
    // Check for All Documents
    const hasAllDocs = existingStandardLinks.some(link => link.page_name === 'All Documents');
    if (!hasAllDocs) {
      linksToCreate.push({
        page_id: `00875-${timestamp}-alldocs`,
        page_name: 'All Documents',
        page_prefix: '00875',
        page_slug: 'all-documents',
        parent_page_id: correctSalesPage.page_id,
        display_order: 10,
        is_active: true,
        sector_id: correctSalesPage.sector_id,
        organization_id: correctSalesPage.organization_id
      });
      console.log('   Will create: All Documents');
    }
    
    // Check for Email Management
    const hasEmail = existingStandardLinks.some(link => 
      link.page_name === 'Email Management' || link.page_name === 'Email Mgmt'
    );
    if (!hasEmail) {
      linksToCreate.push({
        page_id: `00875-${timestamp}-email`,
        page_name: 'Email Management',
        page_prefix: '00875',
        page_slug: 'email-management',
        parent_page_id: correctSalesPage.page_id,
        display_order: 20,
        is_active: true,
        sector_id: correctSalesPage.sector_id,
        organization_id: correctSalesPage.organization_id
      });
      console.log('   Will create: Email Management');
    }
    
    // 7. Clean up duplicate/incorrect Sales pages
    console.log('\n5. CLEANING UP DUPLICATE SALES PAGES:');
    const pagesToDelete = currentSalesPages.filter(page => 
      page.page_id !== correctSalesPage.page_id && 
      (page.page_name === 'Sales' || page.parent_page_id === correctSalesPage.page_id)
    );
    
    if (pagesToDelete.length > 0) {
      console.log(`   Found ${pagesToDelete.length} pages to clean up:`);
      pagesToDelete.forEach(page => {
        console.log(`   - ${page.page_name} (${page.page_id}) - Parent: ${page.parent_page_id} - Active: ${page.is_active}`);
      });
      
      // Deactivate instead of delete for safety
      const pageIdsToDeactivate = pagesToDelete.map(p => p.page_id);
      console.log('   Deactivating duplicate pages...');
      
      const { error: deactivateError } = await supabase
        .from('pages')
        .update({ is_active: false })
        .in('page_id', pageIdsToDeactivate);
      
      if (deactivateError) {
        console.error('❌ Error deactivating duplicate pages:', deactivateError);
      } else {
        console.log('   ✅ Successfully deactivated duplicate pages');
      }
    } else {
      console.log('   ✅ No duplicate pages found');
    }
    
    // 8. Create missing standard links
    if (linksToCreate.length > 0) {
      console.log('\n6. CREATING MISSING STANDARD LINKS:');
      const { error: insertError } = await supabase
        .from('pages')
        .insert(linksToCreate);
      
      if (insertError) {
        console.error('❌ Error creating standard links:', insertError);
      } else {
        console.log(`   ✅ Successfully created ${linksToCreate.length} standard links`);
        linksToCreate.forEach(link => {
          console.log(`      - ${link.page_name} (${link.page_id})`);
        });
      }
    } else {
      console.log('\n6. NO MISSING LINKS TO CREATE');
    }
    
    // 9. Final verification
    console.log('\n7. FINAL VERIFICATION:');
    const { data: finalSalesPages, error: finalError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00875')
      .order('page_name');
    
    if (finalError) {
      console.error('Error in final verification:', finalError);
    } else {
      const activePages = finalSalesPages.filter(p => p.is_active);
      console.log(`   Final Sales section has ${finalSalesPages.length} total pages (${activePages.length} active):`);
      
      finalSalesPages.forEach((page, index) => {
        console.log(`   ${index + 1}. ${page.page_name} (${page.page_id})`);
        console.log(`      - Active: ${page.is_active}`);
        console.log(`      - Parent: ${page.parent_page_id}`);
        console.log(`      - Display Order: ${page.display_order}`);
        console.log(`      - Slug: ${page.page_slug || 'undefined'}`);
        console.log('---');
      });
      
      // Verify hierarchy structure
      const mainSalesPage = activePages.find(p => p.page_name === 'Sales' && p.parent_page_id);
      const allDocsPage = activePages.find(p => p.page_name === 'All Documents');
      const emailPage = activePages.find(p => 
        p.page_name === 'Email Management' || p.page_name === 'Email Mgmt'
      );
      
      console.log('\n   Hierarchy verification:');
      console.log(`   ✅ Main Sales page: ${mainSalesPage ? 'PRESENT' : 'MISSING'}`);
      console.log(`   ✅ All Documents link: ${allDocsPage ? 'PRESENT' : 'MISSING'}`);
      console.log(`   ✅ Email Management link: ${emailPage ? 'PRESENT' : 'MISSING'}`);
      
      if (mainSalesPage && allDocsPage && emailPage) {
        console.log('\n   🎉 SALES SECTION HIERARCHY FIXED SUCCESSFULLY!');
        console.log('   Structure: Sales (main) -> [All Documents, Email Management]');
      }
    }
    
    console.log('\n=== COMPREHENSIVE SALES FIX COMPLETE ===');
    console.log('\nNext steps:');
    console.log('1. Verify the accordion displays correctly in the UI');
    console.log('2. Test navigation to all Sales section pages');
    console.log('3. Consider running similar fixes for other sections if needed');
    
  } catch (e) {
    console.error('Error:', e);
  }
}

comprehensiveSalesFix();

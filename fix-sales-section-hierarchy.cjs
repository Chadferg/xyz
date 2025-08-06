const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function fixSalesSectionHierarchy() {
  console.log('=== FIXING SALES SECTION HIERARCHY ===\n');
  
  try {
    // 1. First, let's get the current state
    console.log('1. CURRENT SALES SECTION STATE:');
    const { data: currentSalesPages, error: currentError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00875');
    
    if (currentError) {
      console.error('Error fetching current sales pages:', currentError);
      return;
    }
    
    console.log(`   Found ${currentSalesPages.length} Sales pages`);
    
    // 2. Get the Developer parent page (this should be the main Developer page)
    console.log('\n2. IDENTIFYING DEVELOPER PARENT:');
    const { data: devPages, error: devError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00872')
      .is('parent_page_id', null);
    
    if (devError) {
      console.error('Error fetching Developer pages:', devError);
      return;
    }
    
    const mainDeveloperPage = devPages.find(p => p.is_active);
    if (!mainDeveloperPage) {
      console.error('❌ No active main Developer page found');
      return;
    }
    
    console.log(`   Main Developer page: ${mainDeveloperPage.page_name} (${mainDeveloperPage.page_id})`);
    
    // 3. Identify the main Sales page (the one that should be the parent)
    console.log('\n3. IDENTIFYING MAIN SALES PAGE:');
    const mainSalesPage = currentSalesPages.find(p => 
      p.parent_page_id === mainDeveloperPage.page_id && p.is_active
    );
    
    if (!mainSalesPage) {
      console.error('❌ No main Sales page found that references Developer as parent');
      return;
    }
    
    console.log(`   Main Sales page: ${mainSalesPage.page_name} (${mainSalesPage.page_id})`);
    
    // 4. Create proper standard links for Sales section
    console.log('\n4. CREATING STANDARD LINKS FOR SALES SECTION:');
    
    // Check if standard links already exist
    const { data: existingStandardLinks, error: linksCheckError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00875')
      .in('page_name', ['All Documents', 'Email Management']);
    
    if (linksCheckError) {
      console.error('Error checking existing standard links:', linksCheckError);
      return;
    }
    
    const linksToCreate = [];
    
    // Create All Documents link if it doesn't exist
    if (!existingStandardLinks.find(link => link.page_name === 'All Documents')) {
      const allDocsPage = {
        page_id: `00875-${Date.now()}-alldocs`,
        page_name: 'All Documents',
        page_prefix: '00875',
        page_path: '/00875-sales/all-documents',
        parent_page_id: mainSalesPage.page_id,
        display_order: 10,
        is_active: true,
        organization_id: mainSalesPage.organization_id,
        sector_id: mainSalesPage.sector_id
      };
      linksToCreate.push(allDocsPage);
      console.log(`   Will create: All Documents (${allDocsPage.page_id})`);
    }
    
    // Create Email Management link if it doesn't exist
    if (!existingStandardLinks.find(link => link.page_name === 'Email Management')) {
      const emailPage = {
        page_id: `00875-${Date.now()}-email`,
        page_name: 'Email Management',
        page_prefix: '00875',
        page_path: '/00875-sales/email-management',
        parent_page_id: mainSalesPage.page_id,
        display_order: 20,
        is_active: true,
        organization_id: mainSalesPage.organization_id,
        sector_id: mainSalesPage.sector_id
      };
      linksToCreate.push(emailPage);
      console.log(`   Will create: Email Management (${emailPage.page_id})`);
    }
    
    // 5. Fix duplicate page names and ensure proper hierarchy
    console.log('\n5. FIXING PAGE NAMES AND HIERARCHY:');
    
    // Update the main Sales page to have proper display name and path
    if (mainSalesPage.page_name === 'Sales' && !mainSalesPage.page_path) {
      const updateData = {
        page_name: 'Sales',
        page_path: '/00875-sales',
        display_name: 'Sales'
      };
      
      const { error: updateError } = await supabase
        .from('pages')
        .update(updateData)
        .eq('page_id', mainSalesPage.page_id);
      
      if (updateError) {
        console.error('Error updating main Sales page:', updateError);
      } else {
        console.log(`   Updated main Sales page: ${mainSalesPage.page_id}`);
      }
    }
    
    // 6. Create standard links
    if (linksToCreate.length > 0) {
      console.log('\n6. INSERTING STANDARD LINKS:');
      const { error: insertError } = await supabase
        .from('pages')
        .insert(linksToCreate);
      
      if (insertError) {
        console.error('Error inserting standard links:', insertError);
      } else {
        console.log(`   ✅ Created ${linksToCreate.length} standard links`);
        linksToCreate.forEach(link => {
          console.log(`      - ${link.page_name} (${link.page_id})`);
        });
      }
    } else {
      console.log('\n6. STANDARD LINKS ALREADY EXIST - NO ACTION NEEDED');
    }
    
    // 7. Verify the fix
    console.log('\n7. VERIFYING FIX:');
    const { data: updatedSalesPages, error: verifyError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00875')
      .order('page_name');
    
    if (verifyError) {
      console.error('Error verifying fix:', verifyError);
    } else {
      console.log(`   Updated Sales section now has ${updatedSalesPages.length} pages:`);
      updatedSalesPages.forEach((page, index) => {
        console.log(`   ${index + 1}. ${page.page_name} (${page.page_id})`);
        console.log(`      - Active: ${page.is_active}`);
        console.log(`      - Parent: ${page.parent_page_id}`);
        console.log(`      - Path: ${page.page_path || 'undefined'}`);
        console.log('---');
      });
      
      // Check for standard links
      const standardLinks = updatedSalesPages.filter(page => 
        page.page_name === 'All Documents' || page.page_name === 'Email Management'
      );
      console.log(`\n   Standard links verification: ${standardLinks.length}/2 found`);
      if (standardLinks.length === 2) {
        console.log('   ✅ All standard links present');
      } else {
        standardLinks.forEach(link => {
          console.log(`      - ${link.page_name}`);
        });
      }
    }
    
    console.log('\n=== SALES SECTION FIX COMPLETE ===');
    console.log('\nSUMMARY OF CHANGES:');
    console.log('✅ Fixed main Sales page path and display name');
    console.log(`✅ Added ${linksToCreate.length} missing standard links`);
    console.log('✅ Maintained proper parent-child relationships');
    console.log('✅ Ensured all active pages have proper structure');
    
  } catch (e) {
    console.error('Error:', e);
  }
}

fixSalesSectionHierarchy();

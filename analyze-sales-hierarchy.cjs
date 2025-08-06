const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function analyzeSalesHierarchy() {
  console.log('=== COMPREHENSIVE SALES HIERARCHY ANALYSIS ===\n');
  
  try {
    // 1. Check all Sales pages (00875 prefix)
    console.log('1. ALL SALES PAGES (00875):');
    const { data: salesPages, error: salesError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00875')
      .order('page_name');
    
    if (salesError) {
      console.error('Error fetching sales pages:', salesError);
      return;
    }
    
    console.log(`   Found ${salesPages.length} Sales pages:`);
    salesPages.forEach((page, index) => {
      console.log(`   ${index + 1}. ${page.page_name} (${page.page_id})`);
      console.log(`      - Active: ${page.is_active}`);
      console.log(`      - Parent: ${page.parent_page_id}`);
      console.log(`      - Display Order: ${page.display_order}`);
      console.log(`      - Path: ${page.page_path || 'undefined'}`);
    });
    
    // 2. Check the missing parent page
    console.log('\n2. MISSING PARENT PAGE ANALYSIS:');
    const missingParentId = '7367b4ce-6746-43d0-bdad-10feb992b86a';
    const { data: parentPage, error: parentError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_id', missingParentId)
      .single();
    
    if (parentError) {
      console.log(`   Parent page ${missingParentId} NOT FOUND in database`);
    } else {
      console.log(`   Parent page found:`);
      console.log(`      ID: ${parentPage.page_id}`);
      console.log(`      Name: ${parentPage.page_name}`);
      console.log(`      Prefix: ${parentPage.page_prefix}`);
      console.log(`      Parent ID: ${parentPage.parent_page_id}`);
    }
    
    // 3. Check for standard links
    console.log('\n3. STANDARD LINKS CHECK:');
    const { data: standardLinks, error: linksError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00875')
      .in('page_name', ['All Documents', 'Email Management', 'Email Mgmt']);
    
    if (linksError) {
      console.error('   Error fetching standard links:', linksError);
    } else {
      console.log(`   Found ${standardLinks.length} standard links:`);
      if (standardLinks.length === 0) {
        console.log('   ❌ NO STANDARD LINKS FOUND for Sales section');
      } else {
        standardLinks.forEach(link => {
          console.log(`   - ${link.page_name} (${link.page_id}) - Parent: ${link.parent_page_id}`);
        });
      }
    }
    
    // 4. Check parent-child relationships
    console.log('\n4. PARENT-CHILD RELATIONSHIP ANALYSIS:');
    const pagesWithParents = salesPages.filter(page => page.parent_page_id);
    if (pagesWithParents.length > 0) {
      console.log('   Pages with parents:');
      pagesWithParents.forEach(page => {
        const parent = salesPages.find(p => p.page_id === page.parent_page_id);
        const parentStatus = parent ? 
          `${parent.page_name} (${parent.page_id})` : 
          `NOT FOUND (${page.parent_page_id})`;
        console.log(`   - ${page.page_name} (${page.page_id}) -> ${parentStatus}`);
      });
    } else {
      console.log('   No parent-child relationships within Sales section');
    }
    
    // 5. Check active vs inactive pages
    console.log('\n5. ACTIVE/INACTIVE STATUS:');
    const activePages = salesPages.filter(page => page.is_active);
    const inactivePages = salesPages.filter(page => !page.is_active);
    
    console.log(`   Active pages: ${activePages.length}`);
    activePages.forEach(page => {
      console.log(`   - ${page.page_name} (${page.page_id})`);
    });
    
    console.log(`   Inactive pages: ${inactivePages.length}`);
    inactivePages.forEach(page => {
      console.log(`   - ${page.page_name} (${page.page_id})`);
    });
    
    // 6. Compare with Developer section structure
    console.log('\n6. DEVELOPER SECTION COMPARISON (00872):');
    const { data: devPages, error: devError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00872')
      .order('page_name');
    
    if (devError) {
      console.error('   Error fetching developer pages:', devError);
    } else {
      console.log(`   Found ${devPages.length} Developer pages:`);
      devPages.forEach((page, index) => {
        console.log(`   ${index + 1}. ${page.page_name} (${page.page_id}) - Parent: ${page.parent_page_id} - Active: ${page.is_active}`);
      });
    }
    
    // 7. Issues summary
    console.log('\n7. ISSUES SUMMARY:');
    const issues = [];
    
    if (salesPages.length !== 4) {
      issues.push(`❌ Expected 4 Sales pages, found ${salesPages.length}`);
    }
    
    const missingParentPages = salesPages.filter(page => 
      page.parent_page_id && !salesPages.find(p => p.page_id === page.parent_page_id)
    );
    if (missingParentPages.length > 0) {
      issues.push(`❌ ${missingParentPages.length} pages reference missing parent(s)`);
    }
    
    if (standardLinks.length === 0) {
      issues.push('❌ No standard links (All Documents, Email Management) found');
    }
    
    const duplicateNames = salesPages.filter(page => 
      salesPages.filter(p => p.page_name === page.page_name).length > 1
    );
    if (duplicateNames.length > 0) {
      issues.push(`❌ ${duplicateNames.length} pages with duplicate names`);
    }
    
    if (activePages.length === 0) {
      issues.push('❌ No active Sales pages');
    } else if (activePages.length !== salesPages.length) {
      issues.push(`❌ Only ${activePages.length}/${salesPages.length} Sales pages are active`);
    }
    
    if (issues.length > 0) {
      issues.forEach(issue => console.log(`   ${issue}`));
    } else {
      console.log('   ✅ No obvious issues found');
    }
    
    console.log('\n=== ANALYSIS COMPLETE ===');
    
  } catch (e) {
    console.error('Error:', e);
  }
}

analyzeSalesHierarchy();

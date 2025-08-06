const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function detailedComparison() {
  console.log('=== DETAILED LANDSCAPING (03000) VS COMMERCIAL (00200) COMPARISON ===\n');

  try {
    // Get all pages related to both sections
    const { data: allPages, error } = await supabase
      .from('pages')
      .select('*')
      .order('page_prefix');

    if (error) {
      console.error('Error fetching pages:', error);
      return;
    }

    // Find main pages
    const landscapingMain = allPages.find(p => p.page_prefix === '03000' && !p.parent_page_id);
    const commercialMain = allPages.find(p => p.page_prefix === '00200' && !p.parent_page_id);
    
    // Find children
    const landscapingChildren = allPages.filter(p => p.parent_page_id === landscapingMain?.page_id);
    const commercialChildren = allPages.filter(p => p.parent_page_id === commercialMain?.page_id);

    console.log('🌿 LANDSCAPING SECTION (03000) ANALYSIS');
    console.log('========================================');
    console.log('Main Page:');
    if (landscapingMain) {
      console.log(`  ✅ FOUND`);
      console.log(`  ID: ${landscapingMain.page_id}`);
      console.log(`  Prefix: ${landscapingMain.page_prefix}`);
      console.log(`  Name: ${landscapingMain.page_name}`);
      console.log(`  Slug: ${landscapingMain.page_slug}`);
      console.log(`  Organization: ${landscapingMain.organisation_name} (${landscapingMain.organization_id})`);
      console.log(`  Sector: ${landscapingMain.sector_name || 'N/A'} (${landscapingMain.sector_id})`);
      console.log(`  Active: ${landscapingMain.is_active}`);
      console.log(`  Display Order: ${landscapingMain.display_order || 'NULL'}`);
      console.log(`  Created: ${landscapingMain.created_at}`);
      console.log(`  Updated: ${landscapingMain.updated_at}`);
    } else {
      console.log(`  ❌ NOT FOUND`);
    }
    console.log('');

    console.log(`Child Pages (${landscapingChildren.length}):`);
    if (landscapingChildren.length > 0) {
      landscapingChildren
        .sort((a, b) => (a.display_order || 999999) - (b.display_order || 999999))
        .forEach((child, index) => {
          console.log(`  ${index + 1}. ${child.page_prefix} - ${child.page_name}`);
          console.log(`     ID: ${child.page_id}`);
          console.log(`     Slug: ${child.page_slug}`);
          console.log(`     Display Order: ${child.display_order || 'NULL'}`);
          console.log(`     Organization: ${child.organisation_name} (${child.organization_id})`);
          console.log(`     Sector: ${child.sector_name || 'N/A'} (${child.sector_id})`);
          console.log(`     Active: ${child.is_active}`);
          console.log(`     Created: ${child.created_at}`);
          console.log(`     Updated: ${child.updated_at}`);
          console.log('');
        });
    } else {
      console.log('  No child pages found');
    }

    console.log('\n🏢 COMMERCIAL SECTION (00200) ANALYSIS');
    console.log('=======================================');
    console.log('Main Page:');
    if (commercialMain) {
      console.log(`  ✅ FOUND`);
      console.log(`  ID: ${commercialMain.page_id}`);
      console.log(`  Prefix: ${commercialMain.page_prefix}`);
      console.log(`  Name: ${commercialMain.page_name}`);
      console.log(`  Slug: ${commercialMain.page_slug}`);
      console.log(`  Organization: ${commercialMain.organisation_name} (${commercialMain.organization_id})`);
      console.log(`  Sector: ${commercialMain.sector_name || 'N/A'} (${commercialMain.sector_id})`);
      console.log(`  Active: ${commercialMain.is_active}`);
      console.log(`  Display Order: ${commercialMain.display_order || 'NULL'}`);
      console.log(`  Created: ${commercialMain.created_at}`);
      console.log(`  Updated: ${commercialMain.updated_at}`);
    } else {
      console.log(`  ❌ NOT FOUND - This might be the issue!`);
      
      // Check if there are any 00200 pages at all
      const all00200Pages = allPages.filter(p => p.page_prefix === '00200');
      console.log(`  Found ${all00200Pages.length} pages with prefix 00200:`);
      all00200Pages.forEach((page, i) => {
        console.log(`    ${i + 1}. ${page.page_name} (Parent: ${page.parent_page_id ? 'HAS PARENT' : 'ROOT'})`);
        console.log(`       ID: ${page.page_id}`);
        console.log(`       Organization: ${page.organisation_name}`);
        console.log(`       Active: ${page.is_active}`);
      });
    }
    console.log('');

    console.log(`Child Pages (${commercialChildren.length}):`);
    if (commercialChildren.length > 0) {
      commercialChildren
        .sort((a, b) => (a.display_order || 999999) - (b.display_order || 999999))
        .forEach((child, index) => {
          console.log(`  ${index + 1}. ${child.page_prefix} - ${child.page_name}`);
          console.log(`     ID: ${child.page_id}`);
          console.log(`     Slug: ${child.page_slug}`);
          console.log(`     Display Order: ${child.display_order || 'NULL'}`);
          console.log(`     Organization: ${child.organisation_name} (${child.organization_id})`);
          console.log(`     Sector: ${child.sector_name || 'N/A'} (${child.sector_id})`);
          console.log(`     Active: ${child.is_active}`);
          console.log(`     Created: ${child.created_at}`);
          console.log(`     Updated: ${child.updated_at}`);
          console.log('');
        });
    } else {
      console.log('  No child pages found');
    }

    // Detailed comparison
    console.log('\n🔍 DETAILED COMPARISON');
    console.log('======================');
    
    console.log('MAIN PAGE EXISTENCE:');
    console.log(`  Landscaping (03000): ${landscapingMain ? '✅ EXISTS' : '❌ MISSING'}`);
    console.log(`  Commercial (00200): ${commercialMain ? '✅ EXISTS' : '❌ MISSING'}`);
    console.log('');

    if (landscapingMain && commercialMain) {
      console.log('MAIN PAGE DIFFERENCES:');
      console.log(`  Organization Match: ${landscapingMain.organization_id === commercialMain.organization_id ? '✅ SAME' : '❌ DIFFERENT'}`);
      console.log(`    Landscaping: ${landscapingMain.organization_id}`);
      console.log(`    Commercial: ${commercialMain.organization_id}`);
      
      console.log(`  Sector Match: ${landscapingMain.sector_id === commercialMain.sector_id ? '✅ SAME' : '❌ DIFFERENT'}`);
      console.log(`    Landscaping: ${landscapingMain.sector_id}`);
      console.log(`    Commercial: ${commercialMain.sector_id}`);
      
      console.log(`  Active Status: ${landscapingMain.is_active === commercialMain.is_active ? '✅ SAME' : '❌ DIFFERENT'}`);
      console.log(`    Landscaping: ${landscapingMain.is_active}`);
      console.log(`    Commercial: ${commercialMain.is_active}`);
      console.log('');
    }

    console.log('CHILD PAGES COMPARISON:');
    console.log(`  Child Count: ${landscapingChildren.length === commercialChildren.length ? '✅ SAME' : '❌ DIFFERENT'}`);
    console.log(`    Landscaping: ${landscapingChildren.length} children`);
    console.log(`    Commercial: ${commercialChildren.length} children`);
    console.log('');

    // Check for main page self-reference
    const landscapingMainLink = landscapingChildren.find(c => c.page_prefix === '03000');
    const commercialMainLink = commercialChildren.find(c => c.page_prefix === '00200');
    
    console.log('MAIN PAGE SELF-REFERENCE:');
    console.log(`  Landscaping has main page link: ${landscapingMainLink ? '✅ YES' : '❌ NO'}`);
    if (landscapingMainLink) {
      console.log(`    Display Order: ${landscapingMainLink.display_order}`);
      console.log(`    Organization: ${landscapingMainLink.organization_id}`);
      console.log(`    Sector: ${landscapingMainLink.sector_id}`);
    }
    
    console.log(`  Commercial has main page link: ${commercialMainLink ? '✅ YES' : '❌ NO'}`);
    if (commercialMainLink) {
      console.log(`    Display Order: ${commercialMainLink.display_order}`);
      console.log(`    Organization: ${commercialMainLink.organization_id}`);
      console.log(`    Sector: ${commercialMainLink.sector_id}`);
    }
    console.log('');

    // Check standard links
    const landscapingAllDocs = landscapingChildren.find(c => c.page_prefix === '00200');
    const landscapingEmail = landscapingChildren.find(c => c.page_prefix === '03010');
    const commercialAllDocs = commercialChildren.find(c => c.page_prefix === '00200');
    const commercialEmail = commercialChildren.find(c => c.page_prefix === '03010');

    console.log('STANDARD LINKS COMPARISON:');
    console.log('All Documents (00200):');
    console.log(`  Landscaping: ${landscapingAllDocs ? '✅ EXISTS' : '❌ MISSING'}`);
    if (landscapingAllDocs) {
      console.log(`    Display Order: ${landscapingAllDocs.display_order}`);
      console.log(`    Organization: ${landscapingAllDocs.organization_id}`);
    }
    console.log(`  Commercial: ${commercialAllDocs ? '✅ EXISTS' : '❌ MISSING'}`);
    if (commercialAllDocs) {
      console.log(`    Display Order: ${commercialAllDocs.display_order}`);
      console.log(`    Organization: ${commercialAllDocs.organization_id}`);
    }
    console.log('');

    console.log('Email Management (03010):');
    console.log(`  Landscaping: ${landscapingEmail ? '✅ EXISTS' : '❌ MISSING'}`);
    if (landscapingEmail) {
      console.log(`    Display Order: ${landscapingEmail.display_order}`);
      console.log(`    Organization: ${landscapingEmail.organization_id}`);
    }
    console.log(`  Commercial: ${commercialEmail ? '✅ EXISTS' : '❌ MISSING'}`);
    if (commercialEmail) {
      console.log(`    Display Order: ${commercialEmail.display_order}`);
      console.log(`    Organization: ${commercialEmail.organization_id}`);
    }
    console.log('');

    // API Test - simulate what the accordion component would receive
    console.log('🔌 API SIMULATION TEST');
    console.log('======================');
    
    try {
      const response = await fetch('http://localhost:3060/api/accordion-sections');
      const apiData = await response.json();
      
      const landscapingFromAPI = apiData.find(section => section.page_prefix === '03000');
      const commercialFromAPI = apiData.find(section => section.page_prefix === '00200');
      
      console.log('Landscaping (03000) from API:');
      if (landscapingFromAPI) {
        console.log(`  Found: ✅ YES`);
        console.log(`  Name: ${landscapingFromAPI.page_name}`);
        console.log(`  Children: ${landscapingFromAPI.children?.length || 0}`);
        if (landscapingFromAPI.children) {
          landscapingFromAPI.children.forEach((child, i) => {
            console.log(`    ${i + 1}. ${child.page_prefix} - ${child.page_name} (order: ${child.display_order})`);
          });
        }
      } else {
        console.log(`  Found: ❌ NO`);
      }
      console.log('');

      console.log('Commercial (00200) from API:');
      if (commercialFromAPI) {
        console.log(`  Found: ✅ YES`);
        console.log(`  Name: ${commercialFromAPI.page_name}`);
        console.log(`  Children: ${commercialFromAPI.children?.length || 0}`);
        if (commercialFromAPI.children) {
          commercialFromAPI.children.forEach((child, i) => {
            console.log(`    ${i + 1}. ${child.page_prefix} - ${child.page_name} (order: ${child.display_order})`);
          });
        }
      } else {
        console.log(`  Found: ❌ NO`);
      }
      console.log('');
    } catch (apiError) {
      console.log('API test failed:', apiError.message);
    }

    // Final diagnosis
    console.log('🎯 DIAGNOSIS SUMMARY');
    console.log('====================');
    
    const issues = [];
    
    if (!commercialMain) {
      issues.push('Commercial main page (00200) does not exist as a root section');
    }
    
    if (!landscapingMainLink && !commercialMainLink) {
      issues.push('Both sections missing main page self-reference');
    } else if (!landscapingMainLink) {
      issues.push('Landscaping missing main page self-reference');
    } else if (!commercialMainLink) {
      issues.push('Commercial missing main page self-reference');
    }
    
    if (landscapingChildren.length !== commercialChildren.length) {
      issues.push(`Different number of child pages (Landscaping: ${landscapingChildren.length}, Commercial: ${commercialChildren.length})`);
    }
    
    if (landscapingMain && commercialMain && landscapingMain.organization_id !== commercialMain.organization_id) {
      issues.push('Different organization IDs');
    }
    
    if (landscapingMain && commercialMain && landscapingMain.sector_id !== commercialMain.sector_id) {
      issues.push('Different sector IDs');
    }
    
    if (issues.length === 0) {
      console.log('✅ No obvious structural differences found');
      console.log('The issue may be in the frontend rendering logic or filtering');
    } else {
      console.log('❌ Issues found:');
      issues.forEach((issue, i) => {
        console.log(`  ${i + 1}. ${issue}`);
      });
    }

    // Special note about 00200
    console.log('\n📝 SPECIAL NOTE ABOUT 00200:');
    console.log('00200 is typically used as "All Documents" standard link.');
    console.log('If Commercial uses 00200 as its main prefix, this creates a conflict');
    console.log('because 00200 appears as a child in other sections.');
    console.log('This might explain why Commercial doesn\'t display properly in the accordion.');

  } catch (error) {
    console.error('Comparison error:', error);
  }
}

detailedComparison().catch(console.error);

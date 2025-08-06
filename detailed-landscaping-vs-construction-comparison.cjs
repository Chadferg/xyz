const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function detailedComparison() {
  console.log('=== DETAILED LANDSCAPING VS CONSTRUCTION COMPARISON ===\n');

  try {
    // Get all pages for both sections
    const { data: allPages, error } = await supabase
      .from('pages')
      .select('*')
      .or('page_prefix.eq.03000,page_prefix.eq.00300,parent_page_id.eq.7b37008b-8353-4cc4-850b-9eef6cb148cc,parent_page_id.eq.85b85915-0e16-4a28-9dcc-5c39c6190672')
      .order('page_prefix');

    if (error) {
      console.error('Error fetching pages:', error);
      return;
    }

    // Separate the sections
    const landscapingMain = allPages.find(p => p.page_prefix === '03000' && !p.parent_page_id);
    const constructionMain = allPages.find(p => p.page_prefix === '00300' && !p.parent_page_id);
    
    const landscapingChildren = allPages.filter(p => p.parent_page_id === landscapingMain?.page_id);
    const constructionChildren = allPages.filter(p => p.parent_page_id === constructionMain?.page_id);

    console.log('🌿 LANDSCAPING SECTION ANALYSIS');
    console.log('================================');
    console.log('Main Page:');
    console.log(`  ID: ${landscapingMain?.page_id}`);
    console.log(`  Prefix: ${landscapingMain?.page_prefix}`);
    console.log(`  Name: ${landscapingMain?.page_name}`);
    console.log(`  Slug: ${landscapingMain?.page_slug}`);
    console.log(`  Organization: ${landscapingMain?.organisation_name} (${landscapingMain?.organization_id})`);
    console.log(`  Sector: ${landscapingMain?.sector_name || 'N/A'} (${landscapingMain?.sector_id})`);
    console.log(`  Active: ${landscapingMain?.is_active}`);
    console.log(`  Display Order: ${landscapingMain?.display_order || 'NULL'}`);
    console.log(`  Created: ${landscapingMain?.created_at}`);
    console.log(`  Updated: ${landscapingMain?.updated_at}`);
    console.log('');

    console.log(`Child Pages (${landscapingChildren.length}):`);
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

    console.log('\n🏗️ CONSTRUCTION SECTION ANALYSIS');
    console.log('=================================');
    console.log('Main Page:');
    console.log(`  ID: ${constructionMain?.page_id}`);
    console.log(`  Prefix: ${constructionMain?.page_prefix}`);
    console.log(`  Name: ${constructionMain?.page_name}`);
    console.log(`  Slug: ${constructionMain?.page_slug}`);
    console.log(`  Organization: ${constructionMain?.organisation_name} (${constructionMain?.organization_id})`);
    console.log(`  Sector: ${constructionMain?.sector_name || 'N/A'} (${constructionMain?.sector_id})`);
    console.log(`  Active: ${constructionMain?.is_active}`);
    console.log(`  Display Order: ${constructionMain?.display_order || 'NULL'}`);
    console.log(`  Created: ${constructionMain?.created_at}`);
    console.log(`  Updated: ${constructionMain?.updated_at}`);
    console.log('');

    console.log(`Child Pages (${constructionChildren.length}):`);
    constructionChildren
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

    // Detailed comparison
    console.log('\n🔍 DETAILED COMPARISON');
    console.log('======================');
    
    console.log('MAIN PAGE DIFFERENCES:');
    console.log(`  Organization Match: ${landscapingMain?.organization_id === constructionMain?.organization_id ? '✅ SAME' : '❌ DIFFERENT'}`);
    console.log(`    Landscaping: ${landscapingMain?.organization_id}`);
    console.log(`    Construction: ${constructionMain?.organization_id}`);
    
    console.log(`  Sector Match: ${landscapingMain?.sector_id === constructionMain?.sector_id ? '✅ SAME' : '❌ DIFFERENT'}`);
    console.log(`    Landscaping: ${landscapingMain?.sector_id}`);
    console.log(`    Construction: ${constructionMain?.sector_id}`);
    
    console.log(`  Active Status: ${landscapingMain?.is_active === constructionMain?.is_active ? '✅ SAME' : '❌ DIFFERENT'}`);
    console.log(`    Landscaping: ${landscapingMain?.is_active}`);
    console.log(`    Construction: ${constructionMain?.is_active}`);
    console.log('');

    console.log('CHILD PAGES COMPARISON:');
    console.log(`  Child Count: ${landscapingChildren.length === constructionChildren.length ? '✅ SAME' : '❌ DIFFERENT'}`);
    console.log(`    Landscaping: ${landscapingChildren.length} children`);
    console.log(`    Construction: ${constructionChildren.length} children`);
    console.log('');

    // Check for main page self-reference
    const landscapingMainLink = landscapingChildren.find(c => c.page_prefix === '03000');
    const constructionMainLink = constructionChildren.find(c => c.page_prefix === '00300');
    
    console.log('MAIN PAGE SELF-REFERENCE:');
    console.log(`  Landscaping has main page link: ${landscapingMainLink ? '✅ YES' : '❌ NO'}`);
    if (landscapingMainLink) {
      console.log(`    Display Order: ${landscapingMainLink.display_order}`);
      console.log(`    Organization: ${landscapingMainLink.organization_id}`);
      console.log(`    Sector: ${landscapingMainLink.sector_id}`);
    }
    
    console.log(`  Construction has main page link: ${constructionMainLink ? '✅ YES' : '❌ NO'}`);
    if (constructionMainLink) {
      console.log(`    Display Order: ${constructionMainLink.display_order}`);
      console.log(`    Organization: ${constructionMainLink.organization_id}`);
      console.log(`    Sector: ${constructionMainLink.sector_id}`);
    }
    console.log('');

    // Check standard links
    const landscapingAllDocs = landscapingChildren.find(c => c.page_prefix === '00200');
    const landscapingEmail = landscapingChildren.find(c => c.page_prefix === '03010');
    const constructionAllDocs = constructionChildren.find(c => c.page_prefix === '00200');
    const constructionEmail = constructionChildren.find(c => c.page_prefix === '03010');

    console.log('STANDARD LINKS COMPARISON:');
    console.log('All Documents (00200):');
    console.log(`  Landscaping: ${landscapingAllDocs ? '✅ EXISTS' : '❌ MISSING'}`);
    if (landscapingAllDocs) {
      console.log(`    Display Order: ${landscapingAllDocs.display_order}`);
      console.log(`    Organization: ${landscapingAllDocs.organization_id}`);
    }
    console.log(`  Construction: ${constructionAllDocs ? '✅ EXISTS' : '❌ MISSING'}`);
    if (constructionAllDocs) {
      console.log(`    Display Order: ${constructionAllDocs.display_order}`);
      console.log(`    Organization: ${constructionAllDocs.organization_id}`);
    }
    console.log('');

    console.log('Email Management (03010):');
    console.log(`  Landscaping: ${landscapingEmail ? '✅ EXISTS' : '❌ MISSING'}`);
    if (landscapingEmail) {
      console.log(`    Display Order: ${landscapingEmail.display_order}`);
      console.log(`    Organization: ${landscapingEmail.organization_id}`);
    }
    console.log(`  Construction: ${constructionEmail ? '✅ EXISTS' : '❌ MISSING'}`);
    if (constructionEmail) {
      console.log(`    Display Order: ${constructionEmail.display_order}`);
      console.log(`    Organization: ${constructionEmail.organization_id}`);
    }
    console.log('');

    // API Test - simulate what the accordion component would receive
    console.log('🔌 API SIMULATION TEST');
    console.log('======================');
    
    // Test the actual API endpoint that the accordion uses
    const response = await fetch('http://localhost:3060/api/accordion-sections');
    const apiData = await response.json();
    
    const landscapingFromAPI = apiData.find(section => section.page_prefix === '03000');
    const constructionFromAPI = apiData.find(section => section.page_prefix === '00300');
    
    console.log('Landscaping from API:');
    if (landscapingFromAPI) {
      console.log(`  Found: ✅ YES`);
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

    console.log('Construction from API:');
    if (constructionFromAPI) {
      console.log(`  Found: ✅ YES`);
      console.log(`  Children: ${constructionFromAPI.children?.length || 0}`);
      if (constructionFromAPI.children) {
        constructionFromAPI.children.forEach((child, i) => {
          console.log(`    ${i + 1}. ${child.page_prefix} - ${child.page_name} (order: ${child.display_order})`);
        });
      }
    } else {
      console.log(`  Found: ❌ NO`);
    }
    console.log('');

    // Final diagnosis
    console.log('🎯 DIAGNOSIS SUMMARY');
    console.log('====================');
    
    const issues = [];
    
    if (!landscapingMainLink && !constructionMainLink) {
      issues.push('Both sections missing main page self-reference');
    } else if (!landscapingMainLink) {
      issues.push('Landscaping missing main page self-reference');
    } else if (!constructionMainLink) {
      issues.push('Construction missing main page self-reference');
    }
    
    if (landscapingChildren.length !== constructionChildren.length) {
      issues.push('Different number of child pages');
    }
    
    if (landscapingMain?.organization_id !== constructionMain?.organization_id) {
      issues.push('Different organization IDs');
    }
    
    if (landscapingMain?.sector_id !== constructionMain?.sector_id) {
      issues.push('Different sector IDs');
    }
    
    if (!landscapingFromAPI && constructionFromAPI) {
      issues.push('Landscaping not returned by API but Construction is');
    } else if (landscapingFromAPI && !constructionFromAPI) {
      issues.push('Construction not returned by API but Landscaping is');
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

  } catch (error) {
    console.error('Comparison error:', error);
  }
}

detailedComparison().catch(console.error);

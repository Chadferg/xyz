/**
 * Test organization filtering in the accordion component
 * This will verify that the accordion properly filters pages by organization
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.log('Required: SUPABASE_URL/REACT_APP_SUPABASE_URL, SUPABASE_KEY/REACT_APP_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testOrganizationFiltering() {
  console.log('🔍 [ORG_FILTER_TEST] ========== TESTING ORGANIZATION FILTERING ==========');
  console.log('🔍 [ORG_FILTER_TEST] Supabase URL:', supabaseUrl);
  console.log('🔍 [ORG_FILTER_TEST] Timestamp:', new Date().toISOString());

  try {
    // Load all pages to analyze organization distribution
    const { data: allPages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .order('page_name');

    if (pagesError) {
      console.error('❌ [ORG_FILTER_TEST] Error loading pages:', pagesError);
      return;
    }

    console.log(`\n📊 [ORG_FILTER_TEST] Total pages in database: ${allPages?.length || 0}`);

    if (!allPages || allPages.length === 0) {
      console.log('⚠️ [ORG_FILTER_TEST] No pages found in the database!');
      return;
    }

    // Analyze organization distribution
    console.log('\n🏢 [ORG_FILTER_TEST] Organization distribution:');
    const orgDistribution = {};
    
    allPages.forEach(page => {
      const orgName = page.organisation_name || page.organization_name || 'No Organization';
      if (!orgDistribution[orgName]) {
        orgDistribution[orgName] = 0;
      }
      orgDistribution[orgName]++;
    });

    Object.keys(orgDistribution).sort().forEach(org => {
      console.log(`   - ${org}: ${orgDistribution[org]} pages`);
    });

    // Test filtering for different organizations (using actual database names)
    const testOrganizations = ['Organisations - EPCM', 'Organisations - Contractors', 'Organisations - Judicial', 'No Organization'];
    
    for (const testOrg of testOrganizations) {
      console.log(`\n🧪 [ORG_FILTER_TEST] Testing filter for organization: "${testOrg}"`);
      
      // Apply the same filtering logic as the accordion component
      const orgFilteredPages = allPages.filter(page => {
        // Always include global pages (no organization restriction)
        if (!page.organisation_name && !page.organization_id && testOrg !== 'No Organization') {
          return true;
        }
        
        if (testOrg === 'No Organization') {
          return !page.organisation_name && !page.organization_id;
        }
        
        // Include pages that match the current organization
        return page.organisation_name === testOrg || 
               page.organization_name === testOrg;
      });

      console.log(`   📋 Filtered pages: ${orgFilteredPages.length} of ${allPages.length}`);
      
      if (orgFilteredPages.length > 0) {
        console.log(`   📄 Sample filtered pages:`);
        orgFilteredPages.slice(0, 5).forEach(page => {
          console.log(`     - ${page.page_name} (Org: ${page.organisation_name || page.organization_name || 'None'})`);
        });
        
        if (orgFilteredPages.length > 5) {
          console.log(`     ... and ${orgFilteredPages.length - 5} more`);
        }
      } else {
        console.log(`   ⚠️ No pages found for organization: ${testOrg}`);
      }
    }

    // Test the default EPCM filtering specifically (using correct database name)
    console.log(`\n🎯 [ORG_FILTER_TEST] Testing default EPCM filtering (as used in accordion):`);
    
    const epcmFilteredPages = allPages.filter(page => {
      // Always include global pages (no organization restriction)
      if (!page.organisation_name && !page.organization_id) {
        return true;
      }
      
      // Include pages that match EPCM organization (using database format)
      return page.organisation_name === 'Organisations - EPCM' || 
             page.organization_name === 'Organisations - EPCM';
    });

    console.log(`   📋 EPCM + Global pages: ${epcmFilteredPages.length} of ${allPages.length}`);
    
    // Group by page prefix to see how they would map to accordion sections
    console.log(`\n📂 [ORG_FILTER_TEST] EPCM pages grouped by prefix:`);
    const prefixGroups = {};
    
    epcmFilteredPages.forEach(page => {
      const prefix = page.page_prefix || 'No Prefix';
      if (!prefixGroups[prefix]) {
        prefixGroups[prefix] = [];
      }
      prefixGroups[prefix].push(page);
    });

    Object.keys(prefixGroups).sort().forEach(prefix => {
      console.log(`   ${prefix}: ${prefixGroups[prefix].length} pages`);
      prefixGroups[prefix].slice(0, 3).forEach(page => {
        console.log(`     - ${page.page_name}`);
      });
      if (prefixGroups[prefix].length > 3) {
        console.log(`     ... and ${prefixGroups[prefix].length - 3} more`);
      }
    });

    // Test accordion sections loading
    console.log(`\n🎛️ [ORG_FILTER_TEST] Testing accordion sections loading:`);
    
    const { data: sections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('is_active', true)
      .order('display_order');

    if (sectionsError) {
      console.error('❌ [ORG_FILTER_TEST] Error loading sections:', sectionsError);
      return;
    }

    console.log(`   📋 Active accordion sections: ${sections?.length || 0}`);
    
    if (sections && sections.length > 0) {
      // Simulate the accordion's section-page association
      console.log(`\n🔗 [ORG_FILTER_TEST] Simulating section-page association for EPCM:`);
      
      const sectionsWithPages = sections.map(section => {
        const sectionPrefix = section.section_key?.replace('accordion-button-', '');
        const relatedPages = epcmFilteredPages.filter(page => {
          return page.page_prefix === sectionPrefix || 
                 page.page_name?.startsWith(sectionPrefix) ||
                 page.page_id?.startsWith(sectionPrefix);
        });
        
        return {
          ...section,
          pages: relatedPages,
          pageCount: relatedPages.length
        };
      });

      // Show sections with their page counts
      sectionsWithPages.forEach(section => {
        console.log(`   📁 ${section.title}: ${section.pageCount} pages`);
        if (section.pages.length > 0) {
          section.pages.slice(0, 2).forEach(page => {
            console.log(`     - ${page.page_name}`);
          });
          if (section.pages.length > 2) {
            console.log(`     ... and ${section.pages.length - 2} more`);
          }
        }
      });

      // Summary
      const totalAssociatedPages = sectionsWithPages.reduce((sum, section) => sum + section.pageCount, 0);
      console.log(`\n📊 [ORG_FILTER_TEST] Summary:`);
      console.log(`   - Total sections: ${sections.length}`);
      console.log(`   - Sections with pages: ${sectionsWithPages.filter(s => s.pageCount > 0).length}`);
      console.log(`   - Total pages associated: ${totalAssociatedPages}`);
      console.log(`   - Unassociated pages: ${epcmFilteredPages.length - totalAssociatedPages}`);
    }

    console.log('\n🎯 [ORG_FILTER_TEST] ========== ORGANIZATION FILTERING TEST COMPLETE ==========');

  } catch (error) {
    console.error('💥 [ORG_FILTER_TEST] Critical error:', error);
  }
}

// Run the test
testOrganizationFiltering();

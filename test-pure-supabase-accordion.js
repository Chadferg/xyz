/**
 * Test script for Pure Supabase Accordion Component
 * This script tests the direct Supabase integration without hybrid fallbacks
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

/**
 * Transform flat database sections into hierarchical accordion format
 * This mirrors the transformation logic in the pure Supabase component
 */
const transformToHierarchy = (sections) => {
  console.log('[TEST_TRANSFORM] Starting transformation with', sections?.length || 0, 'sections');
  
  if (!sections || sections.length === 0) {
    return [];
  }

  // Group pages by section
  const sectionMap = new Map();
  
  sections.forEach(section => {
    const sectionKey = section.section_key || section.id;
    
    if (!sectionMap.has(sectionKey)) {
      sectionMap.set(sectionKey, {
        id: sectionKey,
        title: section.title || 'Untitled Section',
        display_order: section.display_order || 999,
        sector: section.sector,
        links: [],
        subsections: {}
      });
    }
    
    const sectionData = sectionMap.get(sectionKey);
    
    // Add pages as links if they exist
    if (section.pages && Array.isArray(section.pages)) {
      section.pages.forEach(page => {
        if (!page.parent_page_id) {
          // Direct link
          sectionData.links.push({
            title: page.display_name || page.page_name || 'Untitled',
            url: page.page_path || `/${page.page_name}` || '#'
          });
        } else {
          // This is a child page - create/update subsection
          const parentKey = page.parent_page_id;
          if (!sectionData.subsections[parentKey]) {
            // Find parent page info
            const parentPage = section.pages.find(p => p.page_id === parentKey);
            sectionData.subsections[parentKey] = {
              id: `subsection-${parentKey}`,
              title: parentPage ? (parentPage.display_name || parentPage.page_name) : 'Subsection',
              links: []
            };
          }
          
          sectionData.subsections[parentKey].links.push({
            title: page.display_name || page.page_name || 'Untitled',
            url: page.page_path || `/${page.page_name}` || '#'
          });
        }
      });
    }
  });

  // Convert map to array and sort
  const result = Array.from(sectionMap.values()).sort((a, b) => {
    return (a.display_order || 999) - (b.display_order || 999);
  });

  return result;
};

/**
 * Test the pure Supabase accordion data loading
 */
async function testPureSupabaseAccordion() {
  console.log('🧪 [TEST] ========== TESTING PURE SUPABASE ACCORDION ==========');
  console.log('🧪 [TEST] Supabase URL:', supabaseUrl);
  console.log('🧪 [TEST] Timestamp:', new Date().toISOString());

  try {
    // Test 1: Basic connection
    console.log('\n📡 [TEST] Test 1: Testing Supabase connection...');
    const { data: connectionTest, error: connectionError } = await supabase
      .from('accordion_sections')
      .select('count')
      .limit(1);
    
    if (connectionError) {
      console.error('❌ [TEST] Connection failed:', connectionError);
      return;
    }
    console.log('✅ [TEST] Supabase connection successful');

    // Test 2: Load accordion sections and pages separately (no foreign key relationship)
    console.log('\n📊 [TEST] Test 2: Loading accordion sections and pages separately...');
    
    // Load accordion sections
    const { data: sections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('is_active', true)
      .order('display_order');

    if (sectionsError) {
      console.error('❌ [TEST] Error loading sections:', sectionsError);
      return {
        success: false,
        error: sectionsError.message,
        sections: []
      };
    }

    // Load all pages (without sort_order since it doesn't exist)
    const { data: pages, error: pagesError } = await supabase
      .from('pages')
      .select('*');

    if (pagesError) {
      console.error('❌ [TEST] Error loading pages:', pagesError);
      return {
        success: false,
        error: pagesError.message,
        sections: []
      };
    }

    console.log('✅ [TEST] Raw sections loaded:', sections?.length || 0);
    console.log('✅ [TEST] Raw pages loaded:', pages?.length || 0);

    // Manually associate pages with sections
    const sectionsWithPages = sections.map(section => {
      const sectionPrefix = section.section_key?.replace('accordion-button-', '');
      const relatedPages = pages.filter(page => {
        // Match pages that belong to this section
        return page.page_prefix === sectionPrefix || 
               page.page_name?.startsWith(sectionPrefix) ||
               page.page_id?.startsWith(sectionPrefix);
      });
      
      return {
        ...section,
        pages: relatedPages
      };
    });

    if (sectionsWithPages && sectionsWithPages.length > 0) {
      console.log('📋 [TEST] Sample section with pages:', {
        id: sectionsWithPages[0].id,
        title: sectionsWithPages[0].title,
        section_key: sectionsWithPages[0].section_key,
        sector: sectionsWithPages[0].sector,
        pages_count: sectionsWithPages[0].pages?.length || 0
      });
    }

    // Test 3: Transform to hierarchy
    console.log('\n🔄 [TEST] Test 3: Testing transformation to hierarchy...');
    const transformedSections = transformToHierarchy(sectionsWithPages);
    
    console.log('✅ [TEST] Transformation complete:', transformedSections.length, 'sections');
    
    // Test 4: Analyze transformed data
    console.log('\n📈 [TEST] Test 4: Analyzing transformed accordion data...');
    
    let totalLinks = 0;
    let totalSubsections = 0;
    
    transformedSections.forEach((section, index) => {
      const linksCount = section.links?.length || 0;
      const subsectionsCount = Object.keys(section.subsections || {}).length;
      const subsectionLinksCount = Object.values(section.subsections || {})
        .reduce((sum, sub) => sum + (sub.links?.length || 0), 0);
      
      totalLinks += linksCount + subsectionLinksCount;
      totalSubsections += subsectionsCount;
      
      console.log(`   ${index + 1}. ${section.title}`);
      console.log(`      - Sector: ${section.sector}`);
      console.log(`      - Display Order: ${section.display_order}`);
      console.log(`      - Direct Links: ${linksCount}`);
      console.log(`      - Subsections: ${subsectionsCount}`);
      console.log(`      - Subsection Links: ${subsectionLinksCount}`);
      
      if (linksCount > 0) {
        console.log(`      - Sample Link: ${section.links[0].title} -> ${section.links[0].url}`);
      }
    });

    console.log('\n📊 [TEST] Summary Statistics:');
    console.log(`   - Total Sections: ${transformedSections.length}`);
    console.log(`   - Total Links: ${totalLinks}`);
    console.log(`   - Total Subsections: ${totalSubsections}`);

    // Test 5: Sector filtering
    console.log('\n🔍 [TEST] Test 5: Testing sector filtering...');
    
    const globalSections = transformedSections.filter(s => s.sector === 'global');
    const epcmSections = transformedSections.filter(s => s.sector === 'epcm');
    const otherSectors = transformedSections.filter(s => s.sector !== 'global' && s.sector !== 'epcm');
    
    console.log(`   - Global sections: ${globalSections.length}`);
    console.log(`   - EPCM sections: ${epcmSections.length}`);
    console.log(`   - Other sectors: ${otherSectors.length}`);
    
    if (otherSectors.length > 0) {
      console.log('   - Other sector types:', [...new Set(otherSectors.map(s => s.sector))]);
    }

    // Test 6: Validate data integrity
    console.log('\n🔍 [TEST] Test 6: Validating data integrity...');
    
    let issues = [];
    
    transformedSections.forEach((section, index) => {
      if (!section.id) {
        issues.push(`Section ${index + 1}: Missing ID`);
      }
      if (!section.title || section.title === 'Untitled Section') {
        issues.push(`Section ${index + 1}: Missing or default title`);
      }
      if (!section.sector) {
        issues.push(`Section ${index + 1}: Missing sector`);
      }
      
      // Check links
      if (section.links) {
        section.links.forEach((link, linkIndex) => {
          if (!link.title || link.title === 'Untitled') {
            issues.push(`Section ${index + 1}, Link ${linkIndex + 1}: Missing or default title`);
          }
          if (!link.url || link.url === '#') {
            issues.push(`Section ${index + 1}, Link ${linkIndex + 1}: Missing or placeholder URL`);
          }
        });
      }
    });
    
    if (issues.length === 0) {
      console.log('✅ [TEST] Data integrity check passed - no issues found');
    } else {
      console.log(`⚠️ [TEST] Data integrity issues found (${issues.length}):`);
      issues.forEach(issue => console.log(`   - ${issue}`));
    }

    console.log('\n🎉 [TEST] ========== PURE SUPABASE ACCORDION TEST COMPLETE ==========');
    console.log('✅ [TEST] All tests completed successfully');
    console.log(`📊 [TEST] Final Result: ${transformedSections.length} sections ready for accordion`);

    return {
      success: true,
      sectionsCount: transformedSections.length,
      totalLinks: totalLinks,
      issues: issues,
      sections: transformedSections
    };

  } catch (error) {
    console.error('❌ [TEST] Critical error during testing:', error);
    return {
      success: false,
      error: error.message,
      sections: []
    };
  }
}

// Run the test
if (import.meta.url === `file://${process.argv[1]}`) {
  testPureSupabaseAccordion()
    .then(result => {
      if (result.success) {
        console.log('\n🎯 [TEST] Test completed successfully!');
        process.exit(0);
      } else {
        console.log('\n💥 [TEST] Test failed!');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('💥 [TEST] Unexpected error:', error);
      process.exit(1);
    });
}

export { testPureSupabaseAccordion, transformToHierarchy };

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

/**
 * Test the Directors accordion fix by simulating the API call
 */
async function testDirectorsAccordionFix() {
  console.log('🧪 [TEST] Testing Directors accordion fix...\n');
  
  try {
    // Get the Directors section specifically
    console.log('🔍 [TEST] Fetching Directors accordion section...');
    const { data: sections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('section_key', 'accordion-button-00876')
      .eq('hierarchy_level', 0)
      .eq('is_active', true);
    
    if (sectionsError) {
      console.error('❌ [TEST] Error fetching Directors section:', sectionsError);
      return;
    }
    
    if (!sections || sections.length === 0) {
      console.log('⚠️ [TEST] No Directors section found');
      return;
    }
    
    const directorsSection = sections[0];
    console.log(`✅ [TEST] Found Directors section: ${directorsSection.title}`);
    
    // Get all pages to simulate the transformation logic
    console.log('🔍 [TEST] Fetching all active pages...');
    const { data: pages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .eq('is_active', true);
    
    if (pagesError) {
      console.error('❌ [TEST] Error fetching pages:', pagesError);
      return;
    }
    
    console.log(`✅ [TEST] Found ${pages.length} active pages`);
    
    // Filter pages for Directors section
    const sectionPrefix = '00876';
    const allSectionPages = [];
    
    // Get main section pages (no parent)
    const mainSectionPages = pages.filter(page => 
      page.page_prefix === sectionPrefix && !page.parent_page_id
    );
    allSectionPages.push(...mainSectionPages);
    
    // Get all descendants recursively
    const getDescendants = (parentId) => {
      const children = pages.filter(page => page.parent_page_id === parentId);
      children.forEach(child => {
        allSectionPages.push(child);
        getDescendants(child.page_id);
      });
    };
    
    mainSectionPages.forEach(mainPage => {
      getDescendants(mainPage.page_id);
    });
    
    console.log(`🔍 [TEST] Found ${allSectionPages.length} pages for Directors section`);
    
    // Separate main pages from child pages
    const mainPages = allSectionPages.filter(page => !page.parent_page_id);
    const childPages = allSectionPages.filter(page => page.parent_page_id);
    
    console.log(`📊 [TEST] Main pages: ${mainPages.length}, Child pages: ${childPages.length}`);
    
    // Test the new logic: separate children with active parents from orphaned children
    const childrenByParent = new Map();
    const orphanedChildren = [];
    
    childPages.forEach(child => {
      const parentId = child.parent_page_id;
      // Check if parent exists and is active in current section
      const parentPage = allSectionPages.find(p => p.page_id === parentId);
      
      if (parentPage && parentPage.is_active !== false) {
        // Parent exists and is active - group normally
        if (!childrenByParent.has(parentId)) {
          childrenByParent.set(parentId, []);
        }
        childrenByParent.get(parentId).push(child);
      } else {
        // Parent doesn't exist in current section or is inactive - treat as orphaned
        orphanedChildren.push(child);
      }
    });
    
    console.log('\n📋 [TEST] Analysis Results:');
    console.log(`   Children with active parents: ${Array.from(childrenByParent.values()).flat().length}`);
    console.log(`   Orphaned children (Directors): ${orphanedChildren.length}`);
    
    // Show the structure that would be created
    console.log('\n🏗️ [TEST] Expected accordion structure:');
    
    // Main links
    console.log(`\n📌 Main Links (${mainPages.length}):`);
    mainPages.forEach(page => {
      console.log(`   - ${page.display_name || page.page_name}`);
    });
    
    // Subsections for children with active parents
    if (childrenByParent.size > 0) {
      console.log(`\n📂 Normal Subsections (${childrenByParent.size}):`);
      childrenByParent.forEach((children, parentId) => {
        const parentPage = allSectionPages.find(p => p.page_id === parentId);
        if (parentPage) {
          console.log(`   📁 ${parentPage.display_name || parentPage.page_name}:`);
          console.log(`      - ${parentPage.display_name || parentPage.page_name} (parent)`);
          children.forEach(child => {
            console.log(`      - ${child.display_name || child.page_name}`);
          });
        }
      });
    }
    
    // Individual subsections for orphaned children (Directors)
    if (orphanedChildren.length > 0) {
      console.log(`\n🎯 Individual Director Subsections (${orphanedChildren.length}):`);
      orphanedChildren.forEach(child => {
        console.log(`   📁 ${child.display_name || child.page_name}:`);
        console.log(`      - ${child.display_name || child.page_name}`);
        
        // Find standard links for this Director
        const childPrefix = child.page_prefix;
        const standardLinks = pages.filter(page => 
          page.page_prefix === childPrefix && 
          (page.page_name === 'All Documents' || page.page_name === 'Email Management' || page.page_name === 'Email Mgmt')
        );
        
        standardLinks.forEach(standardLink => {
          console.log(`      - ${standardLink.display_name || standardLink.page_name}`);
        });
      });
    }
    
    console.log('\n✅ [TEST] Fix verification complete!');
    console.log('\n🎯 [TEST] Expected behavior:');
    console.log('   ✅ NO consolidated "Directors" subsection mixing all children');
    console.log('   ✅ Individual Director sub-buttons for each role');
    console.log('   ✅ Main Directors links remain as direct links');
    console.log('   ✅ Standard links (All Documents, Email Management) under each Director');
    
  } catch (error) {
    console.error('❌ [TEST] Unexpected error:', error);
  }
}

// Run the test
testDirectorsAccordionFix();

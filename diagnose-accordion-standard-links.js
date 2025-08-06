#!/usr/bin/env node

/**
 * Diagnostic Script: Accordion Standard Links Analysis
 * 
 * This script analyzes the current state of the accordion system to identify
 * sections that are missing the standard links (00200 All Documents and 03010 Email Management)
 * as documented in the accordion master documentation.
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

async function analyzeAccordionStandardLinks() {
  console.log('🔍 ACCORDION STANDARD LINKS DIAGNOSTIC');
  console.log('=====================================\n');

  try {
    // Get all pages from the database
    const { data: pages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .order('page_prefix');

    if (pagesError) {
      console.error('❌ Error fetching pages:', pagesError);
      return;
    }

    console.log(`📊 Total pages in database: ${pages.length}\n`);

    // Analyze main sections (pages without parents)
    const mainSections = pages.filter(page => 
      !page.parent_page_id && 
      page.page_prefix && 
      page.page_prefix.match(/^[0-9]{5}$/) &&
      !['00200', '03010'].includes(page.page_prefix)
    );

    console.log(`🏗️  Main sections found: ${mainSections.length}`);
    console.log('Main sections:', mainSections.map(s => `${s.page_prefix} - ${s.page_name || s.display_name}`).join(', '));
    console.log('');

    // Analyze each main section for standard links
    const analysisResults = [];

    for (const section of mainSections) {
      const childPages = pages.filter(page => page.parent_page_id === section.page_id);
      
      // Check for standard links
      const hasAllDocs = childPages.some(child => child.page_prefix === '00200');
      const hasEmailMgmt = childPages.some(child => child.page_prefix === '03010');
      
      // Check for section-specific D & E prefixed pages
      const dPrefix = `D${section.page_prefix}`;
      const ePrefix = `E${section.page_prefix}`;
      const hasDPrefixDocs = childPages.some(child => child.page_prefix === dPrefix);
      const hasEPrefixEmail = childPages.some(child => child.page_prefix === ePrefix);
      
      // Check if this section has sub-sections (not just standard links or D/E prefixes)
      const hasSubSections = childPages.some(child => 
        child.page_prefix !== '00200' && 
        child.page_prefix !== '03010' &&
        !child.page_prefix?.startsWith('D') &&
        !child.page_prefix?.startsWith('E') &&
        child.page_prefix && 
        child.page_prefix.match(/^[0-9]{5}$/)
      );

      // A section needs standard links if it has no sub-sections AND lacks both standard and section-specific links
      const needsAllDocs = !hasSubSections && !hasAllDocs && !hasDPrefixDocs;
      const needsEmailMgmt = !hasSubSections && !hasEmailMgmt && !hasEPrefixEmail;

      const analysis = {
        section,
        childPages,
        hasAllDocs,
        hasEmailMgmt,
        hasDPrefixDocs,
        hasEPrefixEmail,
        hasSubSections,
        needsAllDocs,
        needsEmailMgmt,
        needsStandardLinks: needsAllDocs || needsEmailMgmt,
        dPrefix,
        ePrefix
      };

      analysisResults.push(analysis);
    }

    // Report sections that need standard links
    const sectionsNeedingFix = analysisResults.filter(result => result.needsStandardLinks);
    
    console.log('📋 ANALYSIS RESULTS');
    console.log('==================\n');

    if (sectionsNeedingFix.length === 0) {
      console.log('✅ All sections have proper standard links!');
    } else {
      console.log(`❌ ${sectionsNeedingFix.length} sections need standard links:\n`);
      
      sectionsNeedingFix.forEach(result => {
        const section = result.section;
        console.log(`🔧 ${section.page_prefix} - ${section.page_name || section.display_name}`);
        console.log(`   Missing: ${!result.hasAllDocs ? '00200 (All Documents) ' : ''}${!result.hasEmailMgmt ? '03010 (Email Management)' : ''}`);
        console.log(`   Current children: ${result.childPages.length > 0 ? result.childPages.map(c => c.page_prefix).join(', ') : 'none'}`);
        console.log(`   Organization: ${section.organisation_name || section.organization_id || 'none'}`);
        console.log('');
      });
    }

    // Show sections with sub-sections (these should have standard links under each sub-section)
    const sectionsWithSubSections = analysisResults.filter(result => result.hasSubSections);
    
    if (sectionsWithSubSections.length > 0) {
      console.log('🏢 SECTIONS WITH SUB-SECTIONS');
      console.log('=============================\n');
      
      sectionsWithSubSections.forEach(result => {
        const section = result.section;
        console.log(`📁 ${section.page_prefix} - ${section.page_name || section.display_name}`);
        
        const subSections = result.childPages.filter(child => 
          child.page_prefix !== '00200' && 
          child.page_prefix !== '03010' &&
          child.page_prefix && 
          child.page_prefix.match(/^[0-9]{5}$/)
        );
        
        console.log(`   Sub-sections: ${subSections.map(s => `${s.page_prefix} (${s.page_name || s.display_name})`).join(', ')}`);
        console.log(`   Has main All Docs: ${result.hasAllDocs ? '✅' : '❌'}`);
        console.log(`   Has main Email Mgmt: ${result.hasEmailMgmt ? '✅' : '❌'}`);
        
        // Check each sub-section for standard links
        subSections.forEach(subSection => {
          const subChildren = pages.filter(page => page.parent_page_id === subSection.page_id);
          const subHasAllDocs = subChildren.some(child => child.page_prefix === '00200');
          const subHasEmailMgmt = subChildren.some(child => child.page_prefix === '03010');
          
          console.log(`     └─ ${subSection.page_prefix}: All Docs ${subHasAllDocs ? '✅' : '❌'}, Email Mgmt ${subHasEmailMgmt ? '✅' : '❌'}`);
        });
        
        console.log('');
      });
    }

    // Show current hierarchy for verification
    console.log('🌳 CURRENT HIERARCHY STRUCTURE');
    console.log('==============================\n');
    
    const hierarchyMap = new Map();
    
    // Build hierarchy map
    pages.forEach(page => {
      if (!page.parent_page_id) {
        // Root level page
        if (!hierarchyMap.has('ROOT')) {
          hierarchyMap.set('ROOT', []);
        }
        hierarchyMap.get('ROOT').push(page);
      } else {
        // Child page
        if (!hierarchyMap.has(page.parent_page_id)) {
          hierarchyMap.set(page.parent_page_id, []);
        }
        hierarchyMap.get(page.parent_page_id).push(page);
      }
    });

    // Display hierarchy for main sections
    const rootPages = hierarchyMap.get('ROOT') || [];
    const mainSectionPages = rootPages.filter(page => 
      page.page_prefix && 
      page.page_prefix.match(/^[0-9]{5}$/) &&
      !['00200', '03010'].includes(page.page_prefix)
    ).sort((a, b) => a.page_prefix.localeCompare(b.page_prefix));

    mainSectionPages.forEach(mainPage => {
      console.log(`📂 ${mainPage.page_prefix} - ${mainPage.page_name || mainPage.display_name}`);
      
      const children = hierarchyMap.get(mainPage.page_id) || [];
      children.sort((a, b) => (a.page_prefix || '').localeCompare(b.page_prefix || ''));
      
      children.forEach((child, index) => {
        const isLast = index === children.length - 1;
        const prefix = isLast ? '└──' : '├──';
        console.log(`   ${prefix} ${child.page_prefix} - ${child.page_name || child.display_name}`);
        
        // Show grandchildren if any
        const grandchildren = hierarchyMap.get(child.page_id) || [];
        if (grandchildren.length > 0) {
          grandchildren.sort((a, b) => (a.page_prefix || '').localeCompare(b.page_prefix || ''));
          grandchildren.forEach((grandchild, gIndex) => {
            const gIsLast = gIndex === grandchildren.length - 1;
            const gPrefix = isLast ? '    ' : '│   ';
            const gConnector = gIsLast ? '└──' : '├──';
            console.log(`   ${gPrefix}${gConnector} ${grandchild.page_prefix} - ${grandchild.page_name || grandchild.display_name}`);
          });
        }
      });
      console.log('');
    });

    console.log('🎯 RECOMMENDATIONS');
    console.log('==================\n');
    
    if (sectionsNeedingFix.length > 0) {
      console.log('To fix the missing standard links, run:');
      console.log('1. Execute the SQL script: fix-all-sections-missing-standard-links.sql');
      console.log('2. Or run the specific script: fix-construction-section-hierarchy.sql (for Construction only)');
      console.log('');
      console.log('These scripts will add the missing 00200 (All Documents) and 03010 (Email Management)');
      console.log('child pages to sections that don\'t have sub-sections.');
    } else {
      console.log('✅ No action needed - all sections have proper standard links!');
    }

  } catch (error) {
    console.error('❌ Error during analysis:', error);
  }
}

// Run the analysis
if (import.meta.url === `file://${process.argv[1]}`) {
  analyzeAccordionStandardLinks();
}

export { analyzeAccordionStandardLinks };

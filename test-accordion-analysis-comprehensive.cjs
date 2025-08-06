/**
 * Comprehensive Accordion Analysis Script
 * 
 * This script analyzes the current accordion system to understand:
 * 1. What pages are currently showing in the accordion
 * 2. What pages exist in the database but are not showing
 * 3. The filtering logic and why certain pages are excluded
 * 4. Organization-specific page allocation
 * 
 * Run with: node test-accordion-analysis-comprehensive.cjs
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Organization IDs for reference
const ORGANIZATION_IDS = {
  'Organizations - Shared': '02477804-5d5b-416f-9068-33db504807b9',
  'Organizations - EPCM': '90cd635a-380f-4586-a3b7-a09103b6df94',
  'Organizations - Contractors': '8965e2e0-47b3-47c4-b6a4-1157508430e1',
  'Organizations - Judicial': '02477804-5d5b-416f-9068-33db504807b8',
  'Organizations - All': '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1'
};

// Section mappings from multiple sources in the codebase
const SECTION_MAPPINGS = {
  // From getSectionNameFromPrefix in ui-display-settings.js (dynamic mapping)
  dynamic: {
    '001': 'Home',
    '002': 'Commercial', 
    '003': 'Construction',
    '004': 'Contracts',
    '008': 'Design',
    '009': 'Document Control',
    '010': 'Engineering',
    '011': 'Environmental',
    '012': 'Finance',
    '013': 'Health & Safety',
    '014': 'Human Resources',
    '015': 'Information Technology',
    '016': 'Legal',
    '017': 'Logistics',
    '018': 'Maintenance',
    '019': 'Marketing',
    '020': 'Operations',
    '021': 'Procurement',
    '022': 'Quality',
    '023': 'Risk Management',
    '024': 'Security',
    '025': 'Training',
    '030': 'Other'
  },
  
  // From 00200-ui-display-mappings.js (static mapping)
  static: {
    'accordion-button-00100': { title: 'Home', sector: 'global' },
    'accordion-button-00102': { title: 'Administration', sector: 'global' },
    'accordion-button-00200': { title: 'Commercial', sector: 'epcm' },
    'accordion-button-00300': { title: 'Construction mgmt', sector: 'epcm' },
    'accordion-button-00400': { title: 'Contracts', sector: 'epcm' },
    'accordion-button-00800': { title: 'Design', sector: 'epcm' },
    'accordion-button-00872': { title: 'Developer', sector: 'epcm' },
    'accordion-button-00875': { title: 'Directors', sector: 'epcm' },
    'accordion-button-00900': { title: 'Document control', sector: 'epcm' },
    'accordion-button-02050': { title: 'Information Technology', sector: 'contractor' },
    'accordion-settings': { title: 'Settings', sector: 'global' }
  }
};

// Current accordion sections from the screenshot
const CURRENT_ACCORDION_SECTIONS = [
  'Construction',
  'Contracts', 
  'Directors',
  'Document Control',
  'Home',
  'Information Technology',
  'Other',
  'Settings'
];

async function analyzeAccordionSystem() {
  console.log('🔍 ========== COMPREHENSIVE ACCORDION ANALYSIS ==========');
  console.log('📅 Analysis Date:', new Date().toISOString());
  console.log('');

  try {
    // 1. Fetch all pages from database
    console.log('📊 Step 1: Fetching all pages from database...');
    const { data: allPages, error: pagesError } = await supabase
      .from('pages')
      .select(`
        page_id,
        page_name,
        page_slug,
        page_prefix,
        organization_id,
        organisation_name,
        sector_name,
        created_at,
        updated_at
      `)
      .order('page_prefix');

    if (pagesError) {
      throw new Error(`Error fetching pages: ${pagesError.message}`);
    }

    console.log(`✅ Found ${allPages.length} total pages in database`);
    console.log('');

    // 2. Fetch organization names for reference
    console.log('📊 Step 2: Fetching organization details...');
    const { data: organizations, error: orgError } = await supabase
      .from('organizations')
      .select('id, name, is_active');

    if (orgError) {
      throw new Error(`Error fetching organizations: ${orgError.message}`);
    }

    // Create organization lookup
    const orgLookup = {};
    organizations.forEach(org => {
      orgLookup[org.id] = org.name;
    });

    console.log(`✅ Found ${organizations.length} organizations`);
    organizations.forEach(org => {
      console.log(`   - ${org.name} (${org.id}) - Active: ${org.is_active}`);
    });
    console.log('');

    // 3. Fetch accordion sections from database
    console.log('📊 Step 3: Fetching accordion sections from database...');
    const { data: dbSections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .order('display_order');

    if (sectionsError) {
      console.error('❌ Error fetching accordion sections:', sectionsError.message);
    } else {
      console.log(`✅ Found ${dbSections.length} accordion sections in database`);
      dbSections.forEach(section => {
        console.log(`   - ${section.section_key}: ${section.title} (${section.sector}) - Active: ${section.is_active}`);
      });
    }
    console.log('');

    // 4. Analyze pages by organization
    console.log('📊 Step 4: Analyzing pages by organization...');
    
    const pagesByOrg = {};
    const sectionsByOrg = {};
    
    allPages.forEach(page => {
      const orgName = orgLookup[page.organization_id] || 'Unknown Organization';
      const sectionKey = page.page_prefix.substring(0, 3);
      const sectionName = SECTION_MAPPINGS.dynamic[sectionKey] || `Section ${sectionKey}`;
      
      // Group by organization
      if (!pagesByOrg[orgName]) {
        pagesByOrg[orgName] = [];
        sectionsByOrg[orgName] = new Set();
      }
      
      pagesByOrg[orgName].push({
        ...page,
        section_key: sectionKey,
        section_name: sectionName,
        unique_ref: `ACCORDION_FILTER_${page.page_prefix}_${page.page_slug}_${page.organization_id.substring(0, 8)}`
      });
      
      sectionsByOrg[orgName].add(sectionName);
    });

    // Display organization breakdown
    for (const [orgName, pages] of Object.entries(pagesByOrg)) {
      console.log(`🏢 ${orgName}:`);
      console.log(`   📄 Pages: ${pages.length}`);
      console.log(`   📂 Sections: ${Array.from(sectionsByOrg[orgName]).sort().join(', ')}`);
      
      // Show page breakdown by section
      const pageSections = {};
      pages.forEach(page => {
        if (!pageSections[page.section_name]) {
          pageSections[page.section_name] = [];
        }
        pageSections[page.section_name].push(page);
      });
      
      for (const [sectionName, sectionPages] of Object.entries(pageSections)) {
        console.log(`     📂 ${sectionName} (${sectionPages.length} pages):`);
        sectionPages.forEach(page => {
          console.log(`        - ${page.page_prefix}: ${page.page_name} [${page.unique_ref}] ✅`);
        });
      }
      console.log('');
    }

    // 5. Analyze EPCM + Shared combination (current default)
    console.log('📊 Step 5: Analyzing EPCM + Shared combination (current accordion logic)...');
    
    const epcmPages = pagesByOrg['Organizations - EPCM'] || [];
    const sharedPages = pagesByOrg['Organizations - Shared'] || [];
    const combinedPages = [...epcmPages, ...sharedPages];
    
    console.log(`🔗 EPCM Pages: ${epcmPages.length}`);
    console.log(`🔗 Shared Pages: ${sharedPages.length}`);
    console.log(`🔗 Combined Pages: ${combinedPages.length}`);
    console.log('');

    // Group combined pages by section
    const combinedSections = {};
    combinedPages.forEach(page => {
      if (!combinedSections[page.section_name]) {
        combinedSections[page.section_name] = [];
      }
      combinedSections[page.section_name].push(page);
    });

    console.log('📂 Combined sections that SHOULD appear in accordion:');
    const expectedSections = Object.keys(combinedSections).sort();
    expectedSections.forEach(sectionName => {
      const pages = combinedSections[sectionName];
      console.log(`   📂 ${sectionName}: ${pages.length} pages`);
      
      pages.forEach(page => {
        console.log(`      - ${page.page_prefix}: ${page.page_name} [${page.unique_ref}] (${orgLookup[page.organization_id]})`);
      });
    });
    console.log('');

    // 6. Compare with current accordion sections
    console.log('📊 Step 6: Comparing expected vs current accordion sections...');
    
    console.log('🎯 Current accordion sections (from screenshot):');
    CURRENT_ACCORDION_SECTIONS.forEach(section => {
      console.log(`   ✅ ${section}`);
    });
    console.log('');

    console.log('🎯 Expected sections (from database pages):');
    expectedSections.forEach(section => {
      const isInCurrent = CURRENT_ACCORDION_SECTIONS.includes(section);
      console.log(`   ${isInCurrent ? '✅' : '❌'} ${section} ${isInCurrent ? '' : '(MISSING FROM ACCORDION)'}`);
    });
    console.log('');

    console.log('🎯 Database accordion sections:');
    if (dbSections) {
      dbSections.forEach(section => {
        const isInCurrent = CURRENT_ACCORDION_SECTIONS.includes(section.title);
        console.log(`   ${isInCurrent ? '✅' : '❌'} ${section.title} (${section.section_key}) ${isInCurrent ? '' : '(MISSING FROM ACCORDION)'}`);
      });
    }
    console.log('');

    console.log('🎯 Sections in accordion but not in expected:');
    CURRENT_ACCORDION_SECTIONS.forEach(section => {
      const isInExpected = expectedSections.includes(section);
      const isInDb = dbSections ? dbSections.some(s => s.title === section) : false;
      if (!isInExpected) {
        console.log(`   ⚠️  ${section} (IN ACCORDION BUT NOT IN DATABASE PAGES) ${isInDb ? '- EXISTS IN DB SECTIONS' : '- NOT IN DB SECTIONS'}`);
      }
    });
    console.log('');

    // 7. Identify missing pages and potential issues
    console.log('📊 Step 7: Identifying potential issues...');
    
    const missingFromAccordion = expectedSections.filter(section => 
      !CURRENT_ACCORDION_SECTIONS.includes(section)
    );
    
    const extraInAccordion = CURRENT_ACCORDION_SECTIONS.filter(section => 
      !expectedSections.includes(section)
    );

    console.log('🚨 ISSUES IDENTIFIED:');
    
    if (missingFromAccordion.length > 0) {
      console.log(`   ❌ ${missingFromAccordion.length} sections missing from accordion:`);
      missingFromAccordion.forEach(section => {
        const pages = combinedSections[section] || [];
        console.log(`      - ${section} (${pages.length} pages)`);
        pages.forEach(page => {
          console.log(`        * ${page.page_prefix}: ${page.page_name} [${page.unique_ref}]`);
        });
      });
    }
    
    if (extraInAccordion.length > 0) {
      console.log(`   ⚠️  ${extraInAccordion.length} sections in accordion without database pages:`);
      extraInAccordion.forEach(section => {
        const isInDb = dbSections ? dbSections.some(s => s.title === section) : false;
        console.log(`      - ${section} ${isInDb ? '(exists in accordion_sections table)' : '(likely static/hardcoded)'}`);
      });
    }
    console.log('');

    // 8. Check page prefixes that might not have section mappings
    console.log('📊 Step 8: Checking for unmapped page prefixes...');
    
    const unmappedPrefixes = new Set();
    combinedPages.forEach(page => {
      if (!SECTION_MAPPINGS.dynamic[page.section_key]) {
        unmappedPrefixes.add(page.section_key);
      }
    });
    
    if (unmappedPrefixes.size > 0) {
      console.log(`⚠️  Found ${unmappedPrefixes.size} page prefixes without section mappings:`);
      Array.from(unmappedPrefixes).sort().forEach(prefix => {
        const pagesWithPrefix = combinedPages.filter(p => p.section_key === prefix);
        console.log(`   - ${prefix}: ${pagesWithPrefix.length} pages (${pagesWithPrefix.map(p => p.page_prefix).join(', ')})`);
      });
    } else {
      console.log('✅ All page prefixes have section mappings');
    }
    console.log('');

    // 9. Analyze section mapping discrepancies
    console.log('📊 Step 9: Analyzing section mapping discrepancies...');
    
    console.log('🔍 SECTION MAPPING ANALYSIS:');
    console.log('');
    
    console.log('1. 📋 Dynamic mappings (getSectionNameFromPrefix):');
    Object.entries(SECTION_MAPPINGS.dynamic).forEach(([prefix, name]) => {
      console.log(`   ${prefix} -> ${name}`);
    });
    console.log('');
    
    console.log('2. 📋 Static mappings (ui-display-mappings.js):');
    Object.entries(SECTION_MAPPINGS.static).forEach(([key, info]) => {
      console.log(`   ${key} -> ${info.title} (${info.sector})`);
    });
    console.log('');
    
    if (dbSections) {
      console.log('3. 📋 Database mappings (accordion_sections table):');
      dbSections.forEach(section => {
        console.log(`   ${section.section_key} -> ${section.title} (${section.sector})`);
      });
      console.log('');
    }

    // 10. Generate filtering recommendations
    console.log('📊 Step 10: Generating recommendations...');
    
    console.log('💡 RECOMMENDATIONS:');
    console.log('');
    
    console.log('1. 🔧 LOGGING IMPROVEMENTS NEEDED:');
    console.log('   - Add unique reference logging for each page: [ACCORDION_FILTER_{unique_ref}]');
    console.log('   - Log organization source for each page in accordion build process');
    console.log('   - Add section-level filtering logs with page counts');
    console.log('   - Log which mapping system is being used (dynamic vs static vs database)');
    console.log('');
    
    console.log('2. 🔍 FILTERING ISSUES TO INVESTIGATE:');
    if (missingFromAccordion.length > 0) {
      console.log('   - Check why these sections are not appearing in accordion:');
      missingFromAccordion.forEach(section => {
        console.log(`     * ${section}`);
      });
    }
    console.log('   - Verify buildSectionsFromPages() method is processing all pages correctly');
    console.log('   - Check if getSectionNameFromPrefix() has all required mappings');
    console.log('   - Investigate why accordion_sections table data is not being used');
    console.log('');
    
    console.log('3. 🎯 SPECIFIC FIXES NEEDED:');
    console.log('   - Update getSectionNameFromPrefix() to match accordion_sections table');
    console.log('   - Add logging in buildSectionsFromPages() for each page processed');
    console.log('   - Add unique reference generation for filtering and debugging');
    console.log('   - Verify organization filtering logic in fetchMultipleOrganizationPages()');
    console.log('   - Consider using accordion_sections table as the authoritative source');
    console.log('');

    // 11. Generate unique references for all pages
    console.log('📊 Step 11: Generating unique references for filtering...');
    
    console.log('🔑 UNIQUE REFERENCES FOR FILTERING:');
    const allUniqueRefs = [];
    
    for (const [orgName, pages] of Object.entries(pagesByOrg)) {
      console.log(`\n📁 ${orgName}:`);
      pages.forEach(page => {
        allUniqueRefs.push(page.unique_ref);
        console.log(`   ${page.unique_ref} -> ${page.page_prefix}: ${page.page_name}`);
      });
    }
    
    console.log(`\n✅ Generated ${allUniqueRefs.length} unique references for filtering`);
    console.log('');

    // 12. Summary
    console.log('📊 ========== ANALYSIS SUMMARY ==========');
    console.log(`📄 Total pages in database: ${allPages.length}`);
    console.log(`🏢 Organizations: ${organizations.length}`);
    console.log(`📂 Database accordion sections: ${dbSections ? dbSections.length : 0}`);
    console.log(`📂 Expected accordion sections: ${expectedSections.length}`);
    console.log(`📂 Current accordion sections: ${CURRENT_ACCORDION_SECTIONS.length}`);
    console.log(`❌ Missing sections: ${missingFromAccordion.length}`);
    console.log(`⚠️  Extra sections: ${extraInAccordion.length}`);
    console.log(`🔑 Unique references generated: ${allUniqueRefs.length}`);
    console.log('');
    
    if (missingFromAccordion.length === 0 && extraInAccordion.length === 0) {
      console.log('🎉 ACCORDION IS CORRECTLY CONFIGURED!');
    } else {
      console.log('🚨 ACCORDION NEEDS FIXES - See recommendations above');
      console.log('');
      console.log('🔧 IMMEDIATE ACTION ITEMS:');
      console.log('1. Fix getSectionNameFromPrefix() mapping in ui-display-settings.js');
      console.log('2. Add comprehensive logging with unique references');
      console.log('3. Investigate why accordion_sections table is not being used');
      console.log('4. Update buildSectionsFromPages() to handle all page prefixes');
    }
    
    console.log('========== ANALYSIS COMPLETE ==========');

  } catch (error) {
    console.error('❌ Error during analysis:', error);
    process.exit(1);
  }
}

// Run the analysis
analyzeAccordionSystem();

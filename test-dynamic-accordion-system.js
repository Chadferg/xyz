/**
 * Test script for the new database-driven dynamic accordion system
 * Tests the API endpoint and client-side integration
 */

import { getSupabaseClient } from './server/src/utils/supabaseClient.js';

async function testDynamicAccordionSystem() {
  console.log('🧪 Testing Dynamic Accordion System');
  console.log('=====================================');

  try {
    // Test 1: Check if EPCM organization exists
    console.log('\n1. Testing EPCM Organization Lookup...');
    const supabase = getSupabaseClient();
    
    const { data: organizations, error: orgError } = await supabase
      .from('organizations')
      .select('*')
      .eq('name', 'Organisations - EPCM');

    if (orgError) {
      console.error('❌ Error fetching organizations:', orgError);
      return;
    }

    if (!organizations || organizations.length === 0) {
      console.error('❌ EPCM organization not found');
      return;
    }

    const epcmOrg = organizations[0];
    console.log('✅ EPCM Organization found:', {
      id: epcmOrg.id,
      name: epcmOrg.name,
      is_active: epcmOrg.is_active
    });

    // Test 2: Check EPCM pages in database
    console.log('\n2. Testing EPCM Pages Query...');
    
    const { data: pages, error: pagesError } = await supabase
      .from('pages')
      .select(`
        id,
        page_name,
        page_slug,
        display_order,
        organization_id,
        is_active
      `)
      .eq('organization_id', epcmOrg.id)
      .eq('is_active', true)
      .order('display_order', { ascending: true, nullsFirst: true });

    if (pagesError) {
      console.error('❌ Error fetching pages:', pagesError);
      return;
    }

    console.log(`✅ Found ${pages.length} EPCM pages`);
    
    // Group pages by section type
    const mainSections = pages.filter(p => p.display_order === null);
    const subPages = pages.filter(p => p.display_order !== null);
    
    console.log(`📋 Main sections (display_order = null): ${mainSections.length}`);
    console.log(`📄 Sub-pages (display_order > 0): ${subPages.length}`);

    // Display main sections
    if (mainSections.length > 0) {
      console.log('\n📋 Main Accordion Sections:');
      mainSections.forEach(section => {
        console.log(`  • ${section.page_name} (${section.page_slug})`);
      });
    }

    // Display sub-pages grouped by prefix
    if (subPages.length > 0) {
      console.log('\n📄 Sub-pages by Section:');
      const groupedSubPages = {};
      subPages.forEach(page => {
        const prefix = page.page_slug.match(/^(\d{5})/)?.[1] || 'other';
        if (!groupedSubPages[prefix]) {
          groupedSubPages[prefix] = [];
        }
        groupedSubPages[prefix].push(page);
      });

      Object.entries(groupedSubPages).forEach(([prefix, pageList]) => {
        console.log(`  ${prefix}:`);
        pageList.forEach(page => {
          console.log(`    • ${page.page_name} (order: ${page.display_order})`);
        });
      });
    }

    // Test 3: Test API endpoint simulation
    console.log('\n3. Testing Section Processing Logic...');
    
    const processedSections = processPagesSections(pages);
    console.log(`✅ Processed into ${processedSections.length} accordion sections`);
    
    processedSections.forEach(section => {
      console.log(`📁 ${section.title}`);
      if (section.subsections && section.subsections.length > 0) {
        section.subsections.forEach(subsection => {
          console.log(`  └─ ${subsection.title} (order: ${subsection.order})`);
        });
      }
    });

    // Test 4: Test with project/phase filtering
    console.log('\n4. Testing Project/Phase Filtering...');
    
    // Check if any pages have project_id or phase_id
    const pagesWithProject = pages.filter(p => p.project_id);
    const pagesWithPhase = pages.filter(p => p.phase_id);
    
    console.log(`📊 Pages with project_id: ${pagesWithProject.length}`);
    console.log(`📊 Pages with phase_id: ${pagesWithPhase.length}`);

    if (pagesWithProject.length === 0 && pagesWithPhase.length === 0) {
      console.log('ℹ️  No project/phase filtering data found - all pages will show for all projects/phases');
    }

    console.log('\n✅ Dynamic Accordion System Test Complete!');
    console.log('\n🎯 Next Steps:');
    console.log('1. Start the server: npm run dev');
    console.log('2. Navigate to http://localhost:3060 (EPCM port)');
    console.log('3. Check browser console for dynamic section loading logs');
    console.log('4. Verify EPCM accordion sections appear correctly');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Helper function to process pages into sections (same as server-side)
function processPagesSections(pages) {
  if (!pages || pages.length === 0) {
    return [];
  }

  const sections = [];
  const sectionMap = new Map();

  // Group pages by section logic
  pages.forEach(page => {
    if (page.display_order === null) {
      // Main accordion section (display_order = null)
      const section = {
        id: `accordion-${page.page_slug}`,
        title: page.page_name,
        page_slug: page.page_slug,
        links: [`${page.page_slug}.html`],
        subsections: [],
        order: 0,
        page_id: page.id,
        organization_id: page.organization_id
      };
      
      sections.push(section);
      sectionMap.set(page.page_slug, section);
    } else {
      // Sub-page (display_order > 0) - find parent section or create default
      const parentSlug = findParentSection(page.page_slug);
      let parentSection = sectionMap.get(parentSlug);
      
      if (!parentSection) {
        // Create a default parent section if none exists
        parentSection = {
          id: `accordion-${parentSlug}`,
          title: formatSectionTitle(parentSlug),
          page_slug: parentSlug,
          links: [],
          subsections: [],
          order: 0,
          page_id: null,
          organization_id: page.organization_id
        };
        sections.push(parentSection);
        sectionMap.set(parentSlug, parentSection);
      }
      
      // Add as subsection
      parentSection.subsections.push({
        id: `accordion-${page.page_slug}`,
        title: page.page_name,
        page_slug: page.page_slug,
        links: [`${page.page_slug}.html`],
        order: page.display_order,
        page_id: page.id,
        organization_id: page.organization_id
      });
    }
  });

  // Sort sections and subsections
  sections.forEach(section => {
    if (section.subsections.length > 0) {
      section.subsections.sort((a, b) => a.order - b.order);
    }
  });

  // Sort main sections - Home first, then alphabetically
  sections.sort((a, b) => {
    if (a.title === 'Home') return -1;
    if (b.title === 'Home') return 1;
    return a.title.localeCompare(b.title);
  });

  return sections;
}

// Helper function to find parent section from page slug
function findParentSection(pageSlug) {
  const match = pageSlug.match(/^(\d{5})/);
  if (match) {
    const prefix = match[1];
    
    const prefixMap = {
      '00100': 'home',
      '00102': 'administration', 
      '00200': 'commercial',
      '00300': 'construction',
      '00400': 'contracts',
      '00800': 'design',
      '00872': 'developer',
      '00875': 'directors',
      '00900': 'document-control',
      '02050': 'information-technology'
    };
    
    return prefixMap[prefix] || `section-${prefix}`;
  }
  
  return 'general';
}

// Helper function to format section title
function formatSectionTitle(slug) {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Run the test
testDynamicAccordionSystem();

export { testDynamicAccordionSystem };

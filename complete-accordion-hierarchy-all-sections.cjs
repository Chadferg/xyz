#!/usr/bin/env node
/**
 * Complete test script to show ALL sections from the EPCM organization
 * Processes all pages to build the complete accordion hierarchy
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function buildCompleteHierarchy() {
  console.log('=== Complete EPCM Organization Accordion Hierarchy ===\n');

  try {
    const organizationId = '90cd635a-380f-4586-a3b7-a09103b6df94';
    
    // Get all pages for the organization
    const { data: pages } = await supabase
      .from('pages')
      .select('*')
      .eq('organization_id', organizationId)
      .order('page_prefix', { ascending: true });

    if (!pages || pages.length === 0) {
      console.log('❌ No pages found for organization');
      return;
    }

    console.log(`✅ Found ${pages.length} pages for organization ${organizationId}\n`);

    // Group pages by their prefix to create sections
    const sections = new Map();
    
    pages.forEach(page => {
      const prefix = page.page_prefix?.substring(0, 5) || '00000';
      const sectionKey = `accordion-button-${prefix}`;
      
      if (!sections.has(sectionKey)) {
        sections.set(sectionKey, {
          key: sectionKey,
          prefix: prefix,
          title: getSectionTitle(prefix),
          pages: [],
          subsections: []
        });
      }
      
      const section = sections.get(sectionKey);
      
      // Determine if this is a main page or subsection
      if (page.display_order === null || page.display_order === 0) {
        section.pages.push({
          name: page.page_name,
          slug: page.page_slug,
          order: page.display_order || 0
        });
      } else {
        section.subsections.push({
          name: page.page_name,
          slug: page.page_slug,
          order: page.display_order
        });
      }
    });

    // Sort and display complete hierarchy
    const sortedSections = Array.from(sections.values()).sort((a, b) => a.prefix.localeCompare(a.prefix));
    
    console.log('# Complete Accordion Hierarchy - All Sections\n');
    
    sortedSections.forEach(section => {
      console.log(`## ${section.title} (${section.prefix})`);
      console.log(`**Section Key**: ${section.key}`);
      
      // Main pages
      if (section.pages.length > 0) {
        console.log('**Main Pages**:');
        section.pages.sort((a, b) => a.order - b.order).forEach(page => {
          console.log(`  - ${page.name} (${page.slug}.html)`);
        });
      }
      
      // Subsections
      if (section.subsections.length > 0) {
        console.log('**Subsections**:');
        section.subsections.sort((a, b) => a.order - b.order).forEach(sub => {
          console.log(`  - ${sub.name} (${sub.slug}.html)`);
        });
      }
      
      // Apply universal hierarchy pattern
      if (section.title !== 'Home') {
        console.log('**Universal Links**:');
        console.log(`  - ${section.prefix}-${section.title.toLowerCase().replace(/\s+/g, '-')}.html`);
        console.log(`  - 00200-all-documents.html`);
        console.log(`  - 03010-email-management.html`);
      }
      
      console.log('');
    });

    console.log(`## Summary\n`);
    console.log(`- **Total Sections**: ${sortedSections.length}`);
    console.log(`- **Total Pages**: ${pages.length}`);
    console.log(`- **Sections with Universal Pattern**: ${sortedSections.filter(s => s.title !== 'Home').length}`);
    
    // List all unique prefixes
    console.log('\n## All Unique Section Prefixes:');
    sortedSections.forEach(section => {
      console.log(`- ${section.prefix} - ${section.title}`);
    });

  } catch (error) {
    console.error('❌ Error building complete hierarchy:', error);
  }
}

function getSectionTitle(prefix) {
  const titleMap = {
    '00100': 'Home',
    '00102': 'Administration',
    '00200': 'Commercial',
    '00300': 'Construction',
    '00400': 'Contracts',
    '00425': 'Contracts Pre-award',
    '00435': 'Contracts Post-award',
    '00800': 'Design',
    '00825': 'Chemical Engineering',
    '00835': 'Chemical Engineering',
    '00850': 'Civil Engineering',
    '00860': 'Civil Engineering',
    '00870': 'Civil Engineering',
    '00872': 'Developer',
    '00873': 'Developer',
    '00875': 'Directors',
    '00876': 'Directors',
    '00877': 'Directors',
    '00880': 'Directors',
    '00882': 'Director Construction',
    '00883': 'Director Construction',
    '00884': 'Director Construction',
    '00885': 'Director Construction',
    '00886': 'Director Construction',
    '00888': 'Director Construction',
    '00889': 'Director Construction',
    '00890': 'Director Construction',
    '00895': 'Director Construction',
    '00900': 'Document Control',
    '01000': 'Electrical Engineering',
    '01100': 'Environmental',
    '01200': 'Geotechnical',
    '01300': 'Health & Safety',
    '01400': 'Human Resources',
    '01500': 'Legal',
    '01600': 'Logistics',
    '01700': 'Mechanical Engineering',
    '01750': 'Mining Engineering',
    '01800': 'Procurement',
    '01850': 'Project Management',
    '01900': 'Quality Assurance',
    '02000': 'Risk Management',
    '02025': 'Security',
    '02035': 'Social',
    '02050': 'Information Technology',
    '02075': 'Training',
    '02100': 'Transportation',
    '02200': 'Utilities',
    '02250': 'Water Management',
    '02400': 'Welding',
    '02500': 'Surveying',
    '03000': 'Maintenance',
    '03010': 'Email Management'
  };
  
  return titleMap[prefix] || `Section ${prefix}`;
}

buildCompleteHierarchy()
  .then(() => console.log('\n=== Complete Hierarchy Built ==='))
  .catch(console.error);

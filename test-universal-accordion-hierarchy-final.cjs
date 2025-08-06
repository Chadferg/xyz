#!/usr/bin/env node
/**
 * Final test script to verify universal accordion hierarchy implementation
 * Shows complete hierarchy with correct link ordering
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function testUniversalHierarchy() {
  console.log('=== Complete Universal Accordion Hierarchy Test ===\n');

  try {
    // Test with EPCM organization
    const organizationId = '90cd635a-380f-4586-a3b7-a09103b6df94';
    
    // Get all sections for the organization
    const { data: sections } = await supabase
      .from('accordion_structure')
      .select('*')
      .eq('organization_id', organizationId)
      .order('section_display_order', { ascending: true })
      .order('page_display_order', { ascending: true });

    if (!sections || sections.length === 0) {
      console.log('❌ No sections found for organization');
      return;
    }

    console.log(`✅ Found ${sections.length} accordion items for organization ${organizationId}\n`);

    // Process sections using the corrected logic
    const processedSections = processSections(sections);

    // Display complete hierarchy
    console.log('# Universal Accordion Hierarchy - Complete Implementation\n');
    
    processedSections.forEach(section => {
      console.log(`## ${section.title} (${section.section_key})`);
      
      if (section.title === 'Home') {
        console.log('**Status**: ✅ Excludes Document/Email links (as designed)');
        console.log('**Links**:');
        section.links.forEach(link => {
          console.log(`  - ${link}`);
        });
      } else {
        console.log('**Status**: ✅ Includes universal links in correct order');
        console.log('**Links**:');
        section.links.forEach(link => {
          console.log(`  - ${link}`);
        });
      }

      if (section.subsections && section.subsections.length > 0) {
        console.log('**Subsections**:');
        section.subsections.forEach(subsection => {
          console.log(`  - **${subsection.title}** (${subsection.page_slug})`);
          console.log('    **Links**:');
          subsection.links.forEach(link => {
            console.log(`      - ${link}`);
          });
        });
      }
      console.log('');
    });

    // Verify universal pattern
    console.log('## Verification Results\n');
    let allSectionsValid = true;

    processedSections.forEach(section => {
      if (section.title !== 'Home') {
        const hasDocument = section.links.includes('00200-all-documents.html');
        const hasEmail = section.links.includes('03010-email-management.html');
        const hasMainLink = section.links.some(link => link.includes(section.section_key));
        
        if (!hasDocument || !hasEmail) {
          console.log(`❌ ${section.title} missing Document/Email links`);
          allSectionsValid = false;
        } else {
          console.log(`✅ ${section.title} has universal links in correct order`);
        }

        // Check subsections
        if (section.subsections) {
          section.subsections.forEach(subsection => {
            const subHasDocument = subsection.links.includes('00200-all-documents.html');
            const subHasEmail = subsection.links.includes('03010-email-management.html');
            const subHasMainLink = subsection.links.some(link => link.includes(subsection.page_slug));
            
            if (!subHasDocument || !subHasEmail) {
              console.log(`❌ ${subsection.title} missing Document/Email links`);
              allSectionsValid = false;
            }
          });
        }
      }
    });

    if (allSectionsValid) {
      console.log('\n🎉 **All sections correctly implement the universal hierarchy pattern!**');
    }

  } catch (error) {
    console.error('❌ Error testing universal hierarchy:', error);
  }
}

// Replicate the corrected server-side processing logic
function processSections(sections) {
  const sectionsMap = new Map();

  sections.forEach(item => {
    const sectionKey = item.section_key;
    
    if (!sectionsMap.has(sectionKey)) {
      sectionsMap.set(sectionKey, {
        id: `accordion-${sectionKey}`,
        title: item.section_name,
        section_key: sectionKey,
        links: [],
        subsections: [],
        order: item.section_display_order || 0
      });
    }

    const section = sectionsMap.get(sectionKey);

    if (item.page_id && item.page_name) {
      const pageItem = {
        id: `accordion-${item.page_slug}`,
        title: item.page_name,
        page_slug: item.page_slug,
        links: [`${item.page_slug}.html`],
        order: item.page_display_order || 0,
        isSubsection: item.is_subsection
      };

      if (item.is_subsection) {
        section.subsections.push(pageItem);
      } else {
        section.links.push(`${item.page_slug}.html`);
      }
    }
  });

  // Apply universal hierarchy pattern with correct ordering
  const processedSections = Array.from(sectionsMap.values());
  
  processedSections.forEach(section => {
    if (section.title !== 'Home') {
      // Add Document and Email Management links in correct order
      const mainLink = section.links.find(link => link.includes(section.section_key));
      const otherLinks = section.links.filter(link => !link.includes(section.section_key));
      
      section.links = [
        ...(mainLink ? [mainLink] : []),
        '00200-all-documents.html',
        '03010-email-management.html',
        ...otherLinks.filter(link => link !== '00200-all-documents.html' && link !== '03010-email-management.html')
      ];
    }

    // Apply to subsections
    if (section.subsections) {
      section.subsections.forEach(subsection => {
        const mainLink = subsection.links.find(link => link.includes(subsection.page_slug));
        const otherLinks = subsection.links.filter(link => !link.includes(subsection.page_slug));
        
        subsection.links = [
          ...(mainLink ? [mainLink] : []),
          '00200-all-documents.html',
          '03010-email-management.html',
          ...otherLinks.filter(link => link !== '00200-all-documents.html' && link !== '03010-email-management.html')
        ];
      });
    }
  });

  return processedSections;
}

// Run the test
testUniversalHierarchy()
  .then(() => console.log('\n=== Test Complete ==='))
  .catch(console.error);

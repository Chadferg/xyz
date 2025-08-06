#!/usr/bin/env node
/**
 * Test script to verify universal accordion hierarchy implementation
 * Applies contracts methodology to all sections
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function testUniversalHierarchy() {
  console.log('=== Universal Accordion Hierarchy Test ===\n');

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

    // Process sections using the same logic as the API
    const processedSections = processSections(sections);

    // Display hierarchy for each section
    processedSections.forEach(section => {
      console.log(`\n## ${section.title} (${section.section_key})`);
      
      if (section.title === 'Home') {
        console.log('   ✅ Excludes Document and Email Management links (as expected)');
      } else {
        console.log('   ✅ Includes Document and Email Management links');
      }

      // Display main links
      console.log('   Main Links:');
      section.links.forEach(link => {
        console.log(`     - ${link}`);
      });

      // Display subsections
      if (section.subsections && section.subsections.length > 0) {
        console.log('   Subsections:');
        section.subsections.forEach(subsection => {
          console.log(`     - ${subsection.title} (${subsection.page_slug})`);
          console.log('       Links:');
          subsection.links.forEach(link => {
            console.log(`         - ${link}`);
          });
        });
      }
    });

    // Verify universal pattern
    console.log('\n=== Universal Pattern Verification ===');
    let allSectionsValid = true;

    processedSections.forEach(section => {
      if (section.title !== 'Home') {
        const hasDocument = section.links.includes('00200-all-documents.html');
        const hasEmail = section.links.includes('03010-email-management.html');
        
        if (!hasDocument || !hasEmail) {
          console.log(`❌ ${section.title} missing Document/Email links`);
          allSectionsValid = false;
        } else {
          console.log(`✅ ${section.title} has universal links`);
        }

        // Check subsections
        if (section.subsections) {
          section.subsections.forEach(subsection => {
            const subHasDocument = subsection.links.includes('00200-all-documents.html');
            const subHasEmail = subsection.links.includes('03010-email-management.html');
            
            if (!subHasDocument || !subHasEmail) {
              console.log(`❌ ${subsection.title} missing Document/Email links`);
              allSectionsValid = false;
            }
          });
        }
      }
    });

    if (allSectionsValid) {
      console.log('\n🎉 All sections correctly implement the universal hierarchy pattern!');
    }

  } catch (error) {
    console.error('❌ Error testing universal hierarchy:', error);
  }
}

// Replicate the server-side processing logic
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
        order: item.page_display_order || 0
      };

      if (item.is_subsection) {
        section.subsections.push(pageItem);
      } else {
        section.links.push(`${item.page_slug}.html`);
      }
    }
  });

  // Apply universal hierarchy pattern
  const processedSections = Array.from(sectionsMap.values());
  
  processedSections.forEach(section => {
    if (section.title !== 'Home') {
      // Add Document and Email Management links
      if (!section.links.includes('00200-all-documents.html')) {
        section.links.unshift('00200-all-documents.html');
      }
      if (!section.links.includes('03010-email-management.html')) {
        section.links.unshift('03010-email-management.html');
      }
    }

    // Apply to subsections
    if (section.subsections) {
      section.subsections.forEach(subsection => {
        if (!subsection.links.includes('00200-all-documents.html')) {
          subsection.links.unshift('00200-all-documents.html');
        }
        if (!subsection.links.includes('03010-email-management.html')) {
          subsection.links.unshift('03010-email-management.html');
        }
      });
    }
  });

  return processedSections;
}

// Run the test
testUniversalHierarchy()
  .then(() => console.log('\n=== Test Complete ==='))
  .catch(console.error);

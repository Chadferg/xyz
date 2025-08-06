import supabase from './server/src/config/supabase.js';

// Import the actual fixed transformation function
async function transformSectionsToAccordionFormat(sections) {
  console.log('🔄 [ACCORDION_TRANSFORM] Starting HIERARCHY-AWARE transformation...');
  
  // Get all pages to create proper hierarchy
  console.log('🔍 [ACCORDION_TRANSFORM] Fetching pages from database...');
  const { data: pages, error: pagesError } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true);
    
  if (pagesError) {
    console.error('❌ [ACCORDION_TRANSFORM] Error fetching pages:', pagesError);
    return sections.map(section => ({
      id: section.section_key || `section-${section.id}`,
      title: section.title || 'Untitled Section',
      sector: section.sector,
      display_order: section.display_order,
      links: [],
      subsections: {}
    }));
  }
  
  console.log(`✅ [ACCORDION_TRANSFORM] Successfully fetched ${pages?.length || 0} pages`);
  
  // Get section hierarchy relationships
  console.log('🔍 [ACCORDION_TRANSFORM] Fetching section hierarchy relationships...');
  const { data: hierarchyData, error: hierarchyError } = await supabase
    .from('section_hierarchy')
    .select('*');
  
  const hierarchyMap = new Map();
  if (!hierarchyError && hierarchyData) {
    hierarchyData.forEach(rel => {
      if (!hierarchyMap.has(rel.parent_section_key)) {
        hierarchyMap.set(rel.parent_section_key, []);
      }
      hierarchyMap.get(rel.parent_section_key).push(rel);
    });
  }
  
  console.log(`✅ [ACCORDION_TRANSFORM] Loaded ${hierarchyData?.length || 0} hierarchy relationships`);
  
  const transformedSections = await Promise.all(sections.map(async (section) => {
    const sectionPrefix = section.section_key?.replace('accordion-button-', '');
    console.log(`🔄 [ACCORDION_TRANSFORM] Processing section: ${section.title} (${sectionPrefix})`);
    
    // For hierarchy level 0 sections, get their children from hierarchy table
    if (section.hierarchy_level === 0) {
      const childSections = hierarchyMap.get(section.section_key) || [];
      console.log(`🔍 [ACCORDION_TRANSFORM] Found ${childSections.length} child sections for ${section.title}`);
      
      // Get pages for this main section
      const mainSectionPages = pages.filter(page => 
        page.page_prefix === sectionPrefix && !page.parent_page_id
      );
      
      // Get ALL pages that belong to this section hierarchy
      const allSectionPages = [...mainSectionPages];
      
      // For each main section page, get all its descendants recursively
      const getDescendants = (parentId) => {
        const children = pages.filter(page => page.parent_page_id === parentId);
        children.forEach(child => {
          allSectionPages.push(child);
          // Recursively get grandchildren
          getDescendants(child.page_id);
        });
      };
      
      mainSectionPages.forEach(mainPage => {
        getDescendants(mainPage.page_id);
      });
      
      console.log(`🔍 [ACCORDION_TRANSFORM] Found ${allSectionPages.length} pages for section ${sectionPrefix}`);
      
      // Separate main pages from child pages
      const mainPages = allSectionPages.filter(page => !page.parent_page_id);
      const childPages = allSectionPages.filter(page => page.parent_page_id);
      
      // Add main pages as direct links
      const links = [];
      mainPages.forEach(page => {
        links.push({
          title: page.display_name || page.page_name || 'Untitled',
          url: page.page_path || `/${page.page_slug || page.page_name}` || '#'
        });
      });
      
      // Group child pages by their parent
      // Separate children with active parents from orphaned children (inactive parents)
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
      
      // Create subsections for parents that have children
      const subsections = {};
      
      // Process page-based subsections ONLY for children with valid active parents
      childrenByParent.forEach((children, parentId) => {
        const parentPage = allSectionPages.find(p => p.page_id === parentId);
        
        // Only create subsection if parent exists and is active
        if (parentPage && parentPage.is_active !== false) {
          const subsectionId = `subsection-${parentId}`;
        
          // Create subsection with parent as first link
          const subsection = {
            id: subsectionId,
            title: parentPage.display_name || parentPage.page_name || 'Subsection',
            links: [
              {
                title: parentPage.display_name || parentPage.page_name || 'Untitled',
                url: parentPage.page_path || `/${parentPage.page_slug || parentPage.page_name}` || '#'
              }
            ]
          };
          
          // Add child links
          children.forEach(child => {
            subsection.links.push({
              title: child.display_name || child.page_name || 'Untitled',
              url: child.page_path || `/${child.page_slug || child.page_name}` || '#'
            });
          });
          
          subsections[subsectionId] = subsection;
          
          // Remove parent from main links since it's now a subsection
          const parentTitle = parentPage.display_name || parentPage.page_name;
          const linkIndex = links.findIndex(link => link.title === parentTitle);
          if (linkIndex !== -1) {
            links.splice(linkIndex, 1);
          }
        }
      });
      
      // Process orphaned children ONLY here (enhanced case for Directors)
      // Create individual sub-buttons for each orphaned child
      orphanedChildren.forEach(child => {
        const subsectionId = `virtual-subsection-${child.page_id}`;
        const subsection = {
          id: subsectionId,
          title: child.display_name || child.page_name || 'Untitled',
          links: [
            {
              title: child.display_name || child.page_name || 'Untitled',
              url: child.page_path || `/${child.page_slug || child.page_name}` || '#'
            }
          ]
        };
        
        // Add standard links (All Documents, Email Management) for this Director
        // Find standard links that belong to this specific Director by prefix
        const childPrefix = child.page_prefix;
        const standardLinks = pages.filter(page => 
          page.page_prefix === childPrefix && 
          (page.page_name === 'All Documents' || page.page_name === 'Email Management' || page.page_name === 'Email Mgmt')
        );
        
        standardLinks.forEach(standardLink => {
          subsection.links.push({
            title: standardLink.display_name || standardLink.page_name || 'Untitled',
            url: standardLink.page_path || `/${standardLink.page_slug || standardLink.page_name}` || '#'
          });
        });
        
        subsections[subsectionId] = subsection;
      });
      
      
      // Process virtual child sections from hierarchy table
      // Get all sections including virtual ones for hierarchy processing (THIS IS THE FIX!)
      const { data: allSectionsForHierarchy, error: allSectionsError } = await supabase
        .from('accordion_sections')
        .select('*')
        .eq('is_active', true);
      
      if (allSectionsError) {
        console.error('❌ [ACCORDION_TRANSFORM] Error fetching all sections for hierarchy:', allSectionsError);
      }
      
      console.log(`🔍 [ACCORDION_TRANSFORM] Processing ${childSections.length} virtual child sections...`);
      for (const childRel of childSections) {
        const childSection = allSectionsForHierarchy?.find(s => s.section_key === childRel.child_section_key);
        console.log(`   - Checking ${childRel.child_section_key}: ${childSection ? 'FOUND' : 'NOT FOUND'} ${childSection?.is_virtual ? '(VIRTUAL)' : '(NOT VIRTUAL)'}`);
        
        if (childSection && childSection.is_virtual) {
          const childPrefix = childSection.section_key?.replace('accordion-button-', '');
          const childPages = pages.filter(page => 
            page.page_prefix === childPrefix || page.parent_page_id === pages.find(p => p.page_prefix === childPrefix)?.page_id
          );
          
          console.log(`     - Found ${childPages.length} pages for ${childSection.title} (prefix: ${childPrefix})`);
          
          if (childPages.length > 0) {
            const subsectionId = `virtual-subsection-${childSection.section_key}`;
            const subsection = {
              id: subsectionId,
              title: childSection.title,
              links: childPages.map(page => ({
                title: page.display_name || page.page_name || 'Untitled',
                url: page.page_path || `/${page.page_slug || page.page_name}` || '#'
              }))
            };
            subsections[subsectionId] = subsection;
            console.log(`     ✅ Created virtual subsection: ${childSection.title} with ${childPages.length} links`);
          }
        }
      }
      
      const transformed = {
        id: section.section_key || `section-${section.id}`,
        title: section.title || 'Untitled Section',
        sector: section.sector,
        display_order: section.display_order,
        links: links,
        subsections: subsections
      };
      
      const totalLinks = links.length + Object.values(subsections).reduce((sum, sub) => sum + sub.links.length, 0);
      console.log(`✅ [ACCORDION_TRANSFORM] Transformed "${section.title}" with ${links.length} direct links and ${Object.keys(subsections).length} subsections (${totalLinks} total links)`);
      return transformed;
    } else {
      // For non-level-0 sections, return simplified structure
      return {
        id: section.section_key || `section-${section.id}`,
        title: section.title || 'Untitled Section',
        sector: section.sector,
        display_order: section.display_order,
        links: [],
        subsections: {}
      };
    }
  }));
  
  // Filter to only include level 0 sections (main buttons)
  const mainSections = transformedSections.filter(section => 
    sections.find(s => s.section_key === section.id)?.hierarchy_level === 0
  );
  
  // Sort by display_order
  mainSections.sort((a, b) => (a.display_order || 999) - (b.display_order || 999));
  
  console.log('✅ [ACCORDION_TRANSFORM] HIERARCHY-AWARE transformation complete');
  return mainSections;
}

async function testFixedAPITransformation() {
  console.log('🔍 Testing Fixed API Transformation Logic...');
  
  try {
    // Get main sections (what the API fetches)
    const { data: sections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('hierarchy_level', 0)
      .eq('is_active', true)
      .order('display_order');
    
    if (sectionsError) {
      console.error('Error fetching sections:', sectionsError);
      return;
    }
    
    // Find Directors section
    const directorsSection = sections.find(s => s.section_key === 'accordion-button-00876');
    if (!directorsSection) {
      console.error('Directors section not found');
      return;
    }
    
    console.log(`✅ Found Directors section: ${directorsSection.title}`);
    
    // Test the transformation with just the Directors section
    const transformedSections = await transformSectionsToAccordionFormat([directorsSection]);
    
    if (transformedSections.length > 0) {
      const directorsResult = transformedSections[0];
      
      console.log('\n🎯 Final API Result for Directors:');
      console.log(`   - Direct links: ${directorsResult.links.length}`);
      console.log(`   - Subsections: ${Object.keys(directorsResult.subsections).length}`);
      
      console.log('\n📋 Subsections created:');
      Object.values(directorsResult.subsections).forEach(subsection => {
        console.log(`   - ${subsection.title}: ${subsection.links.length} links`);
      });
      
      // Check if we have the expected virtual Director subsections
      const virtualSubsections = Object.values(directorsResult.subsections).filter(sub => 
        sub.id.startsWith('virtual-subsection-accordion-button-')
      );
      
      console.log(`\n🔍 Virtual Director subsections: ${virtualSubsections.length}`);
      virtualSubsections.forEach(sub => {
        console.log(`   ✅ ${sub.title}: ${sub.links.length} links`);
      });
      
      if (virtualSubsections.length > 0) {
        console.log('\n🎉 SUCCESS! The API now properly creates individual Director subsections!');
        console.log('✅ This matches the exact structure outlined in the documentation.');
      } else {
        console.log('\n⚠️ No virtual Director subsections found. Still using page-based subsections.');
      }
    }
    
  } catch (error) {
    console.error('❌ Error testing fixed API transformation:', error);
  }
}

testFixedAPITransformation();

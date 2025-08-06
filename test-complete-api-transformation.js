import supabase from './server/src/config/supabase.js';

async function testCompleteAPITransformation() {
  console.log('🔍 Testing Complete API Transformation Logic...');
  
  try {
    // Simulate the exact API transformation logic from accordion-sections-routes.js
    
    // 1. Get main sections (hierarchy_level = 0)
    console.log('\n1. Getting main sections...');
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
    
    // 2. Get all pages
    console.log('\n2. Getting all pages...');
    const { data: pages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .eq('is_active', true);
    
    if (pagesError) {
      console.error('Error fetching pages:', pagesError);
      return;
    }
    
    console.log(`✅ Found ${pages.length} total pages`);
    
    // 3. Get section hierarchy relationships
    console.log('\n3. Getting section hierarchy relationships...');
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
    
    console.log(`✅ Loaded ${hierarchyData?.length || 0} hierarchy relationships`);
    
    // 4. Transform Directors section using exact API logic
    console.log('\n4. Transforming Directors section...');
    
    const sectionPrefix = directorsSection.section_key?.replace('accordion-button-', '');
    console.log(`Processing section prefix: ${sectionPrefix}`);
    
    // For hierarchy level 0 sections, get their children from hierarchy table
    if (directorsSection.hierarchy_level === 0) {
      const childSections = hierarchyMap.get(directorsSection.section_key) || [];
      console.log(`Found ${childSections.length} child sections for ${directorsSection.title}`);
      
      // Get pages for this main section
      const mainSectionPages = pages.filter(page => 
        page.page_prefix === sectionPrefix && !page.parent_page_id
      );
      
      console.log(`Main section pages: ${mainSectionPages.length}`);
      
      // Get ALL pages that belong to this section hierarchy
      const allSectionPages = [...mainSectionPages];
      
      // For each main section page, get all its descendants recursively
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
      
      console.log(`Total pages in section hierarchy: ${allSectionPages.length}`);
      
      // Separate main pages from child pages
      const mainPages = allSectionPages.filter(page => !page.parent_page_id);
      const childPages = allSectionPages.filter(page => page.parent_page_id);
      
      console.log(`Main pages: ${mainPages.length}, Child pages: ${childPages.length}`);
      
      // Add main pages as direct links
      const links = [];
      mainPages.forEach(page => {
        links.push({
          title: page.display_name || page.page_name || 'Untitled',
          url: page.page_path || `/${page.page_slug || page.page_name}` || '#'
        });
      });
      
      console.log(`Direct links: ${links.length}`);
      
      // Group child pages by their parent
      const childrenByParent = new Map();
      const orphanedChildren = [];
      
      childPages.forEach(child => {
        const parentId = child.parent_page_id;
        const parentPage = allSectionPages.find(p => p.page_id === parentId);
        
        if (parentPage && parentPage.is_active !== false) {
          if (!childrenByParent.has(parentId)) {
            childrenByParent.set(parentId, []);
          }
          childrenByParent.get(parentId).push(child);
        } else {
          orphanedChildren.push(child);
        }
      });
      
      console.log(`Children with parents: ${childrenByParent.size} groups`);
      console.log(`Orphaned children: ${orphanedChildren.length}`);
      
      // Create subsections for parents that have children
      const subsections = {};
      
      // Process page-based subsections
      childrenByParent.forEach((children, parentId) => {
        const parentPage = allSectionPages.find(p => p.page_id === parentId);
        
        if (parentPage && parentPage.is_active !== false) {
          const subsectionId = `subsection-${parentId}`;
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
          
          children.forEach(child => {
            subsection.links.push({
              title: child.display_name || child.page_name || 'Untitled',
              url: child.page_path || `/${child.page_slug || child.page_name}` || '#'
            });
          });
          
          subsections[subsectionId] = subsection;
          console.log(`   - Created subsection: ${subsection.title} with ${subsection.links.length} links`);
        }
      });
      
      // Process orphaned children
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
        
        subsections[subsectionId] = subsection;
        console.log(`   - Created orphaned subsection: ${subsection.title}`);
      });
      
      // *** THIS IS THE KEY PART - Process virtual child sections from hierarchy table ***
      console.log('\n5. Processing virtual child sections from hierarchy table...');
      for (const childRel of childSections) {
        const childSection = sections.find(s => s.section_key === childRel.child_section_key);
        console.log(`   - Checking child section: ${childRel.child_section_key}`);
        
        if (childSection && childSection.is_virtual) {
          console.log(`     ✅ Found virtual child section: ${childSection.title}`);
          const childPrefix = childSection.section_key?.replace('accordion-button-', '');
          const childPages = pages.filter(page => 
            page.page_prefix === childPrefix || page.parent_page_id === pages.find(p => p.page_prefix === childPrefix)?.page_id
          );
          
          console.log(`     - Found ${childPages.length} pages for prefix ${childPrefix}`);
          childPages.forEach(page => {
            console.log(`       * ${page.page_prefix}: ${page.page_name}`);
          });
          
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
            console.log(`     ✅ Created virtual subsection: ${subsection.title} with ${subsection.links.length} links`);
          } else {
            console.log(`     ⚠️ No pages found for virtual section ${childSection.title}`);
          }
        } else {
          console.log(`     ❌ Child section not found or not virtual: ${childRel.child_section_key}`);
        }
      }
      
      const totalLinks = links.length + Object.values(subsections).reduce((sum, sub) => sum + sub.links.length, 0);
      
      console.log(`\n🎯 Final API Result:`);
      console.log(`   - Direct links: ${links.length}`);
      console.log(`   - Subsections: ${Object.keys(subsections).length}`);
      console.log(`   - Total links: ${totalLinks}`);
      
      console.log(`\n📋 Subsections created:`);
      Object.values(subsections).forEach(sub => {
        console.log(`   - ${sub.title}: ${sub.links.length} links`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error testing API transformation:', error);
  }
}

testCompleteAPITransformation();

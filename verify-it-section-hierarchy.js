import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function verifyITSectionHierarchy() {
  console.log('🔍 VERIFYING IT SECTION HIERARCHY IMPLEMENTATION');
  console.log('================================================');

  try {
    // 1. Check accordion sections
    console.log('\n1. CHECKING ACCORDION SECTIONS:');
    console.log('------------------------------');
    
    const { data: itSections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .like('section_key', '%0205%')
      .order('display_order');
    
    if (sectionsError) {
      console.error('❌ Error fetching IT sections:', sectionsError);
      return;
    }
    
    console.log(`✅ Found ${itSections.length} IT-related sections:`);
    itSections.forEach((section, index) => {
      console.log(`   ${index + 1}. ${section.title} (${section.section_key})`);
      console.log(`      - Level: ${section.hierarchy_level}`);
      console.log(`      - Virtual: ${section.is_virtual}`);
      console.log(`      - Sector: ${section.sector}`);
      console.log(`      - Order: ${section.display_order}`);
    });
    
    // 2. Check main IT section
    console.log('\n2. CHECKING MAIN IT SECTION:');
    console.log('---------------------------');
    
    const mainITSection = itSections.find(s => s.section_key === 'accordion-button-02050');
    if (mainITSection) {
      console.log(`✅ Main IT section found: ${mainITSection.title}`);
      console.log(`   - Description: ${mainITSection.description}`);
      console.log(`   - Icon: ${mainITSection.icon_class}`);
    } else {
      console.log('❌ Main IT section not found!');
    }
    
    // 3. Check IT sub-sections
    console.log('\n3. CHECKING IT SUB-SECTIONS:');
    console.log('----------------------------');
    
    const subSections = itSections.filter(s => 
      s.section_key === 'accordion-button-02051' || 
      s.section_key === 'accordion-button-02052'
    );
    
    if (subSections.length >= 2) {
      console.log(`✅ Found ${subSections.length} IT sub-sections:`);
      subSections.forEach((section, index) => {
        console.log(`   ${index + 1}. ${section.title} (${section.section_key})`);
        console.log(`      - Level: ${section.hierarchy_level}`);
        console.log(`      - Description: ${section.description}`);
        console.log(`      - Icon: ${section.icon_class}`);
      });
    } else {
      console.log(`⚠️  Only found ${subSections.length} IT sub-sections (expected 2)`);
    }
    
    // 4. Check hierarchy relationships
    console.log('\n4. CHECKING HIERARCHY RELATIONSHIPS:');
    console.log('-----------------------------------');
    
    const { data: hierarchy, error: hierarchyError } = await supabase
      .from('section_hierarchy')
      .select(`
        *,
        parent:parent_section_key(*),
        child:child_section_key(*)
      `)
      .eq('parent_section_key', 'accordion-button-02050');
    
    if (hierarchyError) {
      console.error('❌ Error fetching hierarchy relationships:', hierarchyError);
    } else {
      console.log(`✅ Found ${hierarchy.length} hierarchy relationships for IT section:`);
      hierarchy.forEach((rel, index) => {
        console.log(`   ${index + 1}. ${rel.parent.title} → ${rel.child.title}`);
        console.log(`      - Order: ${rel.display_order}`);
        console.log(`      - Virtual: ${rel.is_virtual}`);
      });
    }
    
    // 5. Check pages structure
    console.log('\n5. CHECKING PAGES STRUCTURE:');
    console.log('----------------------------');
    
    const { data: itPages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .like('page_prefix', '0205%')
      .order('page_prefix', { ascending: true })
      .order('display_order', { ascending: true });
    
    if (pagesError) {
      console.error('❌ Error fetching IT pages:', pagesError);
    } else {
      console.log(`✅ Found ${itPages.length} IT-related pages:`);
      
      // Group pages by parent
      const pagesByParent = {};
      const topLevelPages = [];
      
      itPages.forEach(page => {
        if (page.parent_page_id) {
          if (!pagesByParent[page.parent_page_id]) {
            pagesByParent[page.parent_page_id] = [];
          }
          pagesByParent[page.parent_page_id].push(page);
        } else {
          topLevelPages.push(page);
        }
      });
      
      // Display hierarchy
      topLevelPages.forEach(page => {
        console.log(`   📁 ${page.page_name} (${page.page_prefix})`);
        console.log(`      - ID: ${page.page_id}`);
        console.log(`      - Level: ${page.hierarchy_level}`);
        console.log(`      - Active: ${page.is_active}`);
        
        // Show children
        const children = pagesByParent[page.page_id] || [];
        if (children.length > 0) {
          children.forEach(child => {
            console.log(`      └── ${child.page_name} (${child.page_prefix})`);
            console.log(`          - Level: ${child.hierarchy_level}`);
            console.log(`          - Order: ${child.display_order}`);
          });
        }
      });
    }
    
    // 6. Check organization mappings
    console.log('\n6. CHECKING ORGANIZATION MAPPINGS:');
    console.log('---------------------------------');
    
    const { data: orgMappings, error: orgError } = await supabase
      .from('section_organization_mapping')
      .select(`
        *,
        section:section_key(*),
        organization:organization_id(*)
      `)
      .in('section_key', ['accordion-button-02050', 'accordion-button-02051', 'accordion-button-02052']);
    
    if (orgError) {
      console.error('❌ Error fetching organization mappings:', orgError);
    } else {
      console.log(`✅ Found ${orgMappings.length} organization mappings for IT sections:`);
      const groupedBySection = {};
      orgMappings.forEach(mapping => {
        if (!groupedBySection[mapping.section_key]) {
          groupedBySection[mapping.section_key] = [];
        }
        groupedBySection[mapping.section_key].push(mapping);
      });
      
      Object.keys(groupedBySection).forEach(sectionKey => {
        const mappings = groupedBySection[sectionKey];
        const sectionTitle = mappings[0]?.section?.title || sectionKey;
        console.log(`   ${sectionTitle}:`);
        mappings.forEach(mapping => {
          console.log(`      - ${mapping.organization?.name || mapping.organization_id}: ${mapping.is_visible ? '_VISIBLE_' : 'HIDDEN'}`);
        });
      });
    }
    
    // 7. Summary
    console.log('\n7. IMPLEMENTATION SUMMARY:');
    console.log('-------------------------');
    
    const expectedSections = 3; // Main IT + 2 sub-sections
    const actualSections = itSections.length;
    const expectedHierarchy = 2; // 2 parent-child relationships
    const actualHierarchy = hierarchy?.length || 0;
    
    console.log(`📊 IT Sections: ${actualSections}/${expectedSections} ${actualSections >= expectedSections ? '✅' : '❌'}`);
    console.log(`📊 Hierarchy Relationships: ${actualHierarchy}/${expectedHierarchy} ${actualHierarchy >= expectedHierarchy ? '✅' : '❌'}`);
    console.log(`📊 Sub-sections: ${subSections.length}/2 ${subSections.length >= 2 ? '✅' : '❌'}`);
    
    if (actualSections >= expectedSections && actualHierarchy >= expectedHierarchy) {
      console.log('\n🎉 IT SECTION HIERARCHY IMPLEMENTATION SUCCESSFUL!');
      console.log('   The enhanced IT section structure is now active and ready for use.');
    } else {
      console.log('\n⚠️  IT SECTION HIERARCHY IMPLEMENTATION INCOMPLETE');
      console.log('   Some components may need additional configuration.');
    }
    
  } catch (error) {
    console.error('❌ Unexpected error during verification:', error);
  }
}

// Run the verification
verifyITSectionHierarchy().catch(console.error);

import supabase from './server/src/config/supabase.js';

async function applyAccordionHierarchyEnhancement() {
  console.log('🚀 Applying Accordion Hierarchy Enhancement...');
  
  try {
    // 1. Add hierarchy management columns to accordion_sections
    console.log('\n1. Adding hierarchy columns to accordion_sections...');
    
    // Note: Supabase doesn't support ALTER TABLE ADD COLUMN directly via JS client
    // We'll need to use raw SQL or the Supabase dashboard
    console.log('⚠️  Manual step required: Add columns to accordion_sections table');
    console.log('   Run this SQL in Supabase SQL editor:');
    console.log(`
ALTER TABLE accordion_sections 
ADD COLUMN IF NOT EXISTS hierarchy_level INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_virtual BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS icon_class TEXT;
    `);
    
    // 2. Add hierarchy management columns to pages
    console.log('\n2. Adding hierarchy columns to pages...');
    console.log('⚠️  Manual step required: Add columns to pages table');
    console.log('   Run this SQL in Supabase SQL editor:');
    console.log(`
ALTER TABLE pages
ADD COLUMN IF NOT EXISTS hierarchy_level INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_standard_link BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_virtual BOOLEAN DEFAULT false;
    `);
    
    // 3. Create section_hierarchy table
    console.log('\n3. Creating section_hierarchy table...');
    console.log('⚠️  Manual step required: Create section_hierarchy table');
    console.log('   Run this SQL in Supabase SQL editor:');
    console.log(`
CREATE TABLE IF NOT EXISTS section_hierarchy (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_section_key TEXT REFERENCES accordion_sections(section_key),
  child_section_key TEXT REFERENCES accordion_sections(section_key),
  display_order INTEGER,
  is_virtual BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_section_hierarchy_parent ON section_hierarchy(parent_section_key);
CREATE INDEX IF NOT EXISTS idx_section_hierarchy_child ON section_hierarchy(child_section_key);
CREATE INDEX IF NOT EXISTS idx_accordion_sections_hierarchy_level ON accordion_sections(hierarchy_level);
CREATE INDEX IF NOT EXISTS idx_pages_hierarchy_level ON pages(hierarchy_level);
CREATE INDEX IF NOT EXISTS idx_pages_parent_page_id ON pages(parent_page_id);
    `);
    
    // 4. Update existing Directors sections to proper hierarchy structure
    console.log('\n4. Updating Directors sections hierarchy...');
    
    // Set the main Directors section (00876) as level 0
    const { error: updateMainError } = await supabase
      .from('accordion_sections')
      .update({ hierarchy_level: 0 })
      .eq('section_key', 'accordion-button-00876');
    
    if (updateMainError) {
      console.error('Error updating main Directors section:', updateMainError);
    } else {
      console.log('✅ Main Directors section updated (level 0)');
    }
    
    // Mark individual Director sections as virtual children (level 1)
    const directorSectionKeys = [
      'accordion-button-00875',
      'accordion-button-00880',
      'accordion-button-00882',
      'accordion-button-00883',
      'accordion-button-00884',
      'accordion-button-00885',
      'accordion-button-00886',
      'accordion-button-00888',
      'accordion-button-00889',
      'accordion-button-00890',
      'accordion-button-00895',
      'accordion-button-00884-1'
    ];
    
    const { error: updateVirtualError } = await supabase
      .from('accordion_sections')
      .update({ hierarchy_level: 1, is_virtual: true })
      .in('section_key', directorSectionKeys);
    
    if (updateVirtualError) {
      console.error('Error updating virtual Director sections:', updateVirtualError);
    } else {
      console.log('✅ Virtual Director sections updated (level 1, is_virtual=true)');
    }
    
    // 5. Create hierarchy relationships for Directors sections
    console.log('\n5. Creating section hierarchy relationships...');
    
    // Clear existing relationships for Directors
    const { error: deleteError } = await supabase
      .from('section_hierarchy')
      .delete()
      .or(`parent_section_key.eq.accordion-button-00876,child_section_key.in.(${directorSectionKeys.join(',')})`);
    
    if (deleteError) {
      console.error('Error clearing existing relationships:', deleteError);
    } else {
      console.log('✅ Cleared existing Director relationships');
    }
    
    // Insert proper hierarchy relationships
    const hierarchyData = directorSectionKeys.map((sectionKey, index) => ({
      parent_section_key: 'accordion-button-00876',
      child_section_key: sectionKey,
      display_order: index + 1,
      is_virtual: true
    }));
    
    const { error: insertError } = await supabase
      .from('section_hierarchy')
      .insert(hierarchyData);
    
    if (insertError) {
      console.error('Error inserting hierarchy relationships:', insertError);
    } else {
      console.log('✅ Inserted Director hierarchy relationships');
    }
    
    // 6. Update pages hierarchy levels
    console.log('\n6. Updating pages hierarchy...');
    
    // Set main Directors page to level 0
    const { error: updateMainPageError } = await supabase
      .from('pages')
      .update({ hierarchy_level: 0 })
      .eq('page_prefix', '00876')
      .is('parent_page_id', null);
    
    if (updateMainPageError) {
      console.error('Error updating main Directors page:', updateMainPageError);
    } else {
      console.log('✅ Main Directors page updated (level 0)');
    }
    
    // Set Director child pages to level 1
    const directorPagePrefixes = ['00880', '00882', '00883', '00884', '00885', '00886', '00888', '00889', '00890', '00895'];
    
    const { error: updateChildPagesError } = await supabase
      .from('pages')
      .update({ hierarchy_level: 1, is_virtual: true })
      .in('page_prefix', directorPagePrefixes)
      .eq('parent_page_id', '3b4cbf24-7909-4fcf-bac0-239c76427174');
    
    if (updateChildPagesError) {
      console.error('Error updating Director child pages:', updateChildPagesError);
    } else {
      console.log('✅ Director child pages updated (level 1, is_virtual=true)');
    }
    
    // 7. Mark standard links
    console.log('\n7. Marking standard links...');
    
    const { error: updateStandardLinksError } = await supabase
      .from('pages')
      .update({ is_standard_link: true })
      .in('page_prefix', ['00200', '03010']);
    
    if (updateStandardLinksError) {
      console.error('Error marking standard links:', updateStandardLinksError);
    } else {
      console.log('✅ Standard links marked (All Documents, Email Management)');
    }
    
    // 8. Verify the changes
    console.log('\n8. Verifying changes...');
    
    const { data: updatedSections, error: verifySectionsError } = await supabase
      .from('accordion_sections')
      .select('section_key, title, hierarchy_level, is_virtual, display_order')
      .like('section_key', '%008%')
      .order('display_order');
    
    if (verifySectionsError) {
      console.error('Error verifying sections:', verifySectionsError);
    } else {
      console.log('\n📋 Updated Directors sections:');
      updatedSections.forEach(section => {
        console.log(`  - ${section.section_key}: ${section.title} (level: ${section.hierarchy_level}, virtual: ${section.is_virtual})`);
      });
    }
    
    const { data: updatedPages, error: verifyPagesError } = await supabase
      .from('pages')
      .select('page_prefix, page_name, hierarchy_level, is_virtual, parent_page_id, display_order')
      .like('page_prefix', '%008%')
      .order('display_order');
    
    if (verifyPagesError) {
      console.error('Error verifying pages:', verifyPagesError);
    } else {
      console.log('\n📋 Updated Directors pages:');
      updatedPages.forEach(page => {
        console.log(`  - ${page.page_prefix}: ${page.page_name} (level: ${page.hierarchy_level}, virtual: ${page.is_virtual}, parent: ${page.parent_page_id})`);
      });
    }
    
    console.log('\n✅ Accordion Hierarchy Enhancement applied successfully!');
    console.log('\n📝 Next steps:');
    console.log('1. Run the SQL commands shown above in your Supabase SQL editor');
    console.log('2. Update the accordion routes file to use the new hierarchy-aware version');
    console.log('3. Restart the server to apply changes');
    
  } catch (error) {
    console.error('❌ Error applying Accordion Hierarchy Enhancement:', error);
  }
}

applyAccordionHierarchyEnhancement();

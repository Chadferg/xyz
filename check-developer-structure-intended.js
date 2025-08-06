import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function checkDeveloperStructureIntended() {
  console.log('🔍 CHECKING DEVELOPER STRUCTURE VS INTENDED DESIGN');
  console.log('==================================================');

  try {
    // Check current Developer pages structure
    console.log('\n1. CURRENT DEVELOPER PAGES STRUCTURE:');
    console.log('------------------------------------');
    
    const { data: developerPages, error: devError } = await supabase
      .from('pages')
      .select('*')
      .like('page_prefix', '00872%')
      .eq('is_active', true)
      .order('page_id');
    
    if (devError) {
      console.error('❌ Error fetching developer pages:', devError);
      return;
    }
    
    console.log(`✅ Found ${developerPages.length} active developer pages:`);
    developerPages.forEach((page, index) => {
      console.log(`   ${index + 1}. ${page.page_name} | Parent: ${page.parent_page_id || 'None (Main)'} | Prefix: ${page.page_prefix}`);
    });
    
    // Check if Developer should have sub-buttons based on documentation patterns
    console.log('\n2. ANALYZING INTENDED STRUCTURE:');
    console.log('-------------------------------');
    
    console.log('📋 Documentation Analysis:');
    console.log('- Contracts section: HAS sub-buttons (Pre-award, Post-award)');
    console.log('- Directors section: HAS sub-buttons (individual Director roles)');
    console.log('- Construction section: NO sub-buttons (Main Button Hierarchy)');
    console.log('- Developer section: NOT specifically mentioned in hierarchy examples');
    
    // Check if there are any child pages that should be sub-buttons
    const mainDeveloperPage = developerPages.find(page => !page.parent_page_id);
    const childDeveloperPages = developerPages.filter(page => 
      page.parent_page_id && 
      !page.page_name.includes('All Documents') && 
      !page.page_name.includes('Email Management')
    );
    
    console.log('\n3. CURRENT STRUCTURE ANALYSIS:');
    console.log('-----------------------------');
    
    if (mainDeveloperPage) {
      console.log(`✅ Main Developer page: ${mainDeveloperPage.page_name} (${mainDeveloperPage.page_id})`);
    }
    
    console.log(`📊 Child pages (potential sub-buttons): ${childDeveloperPages.length}`);
    childDeveloperPages.forEach((child, index) => {
      console.log(`   ${index + 1}. ${child.page_name} (Parent: ${child.parent_page_id})`);
    });
    
    // Check standard links
    const standardLinks = developerPages.filter(page => 
      page.page_name.includes('All Documents') || page.page_name.includes('Email Management')
    );
    
    console.log(`📊 Standard links: ${standardLinks.length}`);
    standardLinks.forEach((link, index) => {
      console.log(`   ${index + 1}. ${link.page_name} (Parent: ${link.parent_page_id || 'Main'})`);
    });
    
    // Determine intended structure
    console.log('\n4. INTENDED STRUCTURE DETERMINATION:');
    console.log('-----------------------------------');
    
    if (childDeveloperPages.length === 0) {
      console.log('✅ CONCLUSION: Developer should follow "Main Button Hierarchy Structure"');
      console.log('   Structure should be:');
      console.log('   00872 - Developer (main button)');
      console.log('     ├── 00872 - Developer (direct link)');
      console.log('     ├── 00200 - All Documents (link)');
      console.log('     └── 03010 - Email Management (link)');
      console.log('');
      console.log('   This means NO sub-buttons, just direct links under the main button.');
    } else {
      console.log('⚠️  CONCLUSION: Developer has child pages that could be sub-buttons');
      console.log('   Need to determine if these should be sub-buttons or consolidated.');
    }
    
    // Check accordion_sections configuration
    console.log('\n5. ACCORDION_SECTIONS CONFIGURATION:');
    console.log('-----------------------------------');
    
    const { data: developerSections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .like('section_key', '%00872%')
      .eq('is_active', true);
    
    if (sectionsError) {
      console.error('❌ Error fetching developer sections:', sectionsError);
    } else {
      console.log(`✅ Found ${developerSections.length} active Developer sections:`);
      developerSections.forEach((section, index) => {
        console.log(`   ${index + 1}. ${section.title} (${section.section_key}) | Level: ${section.hierarchy_level} | Virtual: ${section.is_virtual}`);
      });
      
      if (developerSections.length === 1) {
        const section = developerSections[0];
        if (section.hierarchy_level === 0 && !section.is_virtual) {
          console.log('✅ Developer section correctly configured as main button (no sub-buttons expected)');
        }
      }
    }

  } catch (error) {
    console.error('❌ Unexpected error during analysis:', error);
  }
}

// Run the analysis
checkDeveloperStructureIntended().catch(console.error);

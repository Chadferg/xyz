import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function checkDeveloperLinksDetailed() {
  console.log('🔍 DETAILED DEVELOPER LINKS CHECK');
  console.log('=================================');

  try {
    // Get the main Developer page
    const { data: mainDeveloperPage, error: mainError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00872')
      .eq('is_active', true)
      .is('parent_page_id', null);
    
    if (mainError) {
      console.error('❌ Error fetching main developer page:', mainError);
      return;
    }
    
    if (!mainDeveloperPage || mainDeveloperPage.length === 0) {
      console.error('❌ Main Developer page not found');
      return;
    }
    
    const mainPage = mainDeveloperPage[0];
    console.log(`✅ Main Developer page: ${mainPage.page_name} (${mainPage.page_id})`);
    
    // Check for ALL pages that have this Developer page as parent
    const { data: childPages, error: childError } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', mainPage.page_id)
      .eq('is_active', true);
    
    if (childError) {
      console.error('❌ Error fetching child pages:', childError);
      return;
    }
    
    console.log(`\n📊 Found ${childPages?.length || 0} child pages under Developer:`);
    
    if (childPages && childPages.length > 0) {
      childPages.forEach((child, index) => {
        console.log(`   ${index + 1}. ${child.page_name} (${child.page_prefix}) - Path: ${child.page_path}`);
      });
      
      // Check specifically for standard links
      const allDocsLink = childPages.find(page => page.page_name === 'All Documents');
      const emailLink = childPages.find(page => page.page_name === 'Email Management');
      
      console.log('\n🔍 Standard Links Analysis:');
      if (allDocsLink) {
        console.log(`   ✅ All Documents: Found (${allDocsLink.page_id})`);
      } else {
        console.log(`   ❌ All Documents: Missing`);
      }
      
      if (emailLink) {
        console.log(`   ✅ Email Management: Found (${emailLink.page_id})`);
      } else {
        console.log(`   ❌ Email Management: Missing`);
      }
      
    } else {
      console.log('   ❌ No child pages found - standard links are missing!');
    }
    
    // Show what the structure should look like
    console.log('\n📋 INTENDED DEVELOPER STRUCTURE:');
    console.log('--------------------------------');
    console.log('00872 - Developer (main button)');
    console.log('  ├── Developer (direct link to main page)');
    console.log('  ├── All Documents (link)');
    console.log('  └── Email Management (link)');
    
    // Check if we can find these links anywhere else
    console.log('\n🔍 SEARCHING FOR DEVELOPER-RELATED STANDARD LINKS:');
    console.log('--------------------------------------------------');
    
    const { data: allDocsSearch, error: allDocsError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_name', 'All Documents')
      .eq('is_active', true);
    
    if (!allDocsError && allDocsSearch) {
      const developerAllDocs = allDocsSearch.filter(page => 
        page.parent_page_id === mainPage.page_id
      );
      console.log(`   All Documents linked to Developer: ${developerAllDocs.length}`);
    }
    
    const { data: emailSearch, error: emailError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_name', 'Email Management')
      .eq('is_active', true);
    
    if (!emailError && emailSearch) {
      const developerEmail = emailSearch.filter(page => 
        page.parent_page_id === mainPage.page_id
      );
      console.log(`   Email Management linked to Developer: ${developerEmail.length}`);
    }

  } catch (error) {
    console.error('❌ Unexpected error during detailed check:', error);
  }
}

// Run the detailed check
checkDeveloperLinksDetailed().catch(console.error);

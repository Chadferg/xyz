import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function addDeveloperStandardLinks() {
  console.log('🔗 ADDING MISSING DEVELOPER STANDARD LINKS');
  console.log('==========================================');

  try {
    // Get the main Developer page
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
    
    console.log(`✅ Found ${developerPages.length} active developer pages`);
    
    // Find main Developer page
    const mainDeveloperPage = developerPages.find(page => !page.parent_page_id);
    
    if (!mainDeveloperPage) {
      console.error('❌ Main Developer page not found');
      return;
    }
    
    console.log(`✅ Main Developer page found: ${mainDeveloperPage.page_id}`);
    
    // Check if All Documents already exists for Developer
    const { data: existingAllDocs } = await supabase
      .from('pages')
      .select('page_id')
      .eq('page_prefix', '00200')
      .eq('parent_page_id', mainDeveloperPage.page_id)
      .eq('page_name', 'All Documents')
      .eq('is_active', true);
    
    if (!existingAllDocs || existingAllDocs.length === 0) {
      // Create All Documents link for Developer
      const { error: allDocsError } = await supabase
        .from('pages')
        .insert({
          page_name: 'All Documents',
          page_prefix: '00200',
          page_path: '/00200-all-documents',
          parent_page_id: mainDeveloperPage.page_id,
          is_active: true,
          sort_order: 200,
          page_slug: '00200-all-documents'
        });
      
      if (allDocsError) {
        console.error(`❌ Error creating All Documents for Developer:`, allDocsError);
      } else {
        console.log(`✅ Created All Documents link for Developer`);
      }
    } else {
      console.log(`✅ All Documents already exists for Developer`);
    }
    
    // Check if Email Management already exists for Developer
    const { data: existingEmail } = await supabase
      .from('pages')
      .select('page_id')
      .eq('page_prefix', '03010')
      .eq('parent_page_id', mainDeveloperPage.page_id)
      .eq('page_name', 'Email Management')
      .eq('is_active', true);
    
    if (!existingEmail || existingEmail.length === 0) {
      // Create Email Management link for Developer
      const { error: emailError } = await supabase
        .from('pages')
        .insert({
          page_name: 'Email Management',
          page_prefix: '03010',
          page_path: '/03010-email-management',
          parent_page_id: mainDeveloperPage.page_id,
          is_active: true,
          sort_order: 3010,
          page_slug: '03010-email-management'
        });
      
      if (emailError) {
        console.error(`❌ Error creating Email Management for Developer:`, emailError);
      } else {
        console.log(`✅ Created Email Management link for Developer`);
      }
    } else {
      console.log(`✅ Email Management already exists for Developer`);
    }
    
    // Verify the final structure
    console.log('\n🔍 VERIFYING FINAL DEVELOPER STRUCTURE:');
    console.log('--------------------------------------');
    
    const { data: finalDeveloperPages, error: finalError } = await supabase
      .from('pages')
      .select('*')
      .like('page_prefix', '00872%')
      .eq('is_active', true)
      .order('sort_order');
    
    if (finalError) {
      console.error('❌ Error fetching final developer structure:', finalError);
    } else {
      console.log(`✅ Final Developer structure (${finalDeveloperPages.length} pages):`);
      
      const mainPage = finalDeveloperPages.find(page => !page.parent_page_id);
      const childPages = finalDeveloperPages.filter(page => page.parent_page_id === mainPage?.page_id);
      
      if (mainPage) {
        console.log(`   📋 ${mainPage.page_name} (main button)`);
        console.log(`     ├── ${mainPage.page_name} (direct link)`);
        
        const allDocsLink = childPages.find(page => page.page_name === 'All Documents');
        const emailLink = childPages.find(page => page.page_name === 'Email Management');
        
        if (allDocsLink) {
          console.log(`     ├── All Documents (link)`);
        } else {
          console.log(`     ├── ❌ All Documents (MISSING)`);
        }
        
        if (emailLink) {
          console.log(`     └── Email Management (link)`);
        } else {
          console.log(`     └── ❌ Email Management (MISSING)`);
        }
      }
    }
    
    console.log('\n✅ DEVELOPER STANDARD LINKS ADDITION COMPLETED');
    console.log('==============================================');
    console.log('Developer section should now follow the Main Button Hierarchy:');
    console.log('- Main Developer button with direct links (no sub-buttons)');
    console.log('- Developer page link');
    console.log('- All Documents link');
    console.log('- Email Management link');

  } catch (error) {
    console.error('❌ Unexpected error during Developer standard links addition:', error);
  }
}

// Run the standard links addition
addDeveloperStandardLinks().catch(console.error);

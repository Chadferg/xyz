import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function addMissingDirectorsStandardLinks() {
  console.log('🔗 ADDING MISSING DIRECTORS STANDARD LINKS');
  console.log('==========================================');

  try {
    // Get all Directors pages
    const { data: directorsPages, error: dirError } = await supabase
      .from('pages')
      .select('*')
      .or('page_prefix.like.00876%,page_prefix.like.00880%,page_prefix.like.00882%,page_prefix.like.00883%,page_prefix.like.00884%,page_prefix.like.00885%,page_prefix.like.00886%,page_prefix.like.00888%,page_prefix.like.00889%,page_prefix.like.00890%,page_prefix.like.00895%')
      .eq('is_active', true)
      .order('page_prefix');
    
    if (dirError) {
      console.error('❌ Error fetching directors pages:', dirError);
      return;
    }
    
    console.log(`✅ Found ${directorsPages.length} active directors pages`);
    
    // Find main Directors page
    const mainDirectorsPage = directorsPages.find(page => 
      page.page_name === 'Directors' && !page.parent_page_id
    );
    
    if (!mainDirectorsPage) {
      console.error('❌ Main Directors page not found');
      return;
    }
    
    console.log(`✅ Main Directors page found: ${mainDirectorsPage.page_id}`);
    
    // Find individual Director pages
    const individualDirectors = directorsPages.filter(page => 
      page.page_name !== 'Directors' && 
      page.parent_page_id === mainDirectorsPage.page_id &&
      !page.page_name.includes('All Documents') &&
      !page.page_name.includes('Email Management')
    );
    
    console.log(`✅ Found ${individualDirectors.length} individual Director roles`);
    
    // Add standard links for each Director
    for (const director of individualDirectors) {
      console.log(`\n🔍 Processing ${director.page_name}:`);
      
      // Check if All Documents already exists
      const { data: existingAllDocs } = await supabase
        .from('pages')
        .select('page_id')
        .eq('page_prefix', '00200')
        .eq('parent_page_id', director.page_id)
        .eq('page_name', 'All Documents')
        .eq('is_active', true);
      
      if (!existingAllDocs || existingAllDocs.length === 0) {
        // Create All Documents link
        const { error: allDocsError } = await supabase
          .from('pages')
          .insert({
            page_name: 'All Documents',
            page_prefix: '00200',
            page_path: '/00200-all-documents',
            parent_page_id: director.page_id,
            is_active: true,
            display_name: 'All Documents',
            sort_order: 200,
            page_slug: '00200-all-documents'
          });
        
        if (allDocsError) {
          console.error(`❌ Error creating All Documents for ${director.page_name}:`, allDocsError);
        } else {
          console.log(`✅ Created All Documents link for ${director.page_name}`);
        }
      } else {
        console.log(`✅ All Documents already exists for ${director.page_name}`);
      }
      
      // Check if Email Management already exists
      const { data: existingEmail } = await supabase
        .from('pages')
        .select('page_id')
        .eq('page_prefix', '03010')
        .eq('parent_page_id', director.page_id)
        .eq('page_name', 'Email Management')
        .eq('is_active', true);
      
      if (!existingEmail || existingEmail.length === 0) {
        // Create Email Management link
        const { error: emailError } = await supabase
          .from('pages')
          .insert({
            page_name: 'Email Management',
            page_prefix: '03010',
            page_path: '/03010-email-management',
            parent_page_id: director.page_id,
            is_active: true,
            display_name: 'Email Management',
            sort_order: 3010,
            page_slug: '03010-email-management'
          });
        
        if (emailError) {
          console.error(`❌ Error creating Email Management for ${director.page_name}:`, emailError);
        } else {
          console.log(`✅ Created Email Management link for ${director.page_name}`);
        }
      } else {
        console.log(`✅ Email Management already exists for ${director.page_name}`);
      }
    }
    
    // Also add standard links for main Directors page if missing
    console.log(`\n🔍 Processing main Directors page:`);
    
    // Check if All Documents already exists for main Directors
    const { data: mainAllDocs } = await supabase
      .from('pages')
      .select('page_id')
      .eq('page_prefix', '00200')
      .eq('parent_page_id', mainDirectorsPage.page_id)
      .eq('page_name', 'All Documents')
      .eq('is_active', true);
    
    if (!mainAllDocs || mainAllDocs.length === 0) {
      // Create All Documents link for main Directors
      const { error: mainAllDocsError } = await supabase
        .from('pages')
        .insert({
          page_name: 'All Documents',
          page_prefix: '00200',
          page_path: '/00200-all-documents',
          parent_page_id: mainDirectorsPage.page_id,
          is_active: true,
          display_name: 'All Documents',
          sort_order: 200,
          page_slug: '00200-all-documents'
        });
      
      if (mainAllDocsError) {
        console.error(`❌ Error creating All Documents for main Directors:`, mainAllDocsError);
      } else {
        console.log(`✅ Created All Documents link for main Directors`);
      }
    } else {
      console.log(`✅ All Documents already exists for main Directors`);
    }
    
    // Check if Email Management already exists for main Directors
    const { data: mainEmail } = await supabase
      .from('pages')
      .select('page_id')
      .eq('page_prefix', '03010')
      .eq('parent_page_id', mainDirectorsPage.page_id)
      .eq('page_name', 'Email Management')
      .eq('is_active', true);
    
    if (!mainEmail || mainEmail.length === 0) {
      // Create Email Management link for main Directors
      const { error: mainEmailError } = await supabase
        .from('pages')
        .insert({
          page_name: 'Email Management',
          page_prefix: '03010',
          page_path: '/03010-email-management',
          parent_page_id: mainDirectorsPage.page_id,
          is_active: true,
          display_name: 'Email Management',
          sort_order: 3010,
          page_slug: '03010-email-management'
        });
      
      if (mainEmailError) {
        console.error(`❌ Error creating Email Management for main Directors:`, mainEmailError);
      } else {
        console.log(`✅ Created Email Management link for main Directors`);
      }
    } else {
      console.log(`✅ Email Management already exists for main Directors`);
    }
    
    console.log('\n✅ DIRECTORS STANDARD LINKS ADDITION COMPLETED');
    console.log('==============================================');
    console.log('All Directors subsections should now have:');
    console.log('- Their own specific page link');
    console.log('- All Documents link');
    console.log('- Email Management link');

  } catch (error) {
    console.error('❌ Unexpected error during standard links addition:', error);
  }
}

// Run the standard links addition
addMissingDirectorsStandardLinks().catch(console.error);

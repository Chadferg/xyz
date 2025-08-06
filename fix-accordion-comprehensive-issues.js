import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function fixAccordionIssues() {
  console.log('🔧 FIXING ACCORDION COMPREHENSIVE ISSUES');
  console.log('==========================================');

  try {
    // 1. Fix Developer section - remove duplicates and create proper structure
    console.log('\n1. FIXING DEVELOPER SECTION DUPLICATES:');
    console.log('---------------------------------------');
    
    // Get all Developer pages
    const { data: developerPages, error: devError } = await supabase
      .from('pages')
      .select('*')
      .like('page_prefix', '00872%')
      .order('page_id');
    
    if (devError) {
      console.error('❌ Error fetching developer pages:', devError);
      return;
    }
    
    console.log(`Found ${developerPages.length} developer pages`);
    
    // Keep only the main active Developer page and deactivate duplicates
    const mainDeveloperPage = developerPages.find(page => 
      page.page_name === 'Developer' && 
      page.parent_page_id === null && 
      page.is_active === true
    );
    
    if (mainDeveloperPage) {
      console.log(`✅ Main Developer page found: ${mainDeveloperPage.page_id}`);
      
      // Deactivate all other Developer pages except the main one
      const duplicatesToDeactivate = developerPages.filter(page => 
        page.page_id !== mainDeveloperPage.page_id
      );
      
      for (const duplicate of duplicatesToDeactivate) {
        const { error: updateError } = await supabase
          .from('pages')
          .update({ is_active: false })
          .eq('page_id', duplicate.page_id);
        
        if (updateError) {
          console.error(`❌ Error deactivating duplicate ${duplicate.page_id}:`, updateError);
        } else {
          console.log(`✅ Deactivated duplicate Developer page: ${duplicate.page_id}`);
        }
      }
    }

    // 2. Fix Directors section - ensure proper hierarchy
    console.log('\n2. FIXING DIRECTORS SECTION HIERARCHY:');
    console.log('-------------------------------------');
    
    // Get all Directors pages
    const { data: directorsPages, error: dirError } = await supabase
      .from('pages')
      .select('*')
      .or('page_prefix.like.00876%,page_prefix.like.00880%,page_prefix.like.00882%,page_prefix.like.00883%,page_prefix.like.00884%,page_prefix.like.00885%,page_prefix.like.00886%,page_prefix.like.00888%,page_prefix.like.00889%,page_prefix.like.00890%,page_prefix.like.00895%')
      .order('page_id');
    
    if (dirError) {
      console.error('❌ Error fetching directors pages:', dirError);
      return;
    }
    
    console.log(`Found ${directorsPages.length} directors pages`);
    
    // Find the main Directors page
    const mainDirectorsPage = directorsPages.find(page => 
      page.page_name === 'Directors' && 
      page.parent_page_id === null && 
      page.is_active === true
    );
    
    if (mainDirectorsPage) {
      console.log(`✅ Main Directors page found: ${mainDirectorsPage.page_id}`);
      
      // Ensure all individual Director pages have the main Directors page as parent
      const individualDirectorPages = directorsPages.filter(page => 
        page.page_name !== 'Directors' && 
        page.parent_page_id === mainDirectorsPage.page_id &&
        page.is_active === true
      );
      
      console.log(`Found ${individualDirectorPages.length} individual Director pages under main Directors`);
      
      // Check for any Director pages that don't have the correct parent
      const orphanedDirectorPages = directorsPages.filter(page => 
        page.page_name !== 'Directors' && 
        page.parent_page_id !== mainDirectorsPage.page_id &&
        page.is_active === true &&
        !page.page_name.includes('All Documents') &&
        !page.page_name.includes('Email Management')
      );
      
      for (const orphan of orphanedDirectorPages) {
        const { error: updateError } = await supabase
          .from('pages')
          .update({ parent_page_id: mainDirectorsPage.page_id })
          .eq('page_id', orphan.page_id);
        
        if (updateError) {
          console.error(`❌ Error fixing parent for ${orphan.page_name}:`, updateError);
        } else {
          console.log(`✅ Fixed parent for ${orphan.page_name} (${orphan.page_id})`);
        }
      }
    }

    // 3. Add missing standard links for Directors subsections
    console.log('\n3. ADDING MISSING STANDARD LINKS FOR DIRECTORS:');
    console.log('-----------------------------------------------');
    
    const directorPrefixes = ['00880', '00882', '00883', '00884', '00885', '00886', '00888', '00889', '00890', '00895'];
    
    for (const prefix of directorPrefixes) {
      // Check if All Documents exists for this prefix
      const { data: allDocsExists } = await supabase
        .from('pages')
        .select('page_id')
        .eq('page_prefix', '00200')
        .like('page_name', '%All Documents%')
        .eq('is_active', true);
      
      // Find the parent page for this prefix
      const parentPage = directorsPages.find(page => 
        page.page_prefix === prefix && 
        page.parent_page_id === mainDirectorsPage?.page_id
      );
      
      if (parentPage) {
        // Check if All Documents already exists for this parent
        const { data: existingAllDocs } = await supabase
          .from('pages')
          .select('page_id')
          .eq('page_prefix', '00200')
          .eq('parent_page_id', parentPage.page_id)
          .eq('page_name', 'All Documents');
        
        if (!existingAllDocs || existingAllDocs.length === 0) {
          // Create All Documents link
          const { error: allDocsError } = await supabase
            .from('pages')
            .insert({
              page_name: 'All Documents',
              page_prefix: '00200',
              page_path: '/00200-all-documents',
              parent_page_id: parentPage.page_id,
              is_active: true,
              display_name: 'All Documents',
              sort_order: 200
            });
          
          if (allDocsError) {
            console.error(`❌ Error creating All Documents for ${parentPage.page_name}:`, allDocsError);
          } else {
            console.log(`✅ Created All Documents link for ${parentPage.page_name}`);
          }
        }
        
        // Check if Email Management already exists for this parent
        const { data: existingEmail } = await supabase
          .from('pages')
          .select('page_id')
          .eq('page_prefix', '03010')
          .eq('parent_page_id', parentPage.page_id)
          .eq('page_name', 'Email Management');
        
        if (!existingEmail || existingEmail.length === 0) {
          // Create Email Management link
          const { error: emailError } = await supabase
            .from('pages')
            .insert({
              page_name: 'Email Management',
              page_prefix: '03010',
              page_path: '/03010-email-management',
              parent_page_id: parentPage.page_id,
              is_active: true,
              display_name: 'Email Management',
              sort_order: 3010
            });
          
          if (emailError) {
            console.error(`❌ Error creating Email Management for ${parentPage.page_name}:`, emailError);
          } else {
            console.log(`✅ Created Email Management link for ${parentPage.page_name}`);
          }
        }
      }
    }

    // 4. Clean up excessive duplicate "All Documents" and "Email Management" entries
    console.log('\n4. CLEANING UP EXCESSIVE DUPLICATE STANDARD LINKS:');
    console.log('--------------------------------------------------');
    
    // Get all "All Documents" pages
    const { data: allAllDocs, error: allDocsError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_name', 'All Documents')
      .order('page_id');
    
    if (!allDocsError && allAllDocs) {
      console.log(`Found ${allAllDocs.length} "All Documents" entries`);
      
      // Group by parent_page_id and keep only one per parent
      const allDocsByParent = {};
      allAllDocs.forEach(doc => {
        const parentId = doc.parent_page_id || 'null';
        if (!allDocsByParent[parentId]) {
          allDocsByParent[parentId] = [];
        }
        allDocsByParent[parentId].push(doc);
      });
      
      // For each parent, keep the first active one and deactivate the rest
      for (const [parentId, docs] of Object.entries(allDocsByParent)) {
        if (docs.length > 1) {
          const activeDoc = docs.find(doc => doc.is_active) || docs[0];
          const duplicates = docs.filter(doc => doc.page_id !== activeDoc.page_id);
          
          for (const duplicate of duplicates) {
            const { error: deactivateError } = await supabase
              .from('pages')
              .update({ is_active: false })
              .eq('page_id', duplicate.page_id);
            
            if (deactivateError) {
              console.error(`❌ Error deactivating duplicate All Documents ${duplicate.page_id}:`, deactivateError);
            } else {
              console.log(`✅ Deactivated duplicate All Documents: ${duplicate.page_id}`);
            }
          }
        }
      }
    }

    // 5. Fix accordion_sections table - ensure proper hierarchy levels
    console.log('\n5. FIXING ACCORDION_SECTIONS HIERARCHY LEVELS:');
    console.log('----------------------------------------------');
    
    // Set all individual Director sections to hierarchy_level = 1 (they should be subsections)
    const directorSectionKeys = [
      'accordion-button-00880', // Board of Directors
      'accordion-button-00882', // Director: Construction
      'accordion-button-00883', // Director: Contracts
      'accordion-button-00884', // Director: Engineering
      'accordion-button-00885', // Director: HSE
      'accordion-button-00886', // Director: Logistics
      'accordion-button-00888', // Director: Procurement
      'accordion-button-00889', // Director Finance
      'accordion-button-00890', // Director: Projects
      'accordion-button-00895'  // Director: Project
    ];
    
    for (const sectionKey of directorSectionKeys) {
      const { error: updateError } = await supabase
        .from('accordion_sections')
        .update({ 
          hierarchy_level: 1,
          is_virtual: true // Mark as virtual so they don't appear as main buttons
        })
        .eq('section_key', sectionKey);
      
      if (updateError) {
        console.error(`❌ Error updating hierarchy level for ${sectionKey}:`, updateError);
      } else {
        console.log(`✅ Updated hierarchy level for ${sectionKey} to level 1 (virtual)`);
      }
    }

    // 6. Ensure main Directors section is hierarchy_level = 0
    const { error: mainDirectorsError } = await supabase
      .from('accordion_sections')
      .update({ 
        hierarchy_level: 0,
        is_virtual: false
      })
      .eq('section_key', 'accordion-button-00876');
    
    if (mainDirectorsError) {
      console.error('❌ Error updating main Directors section:', mainDirectorsError);
    } else {
      console.log('✅ Updated main Directors section to hierarchy_level 0');
    }

    // 7. Fix Developer section in accordion_sections
    console.log('\n7. FIXING DEVELOPER SECTION IN ACCORDION_SECTIONS:');
    console.log('--------------------------------------------------');
    
    // Ensure only one active Developer section
    const { data: developerSections, error: devSectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .like('section_key', '%00872%')
      .eq('is_active', true);
    
    if (!devSectionsError && developerSections) {
      console.log(`Found ${developerSections.length} active Developer sections`);
      
      // Keep only the main one (accordion-button-00872) and deactivate others
      const mainDevSection = developerSections.find(section => 
        section.section_key === 'accordion-button-00872'
      );
      
      if (mainDevSection) {
        const duplicateDevSections = developerSections.filter(section => 
          section.section_key !== 'accordion-button-00872'
        );
        
        for (const duplicate of duplicateDevSections) {
          const { error: deactivateError } = await supabase
            .from('accordion_sections')
            .update({ is_active: false })
            .eq('id', duplicate.id);
          
          if (deactivateError) {
            console.error(`❌ Error deactivating duplicate Developer section ${duplicate.section_key}:`, deactivateError);
          } else {
            console.log(`✅ Deactivated duplicate Developer section: ${duplicate.section_key}`);
          }
        }
      }
    }

    console.log('\n✅ ACCORDION COMPREHENSIVE FIX COMPLETED');
    console.log('========================================');
    console.log('Summary of fixes applied:');
    console.log('1. ✅ Cleaned up Developer section duplicates');
    console.log('2. ✅ Fixed Directors section hierarchy');
    console.log('3. ✅ Added missing standard links for Directors subsections');
    console.log('4. ✅ Cleaned up excessive duplicate standard links');
    console.log('5. ✅ Fixed accordion_sections hierarchy levels');
    console.log('6. ✅ Ensured proper main Directors section configuration');
    console.log('7. ✅ Fixed Developer section in accordion_sections table');

  } catch (error) {
    console.error('❌ Unexpected error during comprehensive fix:', error);
  }
}

// Run the comprehensive fix
fixAccordionIssues().catch(console.error);

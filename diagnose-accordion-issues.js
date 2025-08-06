import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function diagnoseAccordionIssues() {
  console.log('🔍 DIAGNOSING ACCORDION ISSUES');
  console.log('=====================================');

  try {
    // 1. Check page 000872 specifically
    console.log('\n1. CHECKING PAGE 000872 (mentioned as having 4 rows):');
    console.log('---------------------------------------------------');
    
    const { data: page872, error: page872Error } = await supabase
      .from('pages')
      .select('*')
      .eq('page_id', '000872');
    
    if (page872Error) {
      console.error('❌ Error fetching page 000872:', page872Error);
    } else {
      console.log(`✅ Found ${page872?.length || 0} records for page 000872:`);
      page872?.forEach((page, index) => {
        console.log(`   ${index + 1}. ${page.page_name} | Path: ${page.page_path} | Parent: ${page.parent_page_id} | Active: ${page.is_active}`);
      });
    }

    // 2. Check Developer section structure
    console.log('\n2. CHECKING DEVELOPER SECTION STRUCTURE:');
    console.log('----------------------------------------');
    
    const { data: developerPages, error: devError } = await supabase
      .from('pages')
      .select('*')
      .like('page_prefix', '00872%')
      .order('page_id');
    
    if (devError) {
      console.error('❌ Error fetching developer pages:', devError);
    } else {
      console.log(`✅ Found ${developerPages?.length || 0} developer-related pages:`);
      developerPages?.forEach((page, index) => {
        console.log(`   ${index + 1}. ID: ${page.page_id} | Name: ${page.page_name} | Parent: ${page.parent_page_id} | Active: ${page.is_active} | Prefix: ${page.page_prefix}`);
      });
    }

    // 3. Check Directors section structure
    console.log('\n3. CHECKING DIRECTORS SECTION STRUCTURE:');
    console.log('----------------------------------------');
    
    const { data: directorsPages, error: dirError } = await supabase
      .from('pages')
      .select('*')
      .or('page_prefix.like.00876%,page_prefix.like.00880%,page_prefix.like.00882%,page_prefix.like.00883%,page_prefix.like.00884%,page_prefix.like.00885%,page_prefix.like.00886%,page_prefix.like.00888%,page_prefix.like.00889%,page_prefix.like.00890%,page_prefix.like.00895%')
      .order('page_id');
    
    if (dirError) {
      console.error('❌ Error fetching directors pages:', dirError);
    } else {
      console.log(`✅ Found ${directorsPages?.length || 0} directors-related pages:`);
      directorsPages?.forEach((page, index) => {
        console.log(`   ${index + 1}. ID: ${page.page_id} | Name: ${page.page_name} | Parent: ${page.parent_page_id} | Active: ${page.is_active} | Prefix: ${page.page_prefix}`);
      });
    }

    // 4. Check for duplicate pages (same page_name, different IDs)
    console.log('\n4. CHECKING FOR DUPLICATE PAGES:');
    console.log('--------------------------------');
    
    const { data: allPages, error: allPagesError } = await supabase
      .from('pages')
      .select('*')
      .order('page_name');
    
    if (allPagesError) {
      console.error('❌ Error fetching all pages:', allPagesError);
    } else {
      const pageNameCounts = {};
      allPages?.forEach(page => {
        const name = page.page_name;
        if (!pageNameCounts[name]) {
          pageNameCounts[name] = [];
        }
        pageNameCounts[name].push(page);
      });
      
      const duplicates = Object.entries(pageNameCounts).filter(([name, pages]) => pages.length > 1);
      
      if (duplicates.length > 0) {
        console.log(`⚠️  Found ${duplicates.length} duplicate page names:`);
        duplicates.forEach(([name, pages]) => {
          console.log(`   "${name}" appears ${pages.length} times:`);
          pages.forEach(page => {
            console.log(`     - ID: ${page.page_id} | Parent: ${page.parent_page_id} | Active: ${page.is_active} | Prefix: ${page.page_prefix}`);
          });
        });
      } else {
        console.log('✅ No duplicate page names found');
      }
    }

    // 5. Check for missing standard links (All Documents, Email Management)
    console.log('\n5. CHECKING FOR MISSING STANDARD LINKS:');
    console.log('---------------------------------------');
    
    const { data: standardLinks, error: standardError } = await supabase
      .from('pages')
      .select('*')
      .or('page_name.eq.All Documents,page_name.eq.Email Management,page_name.eq.Email Mgmt')
      .order('page_prefix');
    
    if (standardError) {
      console.error('❌ Error fetching standard links:', standardError);
    } else {
      console.log(`✅ Found ${standardLinks?.length || 0} standard link pages:`);
      
      // Group by prefix to see which sections have standard links
      const linksByPrefix = {};
      standardLinks?.forEach(link => {
        const prefix = link.page_prefix;
        if (!linksByPrefix[prefix]) {
          linksByPrefix[prefix] = [];
        }
        linksByPrefix[prefix].push(link);
      });
      
      Object.entries(linksByPrefix).forEach(([prefix, links]) => {
        console.log(`   Prefix ${prefix}:`);
        links.forEach(link => {
          console.log(`     - ${link.page_name} (ID: ${link.page_id}, Parent: ${link.parent_page_id})`);
        });
      });
    }

    // 6. Check accordion_sections table
    console.log('\n6. CHECKING ACCORDION_SECTIONS TABLE:');
    console.log('------------------------------------');
    
    const { data: accordionSections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('is_active', true)
      .order('display_order');
    
    if (sectionsError) {
      console.error('❌ Error fetching accordion sections:', sectionsError);
    } else {
      console.log(`✅ Found ${accordionSections?.length || 0} active accordion sections:`);
      accordionSections?.forEach((section, index) => {
        console.log(`   ${index + 1}. ${section.title} (${section.section_key}) | Level: ${section.hierarchy_level} | Order: ${section.display_order}`);
      });
    }

    // 7. Test API transformation for specific sections
    console.log('\n7. TESTING API TRANSFORMATION:');
    console.log('------------------------------');
    
    try {
      const response = await fetch('http://localhost:3000/api/accordion-sections?active_only=true');
      const apiData = await response.json();
      
      if (apiData.success) {
        console.log(`✅ API returned ${apiData.sections?.length || 0} sections`);
        
        // Check Directors section specifically
        const directorsSection = apiData.sections?.find(section => 
          section.id === 'accordion-button-00876' || section.title?.toLowerCase().includes('director')
        );
        
        if (directorsSection) {
          console.log('\n   DIRECTORS SECTION ANALYSIS:');
          console.log(`   - Title: ${directorsSection.title}`);
          console.log(`   - Main links: ${directorsSection.links?.length || 0}`);
          console.log(`   - Subsections: ${Object.keys(directorsSection.subsections || {}).length}`);
          
          directorsSection.links?.forEach(link => {
            console.log(`     Main link: ${link.title}`);
          });
          
          Object.values(directorsSection.subsections || {}).forEach(subsection => {
            console.log(`     Subsection: ${subsection.title} (${subsection.links?.length || 0} links)`);
            subsection.links?.forEach(link => {
              console.log(`       - ${link.title}`);
            });
          });
        } else {
          console.log('   ⚠️  Directors section not found in API response');
        }
        
        // Check Developer section specifically
        const developerSection = apiData.sections?.find(section => 
          section.title?.toLowerCase().includes('developer')
        );
        
        if (developerSection) {
          console.log('\n   DEVELOPER SECTION ANALYSIS:');
          console.log(`   - Title: ${developerSection.title}`);
          console.log(`   - Main links: ${developerSection.links?.length || 0}`);
          console.log(`   - Subsections: ${Object.keys(developerSection.subsections || {}).length}`);
          
          developerSection.links?.forEach(link => {
            console.log(`     Main link: ${link.title}`);
          });
          
          Object.values(developerSection.subsections || {}).forEach(subsection => {
            console.log(`     Subsection: ${subsection.title} (${subsection.links?.length || 0} links)`);
            subsection.links?.forEach(link => {
              console.log(`       - ${link.title}`);
            });
          });
        } else {
          console.log('   ⚠️  Developer section not found in API response');
        }
        
      } else {
        console.error('❌ API returned error:', apiData.message);
      }
    } catch (apiError) {
      console.error('❌ Error testing API:', apiError.message);
    }

  } catch (error) {
    console.error('❌ Unexpected error during diagnosis:', error);
  }
}

// Run the diagnosis
diagnoseAccordionIssues().catch(console.error);

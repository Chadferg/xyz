const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function checkExistingSchema() {
  console.log('=== CHECKING EXISTING DATABASE SCHEMA ===\n');
  
  try {
    // Check if organizations table exists and get its schema
    console.log('1. ORGANIZATIONS TABLE:');
    const { data: orgData, error: orgError } = await supabase
      .from('organizations')
      .select('*')
      .limit(1);
    
    if (orgError) {
      console.log('❌ Organizations table does not exist or has access issues:', orgError.message);
    } else {
      console.log('✅ Organizations table exists');
      if (orgData && orgData.length > 0) {
        console.log('   Columns:', Object.keys(orgData[0]));
        console.log('   Sample data:', orgData[0]);
      }
    }
    
    console.log('\n2. PAGES TABLE:');
    const { data: pageData, error: pageError } = await supabase
      .from('pages')
      .select('*')
      .limit(1);
    
    if (pageError) {
      console.log('❌ Pages table does not exist or has access issues:', pageError.message);
    } else {
      console.log('✅ Pages table exists');
      if (pageData && pageData.length > 0) {
        console.log('   Columns:', Object.keys(pageData[0]));
        console.log('   Sample data:', pageData[0]);
      }
    }
    
    console.log('\n3. CHECKING FOR EXISTING ACCORDION-RELATED TABLES:');
    
    // Check for sections table
    const { data: sectionsData, error: sectionsError } = await supabase
      .from('sections')
      .select('*')
      .limit(1);
    
    if (sectionsError) {
      console.log('❌ Sections table does not exist:', sectionsError.message);
    } else {
      console.log('✅ Sections table already exists');
      if (sectionsData && sectionsData.length > 0) {
        console.log('   Columns:', Object.keys(sectionsData[0]));
      }
    }
    
    // Check for page_organization_mapping table
    const { data: pomData, error: pomError } = await supabase
      .from('page_organization_mapping')
      .select('*')
      .limit(1);
    
    if (pomError) {
      console.log('❌ page_organization_mapping table does not exist:', pomError.message);
    } else {
      console.log('✅ page_organization_mapping table already exists');
      if (pomData && pomData.length > 0) {
        console.log('   Columns:', Object.keys(pomData[0]));
      }
    }
    
    console.log('\n4. SAMPLE DATA CHECK:');
    
    // Check organizations data
    const { data: allOrgs, error: allOrgsError } = await supabase
      .from('organizations')
      .select('id, name, is_active')
      .limit(10);
    
    if (!allOrgsError && allOrgs) {
      console.log('Organizations found:');
      allOrgs.forEach(org => {
        console.log(`   - ${org.name} (ID: ${org.id}, Active: ${org.is_active})`);
      });
    }
    
    // Check pages data
    const { data: allPages, error: allPagesError } = await supabase
      .from('pages')
      .select('id, page_name, page_slug')
      .limit(10);
    
    if (!allPagesError && allPages) {
      console.log('\nPages found (sample):');
      allPages.forEach(page => {
        console.log(`   - ${page.page_name} (${page.page_slug})`);
      });
    }
    
    console.log('\n=== SCHEMA CHECK COMPLETE ===');
    
  } catch (error) {
    console.error('Error checking schema:', error);
  }
}

// Run the checks
checkExistingSchema().then(() => {
  console.log('\n=== ALL CHECKS COMPLETE ===');
  process.exit(0);
}).catch(error => {
  console.error('Script failed:', error);
  process.exit(1);
});

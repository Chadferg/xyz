const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Test the new accordion sections API endpoint
async function testAccordionSectionsAPI() {
  console.log('🧪 TESTING ACCORDION SECTIONS API');
  console.log('=' .repeat(50));
  
  const baseUrl = process.env.API_BASE_URL || 'http://localhost:3060';
  const epcmOrgId = '90cd635a-380f-4586-a3b7-a09103b6df94';
  
  try {
    // Test 1: General endpoint
    console.log('\n🔍 TEST 1: General accordion sections endpoint');
    const generalUrl = `${baseUrl}/api/accordion-sections`;
    console.log(`Fetching: ${generalUrl}`);
    
    const generalResponse = await fetch(generalUrl);
    console.log(`Status: ${generalResponse.status}`);
    
    if (generalResponse.ok) {
      const generalData = await generalResponse.json();
      console.log(`✅ Success: Found ${generalData.total} sections`);
      console.log(`Filters applied:`, generalData.filters_applied);
    } else {
      console.log(`❌ Failed: ${generalResponse.statusText}`);
    }
    
    // Test 2: Organization-specific endpoint (EPCM)
    console.log('\n🔍 TEST 2: EPCM organization-specific endpoint');
    const epcmUrl = `${baseUrl}/api/accordion-sections/for-organization/${epcmOrgId}`;
    console.log(`Fetching: ${epcmUrl}`);
    
    const epcmResponse = await fetch(epcmUrl);
    console.log(`Status: ${epcmResponse.status}`);
    
    if (epcmResponse.ok) {
      const epcmData = await epcmResponse.json();
      console.log(`✅ Success: Found ${epcmData.total} sections for EPCM`);
      console.log(`Organization ID: ${epcmData.organization_id}`);
      console.log(`Filters applied:`, epcmData.filters_applied);
      
      // Show first few sections
      console.log('\n📋 First 10 sections:');
      epcmData.sections.slice(0, 10).forEach((section, index) => {
        console.log(`   ${index + 1}. ${section.title} (${section.sector}) - Order: ${section.display_order}`);
      });
      
      // Check for specific missing sections
      const missingSections = [
        'Administration',
        'Commercial', 
        'Pre-award',
        'Post-award',
        'Design',
        'Architectural',
        'Chemical engineering'
      ];
      
      console.log('\n🔍 Checking for previously missing sections:');
      missingSections.forEach(sectionName => {
        const found = epcmData.sections.find(s => 
          s.title.toLowerCase().includes(sectionName.toLowerCase())
        );
        if (found) {
          console.log(`   ✅ ${sectionName}: Found as "${found.title}"`);
        } else {
          console.log(`   ❌ ${sectionName}: Still missing`);
        }
      });
      
    } else {
      console.log(`❌ Failed: ${epcmResponse.statusText}`);
    }
    
    // Test 3: Specific section lookup
    console.log('\n🔍 TEST 3: Specific section lookup');
    const sectionKey = 'accordion-button-00425'; // Pre-award contracts
    const sectionUrl = `${baseUrl}/api/accordion-sections/${sectionKey}`;
    console.log(`Fetching: ${sectionUrl}`);
    
    const sectionResponse = await fetch(sectionUrl);
    console.log(`Status: ${sectionResponse.status}`);
    
    if (sectionResponse.ok) {
      const sectionData = await sectionResponse.json();
      console.log(`✅ Success: Found section "${sectionData.section.title}"`);
      console.log(`   Sector: ${sectionData.section.sector}`);
      console.log(`   Order: ${sectionData.section.display_order}`);
      console.log(`   Active: ${sectionData.section.is_active}`);
    } else {
      console.log(`❌ Failed: ${sectionResponse.statusText}`);
    }
    
    // Test 4: Compare with database direct query
    console.log('\n🔍 TEST 4: Direct database comparison');
    
    const supabaseUrl = process.env.SUPABASE_URL || 'https://mseizswoiwye.supabase.co';
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    
    if (supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      
      const { data: dbSections, error } = await supabase
        .from('accordion_sections')
        .select('*')
        .in('sector', ['global', 'epcm'])
        .eq('is_active', true)
        .order('display_order');
      
      if (error) {
        console.log(`❌ Database query failed: ${error.message}`);
      } else {
        console.log(`✅ Database direct query: ${dbSections.length} sections`);
        
        // Compare API vs Database
        if (epcmResponse.ok) {
          const apiData = await epcmResponse.json();
          const apiCount = apiData.total;
          const dbCount = dbSections.length;
          
          console.log(`\n📊 COMPARISON:`);
          console.log(`   API returned: ${apiCount} sections`);
          console.log(`   Database has: ${dbCount} sections`);
          
          if (apiCount === dbCount) {
            console.log(`   ✅ Counts match perfectly!`);
          } else {
            console.log(`   ⚠️ Count mismatch - investigate further`);
          }
        }
      }
    } else {
      console.log(`⚠️ No Supabase key available for direct database comparison`);
    }
    
    console.log('\n🎯 TEST SUMMARY:');
    console.log('If all tests passed, the accordion sections API is working correctly.');
    console.log('The frontend should now be able to fetch all 30 sections for EPCM organization.');
    console.log('\nNext steps:');
    console.log('1. Restart the server to load the new API routes');
    console.log('2. Clear browser cache and reload the frontend');
    console.log('3. Check browser console for [ACCORDION_DEBUG] logs');
    console.log('4. Verify accordion shows 30 sections instead of 8');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error);
  }
}

// Run the test
if (require.main === module) {
  testAccordionSectionsAPI()
    .then(() => {
      console.log('\n✅ Test completed');
    })
    .catch(error => {
      console.error('❌ Test script failed:', error);
      process.exit(1);
    });
}

module.exports = { testAccordionSectionsAPI };

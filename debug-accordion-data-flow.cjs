const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Debug the accordion data flow to understand why only 8 sections are showing
async function debugAccordionDataFlow() {
  console.log('🔍 DEBUGGING ACCORDION DATA FLOW');
  console.log('=' .repeat(60));
  
  const supabaseUrl = process.env.SUPABASE_URL || 'https://mseizswoiwye.supabase.co';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  const epcmOrgId = '90cd635a-380f-4586-a3b7-a09103b6df94';
  
  if (!supabaseKey) {
    console.error('❌ No Supabase key found');
    return;
  }
  
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  try {
    console.log('\n📊 DATA SOURCE COMPARISON TABLE');
    console.log('=' .repeat(60));
    
    // 1. Database: All accordion sections
    console.log('\n🗄️ DATABASE: All accordion_sections');
    const { data: allSections, error: allError } = await supabase
      .from('accordion_sections')
      .select('*')
      .order('display_order');
    
    if (allError) {
      console.error('❌ Error fetching all sections:', allError);
      return;
    }
    
    console.log(`Total sections in database: ${allSections.length}`);
    
    // 2. Database: EPCM relevant sections (global + epcm)
    console.log('\n🎯 DATABASE: EPCM relevant sections (global + epcm)');
    const epcmSections = allSections.filter(s => 
      s.sector === 'global' || s.sector === 'epcm'
    );
    console.log(`EPCM relevant sections: ${epcmSections.length}`);
    
    // 3. Database: Active EPCM sections
    console.log('\n✅ DATABASE: Active EPCM sections');
    const activeEpcmSections = epcmSections.filter(s => s.is_active);
    console.log(`Active EPCM sections: ${activeEpcmSections.length}`);
    
    // 4. API: Test new endpoint
    console.log('\n🌐 API: New accordion-sections endpoint');
    try {
      const apiUrl = `http://localhost:3060/api/accordion-sections/for-organization/${epcmOrgId}`;
      const response = await fetch(apiUrl);
      
      if (response.ok) {
        const apiData = await response.json();
        console.log(`API returned: ${apiData.total} sections`);
        console.log(`API success: ${apiData.success}`);
      } else {
        console.log(`❌ API failed: ${response.status} ${response.statusText}`);
        console.log('⚠️ This means the server hasn\'t been restarted or the route isn\'t registered');
      }
    } catch (apiError) {
      console.log(`❌ API connection failed: ${apiError.message}`);
      console.log('⚠️ Server may not be running or route not available');
    }
    
    // 5. Pages: Check pages data
    console.log('\n📄 PAGES: EPCM organization pages');
    const { data: epcmPages, error: pagesError } = await supabase
      .from('pages')
      .select('page_prefix, page_name, organization_id')
      .eq('organization_id', epcmOrgId)
      .order('page_prefix');
    
    if (pagesError) {
      console.error('❌ Error fetching pages:', pagesError);
    } else {
      console.log(`EPCM pages in database: ${epcmPages.length}`);
    }
    
    // 6. Create comparison table
    console.log('\n📋 COMPARISON TABLE');
    console.log('=' .repeat(60));
    console.log('| Data Source                    | Count | Status |');
    console.log('|--------------------------------|-------|--------|');
    console.log(`| All accordion_sections         | ${allSections.length.toString().padEnd(5)} | ✅     |`);
    console.log(`| EPCM relevant (global+epcm)    | ${epcmSections.length.toString().padEnd(5)} | ✅     |`);
    console.log(`| Active EPCM sections           | ${activeEpcmSections.length.toString().padEnd(5)} | ✅     |`);
    console.log(`| EPCM pages                     | ${epcmPages ? epcmPages.length.toString().padEnd(5) : 'ERR'.padEnd(5)} | ${epcmPages ? '✅' : '❌'}     |`);
    console.log(`| Frontend showing               | 8     | ❌     |`);
    
    // 7. Show detailed section breakdown
    console.log('\n📝 DETAILED SECTION BREAKDOWN');
    console.log('=' .repeat(60));
    
    const sectorBreakdown = {};
    allSections.forEach(section => {
      if (!sectorBreakdown[section.sector]) {
        sectorBreakdown[section.sector] = { total: 0, active: 0 };
      }
      sectorBreakdown[section.sector].total++;
      if (section.is_active) {
        sectorBreakdown[section.sector].active++;
      }
    });
    
    console.log('Sections by sector:');
    Object.keys(sectorBreakdown).forEach(sector => {
      const data = sectorBreakdown[sector];
      console.log(`  ${sector}: ${data.active}/${data.total} active`);
    });
    
    // 8. Show what SHOULD be visible for EPCM
    console.log('\n🎯 SECTIONS THAT SHOULD BE VISIBLE FOR EPCM:');
    console.log('=' .repeat(60));
    
    activeEpcmSections.forEach((section, index) => {
      console.log(`${(index + 1).toString().padStart(2)}. ${section.title.padEnd(25)} (${section.sector.padEnd(8)}) - ${section.section_key}`);
    });
    
    // 9. Identify the problem
    console.log('\n🔍 PROBLEM DIAGNOSIS:');
    console.log('=' .repeat(60));
    
    if (activeEpcmSections.length === 30 && epcmPages && epcmPages.length > 0) {
      console.log('✅ Database has correct data (30 sections, pages exist)');
      console.log('❌ Frontend is only showing 8 sections');
      console.log('');
      console.log('🔧 LIKELY CAUSES:');
      console.log('1. Server not restarted - new API route not loaded');
      console.log('2. Frontend cache - browser not loading updated JS');
      console.log('3. Settings manager not calling new API endpoint');
      console.log('4. Static fallback being used instead of database');
      
      console.log('\n🚀 IMMEDIATE FIXES TO TRY:');
      console.log('1. Restart server: npm start or node server.js');
      console.log('2. Hard refresh browser: Ctrl+F5 or Cmd+Shift+R');
      console.log('3. Check Network tab for API calls to /api/accordion-sections');
      console.log('4. Look for [ACCORDION_DEBUG] logs in console');
      
    } else {
      console.log('❌ Database data issue detected');
      console.log(`Expected 30 active EPCM sections, found: ${activeEpcmSections.length}`);
      console.log(`Expected EPCM pages, found: ${epcmPages ? epcmPages.length : 0}`);
    }
    
    // 10. Show current accordion sections (what's actually showing)
    console.log('\n📱 CURRENT ACCORDION (what frontend shows):');
    console.log('=' .repeat(60));
    const currentSections = [
      'Construction', 'Contracts', 'Directors', 'Document Control',
      'Home', 'Information Technology', 'Other', 'Settings'
    ];
    
    currentSections.forEach((section, index) => {
      console.log(`${(index + 1).toString().padStart(2)}. ${section}`);
    });
    
    console.log('\n🎯 MISSING FROM CURRENT ACCORDION:');
    const missingSections = activeEpcmSections.filter(dbSection => {
      return !currentSections.some(current => 
        current.toLowerCase().includes(dbSection.title.toLowerCase()) ||
        dbSection.title.toLowerCase().includes(current.toLowerCase())
      );
    });
    
    missingSections.forEach((section, index) => {
      console.log(`${(index + 1).toString().padStart(2)}. ${section.title} (${section.sector})`);
    });
    
    console.log(`\n📊 SUMMARY: ${missingSections.length} sections missing from accordion`);
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  }
}

// Run the debug
if (require.main === module) {
  debugAccordionDataFlow()
    .then(() => {
      console.log('\n✅ Debug completed');
    })
    .catch(error => {
      console.error('❌ Debug script failed:', error);
      process.exit(1);
    });
}

module.exports = { debugAccordionDataFlow };

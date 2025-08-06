const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || 'https://mseizswoiwye.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseKey) {
  console.error('❌ No Supabase key found in environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Current accordion sections from the screenshot
const CURRENT_ACCORDION_SECTIONS = [
  'Construction',
  'Contracts', 
  'Directors',
  'Document Control',
  'Home',
  'Information Technology',
  'Other',
  'Settings'
];

const EPCM_ORG_ID = '90cd635a-380f-4586-a3b7-a09103b6df94';
const SHARED_ORG_ID = 'shared';

async function analyzeAccordionSections() {
  console.log('🔍 ACCORDION SECTIONS ANALYSIS');
  console.log('=' .repeat(50));
  
  try {
    // 1. Get all accordion sections from the database
    console.log('\n📊 Fetching all accordion sections...');
    const { data: allSections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .order('display_order');

    if (sectionsError) {
      console.error('❌ Error fetching accordion sections:', sectionsError);
      return;
    }

    console.log(`✅ Found ${allSections.length} total accordion sections in database`);

    // 2. Categorize sections by sector
    const globalSections = allSections.filter(s => s.sector === 'global');
    const epcmSections = allSections.filter(s => s.sector === 'epcm');
    const epcSections = allSections.filter(s => s.sector === 'epc');
    const contractorSections = allSections.filter(s => s.sector === 'contractor');
    const judicialSections = allSections.filter(s => s.sector === 'judicial');

    console.log(`\n📈 Section Distribution by Sector:`);
    console.log(`   Global Sections: ${globalSections.length}`);
    console.log(`   EPCM Sections: ${epcmSections.length}`);
    console.log(`   EPC Sections: ${epcSections.length}`);
    console.log(`   Contractor Sections: ${contractorSections.length}`);
    console.log(`   Judicial Sections: ${judicialSections.length}`);

    // 3. Check active vs inactive sections
    const activeSections = allSections.filter(s => s.is_active);
    const inactiveSections = allSections.filter(s => !s.is_active);

    console.log(`\n🔄 Section Status:`);
    console.log(`   Active Sections: ${activeSections.length}`);
    console.log(`   Inactive Sections: ${inactiveSections.length}`);

    // 3. Analyze current accordion sections
    console.log(`\n🎯 CURRENT ACCORDION ANALYSIS`);
    console.log(`Current sections showing: ${CURRENT_ACCORDION_SECTIONS.length}`);
    CURRENT_ACCORDION_SECTIONS.forEach((section, i) => {
      console.log(`   ${i + 1}. ${section}`);
    });

    // 4. Analyze which sections should be showing for EPCM
    console.log(`\n🔍 ANALYZING SECTIONS FOR EPCM ORGANIZATION`);
    
    // For EPCM, we should show global + epcm sections
    const epcmRelevantSections = [...globalSections, ...epcmSections].filter(s => s.is_active);
    
    console.log(`\n📋 SECTIONS THAT SHOULD BE VISIBLE FOR EPCM:`);
    console.log(`   Total sections that should show: ${epcmRelevantSections.length}`);
    
    // 5. Compare with current accordion sections
    const currentSectionsLower = CURRENT_ACCORDION_SECTIONS.map(s => s.toLowerCase());
    const matchingSections = [];
    const missingSections = [];

    epcmRelevantSections.forEach(section => {
      const titleLower = section.title.toLowerCase();
      const isMatching = currentSectionsLower.some(current => 
        current.includes(titleLower) || 
        titleLower.includes(current) ||
        // Special cases for partial matches
        (current === 'construction' && titleLower.includes('construction')) ||
        (current === 'contracts' && titleLower.includes('contract')) ||
        (current === 'directors' && titleLower.includes('director')) ||
        (current === 'document control' && titleLower.includes('document')) ||
        (current === 'information technology' && (titleLower.includes('information') || titleLower.includes('technology'))) ||
        (current === 'settings' && titleLower.includes('setting')) ||
        (current === 'home' && titleLower.includes('home'))
      );
      
      if (isMatching) {
        matchingSections.push(section);
      } else {
        missingSections.push(section);
      }
    });

    // 6. Display detailed results
    console.log(`\n✅ SECTIONS CURRENTLY SHOWING (${matchingSections.length}/${CURRENT_ACCORDION_SECTIONS.length}):`);
    matchingSections.forEach(section => {
      console.log(`   ${section.title} (${section.sector}) - Key: ${section.section_key}`);
    });

    console.log(`\n❌ MISSING SECTIONS (${missingSections.length}):`);
    missingSections.forEach(section => {
      console.log(`   ${section.title} (${section.sector}) - Key: ${section.section_key} - Order: ${section.display_order}`);
    });

    // 7. Show sections that are in current accordion but not found in database
    console.log(`\n⚠️ CURRENT ACCORDION SECTIONS NOT MATCHED IN DATABASE:`);
    const unmatchedCurrent = CURRENT_ACCORDION_SECTIONS.filter(current => {
      const currentLower = current.toLowerCase();
      return !epcmRelevantSections.some(section => {
        const titleLower = section.title.toLowerCase();
        return currentLower.includes(titleLower) || 
               titleLower.includes(currentLower) ||
               (current === 'Construction' && titleLower.includes('construction')) ||
               (current === 'Contracts' && titleLower.includes('contract')) ||
               (current === 'Directors' && titleLower.includes('director')) ||
               (current === 'Document Control' && titleLower.includes('document')) ||
               (current === 'Information Technology' && (titleLower.includes('information') || titleLower.includes('technology'))) ||
               (current === 'Settings' && titleLower.includes('setting')) ||
               (current === 'Home' && titleLower.includes('home'));
      });
    });
    
    unmatchedCurrent.forEach(section => {
      console.log(`   "${section}" - This may be a static/hardcoded section`);
    });

    // 8. Analyze why sections might not be showing
    console.log(`\n🔍 ANALYZING WHY SECTIONS ARE NOT SHOWING:`);
    
    // Check if there's a filtering mechanism
    console.log(`\n   Possible reasons for missing sections:`);
    console.log(`   1. Frontend filtering by sector (only showing certain sectors)`);
    console.log(`   2. Hardcoded section list in frontend`);
    console.log(`   3. API endpoint not returning all sections`);
    console.log(`   4. Organization-based filtering not working correctly`);
    
    // Show breakdown by sector for missing sections
    const missingSectorBreakdown = {};
    missingSections.forEach(section => {
      if (!missingSectorBreakdown[section.sector]) {
        missingSectorBreakdown[section.sector] = [];
      }
      missingSectorBreakdown[section.sector].push(section);
    });
    
    console.log(`\n   Missing sections by sector:`);
    Object.keys(missingSectorBreakdown).forEach(sector => {
      const sections = missingSectorBreakdown[sector];
      console.log(`     ${sector}: ${sections.length} sections`);
      sections.slice(0, 3).forEach(section => {
        console.log(`       - ${section.title} (${section.section_key})`);
      });
      if (sections.length > 3) {
        console.log(`       ... and ${sections.length - 3} more`);
      }
    });

    // 9. Check if there are parent-child relationships affecting display
    console.log(`\n👨‍👩‍👧‍👦 CHECKING PARENT-CHILD RELATIONSHIPS:`);
    const parentSections = allSections.filter(s => s.parent_section_key === null);
    const childSections = allSections.filter(s => s.parent_section_key !== null);
    
    console.log(`   Parent sections: ${parentSections.length}`);
    console.log(`   Child sections: ${childSections.length}`);
    
    if (childSections.length > 0) {
      console.log(`\n   Child sections that might be nested:`);
      const childGroups = {};
      childSections.forEach(child => {
        if (!childGroups[child.parent_section_key]) {
          childGroups[child.parent_section_key] = [];
        }
        childGroups[child.parent_section_key].push(child);
      });
      
      Object.keys(childGroups).forEach(parentKey => {
        const children = childGroups[parentKey];
        const parent = allSections.find(s => s.section_key === parentKey);
        console.log(`     ${parent?.title || parentKey}: ${children.length} children`);
        children.slice(0, 2).forEach(child => {
          console.log(`       - ${child.title}`);
        });
      });
    }

    // 10. Generate recommendations
    console.log(`\n💡 RECOMMENDATIONS:`);
    console.log(`   1. ${missingSections.length} sections are missing from the accordion`);
    console.log(`   2. Total sections in database: ${allSections.length}`);
    console.log(`   3. Sections that should show for EPCM: ${epcmRelevantSections.length}`);
    console.log(`   4. Current accordion only shows: ${CURRENT_ACCORDION_SECTIONS.length} sections`);
    
    console.log(`\n🔧 NEXT STEPS TO FIX:`);
    console.log(`   1. Check frontend accordion component filtering logic`);
    console.log(`   2. Verify API endpoint returns all relevant sections for EPCM`);
    console.log(`   3. Check if organization-based filtering is working`);
    console.log(`   4. Look for hardcoded section lists in frontend`);
    
    if (missingSections.length > 0) {
      console.log(`\n📋 TOP MISSING SECTIONS TO INVESTIGATE:`);
      missingSections.slice(0, 10).forEach((section, i) => {
        console.log(`   ${i + 1}. ${section.title} (${section.sector}) - Order: ${section.display_order}`);
      });
    }

    // 11. Create unique reference for filtering
    const analysisRef = `ACCORDION_ANALYSIS_${Date.now()}`;
    console.log(`\n🏷️ Analysis Reference: ${analysisRef}`);
    
    return {
      analysisRef,
      totalSections: allSections.length,
      activeSections: activeSections.length,
      epcmRelevantSections: epcmRelevantSections.length,
      currentSections: CURRENT_ACCORDION_SECTIONS.length,
      missingSections: missingSections.length,
      matchingSections: matchingSections.length,
      recommendations: missingSections.slice(0, 10)
    };

  } catch (error) {
    console.error('❌ Analysis failed:', error);
  }
}

function getCategoryFromPrefix(prefix) {
  // Map prefixes to categories based on common patterns
  const prefixNum = parseInt(prefix);
  
  if (prefix.startsWith('001')) return 'Home';
  if (prefix.startsWith('002')) return 'Administration';
  if (prefix.startsWith('003')) return 'Construction';
  if (prefix.startsWith('004')) return 'Contracts';
  if (prefix.startsWith('005')) return 'Procurement';
  if (prefix.startsWith('006')) return 'Quality';
  if (prefix.startsWith('007')) return 'Safety';
  if (prefix.startsWith('008')) return 'Directors';
  if (prefix.startsWith('009')) return 'Document Control';
  if (prefix.startsWith('010')) return 'Finance';
  if (prefix.startsWith('011')) return 'Human Resources';
  if (prefix.startsWith('012')) return 'Legal';
  if (prefix.startsWith('013')) return 'Marketing';
  if (prefix.startsWith('014')) return 'Operations';
  if (prefix.startsWith('015')) return 'Planning';
  if (prefix.startsWith('016')) return 'Settings';
  if (prefix.startsWith('017')) return 'System';
  if (prefix.startsWith('018')) return 'Contributors';
  if (prefix.startsWith('019')) return 'Reports';
  if (prefix.startsWith('020')) return 'Information Technology';
  if (prefix.startsWith('021')) return 'Engineering';
  if (prefix.startsWith('022')) return 'Environmental';
  if (prefix.startsWith('023')) return 'Maintenance';
  if (prefix.startsWith('024')) return 'Training';
  if (prefix.startsWith('025')) return 'Communications';
  if (prefix.startsWith('030')) return 'Email Management';
  
  // For higher numbers, try to categorize by discipline
  if (prefixNum >= 800 && prefixNum < 900) return 'Engineering Disciplines';
  if (prefixNum >= 900) return 'Specialized Systems';
  
  return 'Other';
}

// Run the analysis
if (require.main === module) {
  analyzeAccordionSections()
    .then(result => {
      if (result) {
        console.log(`\n✅ Analysis completed successfully!`);
        console.log(`📊 Summary: ${result.presentSections}/${result.currentSections} sections showing, ${result.missingSections} missing`);
      }
    })
    .catch(error => {
      console.error('❌ Script failed:', error);
      process.exit(1);
    });
}

module.exports = { analyzeAccordionSections };

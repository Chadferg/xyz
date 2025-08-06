/**
 * Fix Accordion Data Loading: Correct Database Queries
 * 
 * This script provides the corrected queries and fixes for the
 * accordion data loading issues based on actual database schema
 */

console.log('🔧 FIX: Accordion Data Loading Issues');
console.log('=====================================');

console.log('\n📊 CORRECTED DEBUG QUERIES');
console.log('==========================');

console.log('\nQuery 1: Check Directors section existence');
console.log(`SELECT section_key, title, display_order, sector, is_active
FROM accordion_sections 
WHERE section_key = 'accordion-button-00876' 
   OR title LIKE '%Directors%'`);

console.log('\nQuery 2: Check Directors pages (corrected column names)');
console.log(`SELECT page_id, page_name, page_prefix, parent_page_id, display_order, organisation_name, sector_id, is_active
FROM pages 
WHERE page_prefix IN ('00880', '00882', '00883', '00884', '00885', '00886', '00888', '00889', '00890', '00895')
   OR parent_page_id = '3b4cbf24-7909-4fcf-bac0-239c76427174'
ORDER BY display_order`);

console.log('\nQuery 3: Check organization mapping');
console.log(`SELECT DISTINCT organisation_name FROM pages 
WHERE page_prefix LIKE '008%'`);

console.log('\nQuery 4: Check sector mapping (using sector_id)');
console.log(`SELECT DISTINCT sector_id FROM pages 
WHERE page_prefix LIKE '008%'`);

console.log('\nQuery 5: Check section existence');
console.log(`SELECT * FROM accordion_sections 
WHERE section_key LIKE '%00876%'`);

console.log('\nQuery 6: Check all Directors-related data');
console.log(`SELECT 
  s.section_key,
  s.title,
  s.display_order,
  s.sector,
  s.is_active,
  p.page_id,
  p.page_name,
  p.page_prefix,
  p.parent_page_id,
  p.display_order as page_order,
  p.organisation_name,
  p.sector_id
FROM accordion_sections s
LEFT JOIN pages p ON p.page_prefix = REPLACE(s.section_key, 'accordion-button-', '')
WHERE s.section_key = 'accordion-button-00876'
   OR s.title LIKE '%Directors%'
   OR p.parent_page_id = '3b4cbf24-7909-4fcf-bac0-239c76427174'
ORDER BY s.display_order, p.display_order`);

console.log('\n🎯 LIKELY ISSUES BASED ON ERROR');
console.log('================================');

console.log('\n❌ ISSUE 1: COLUMN NAME MISMATCH');
console.log('   - pages.sector_id exists instead of pages.sector');
console.log('   - Need to update accordion component queries');

console.log('\n❌ ISSUE 2: DATA FILTERING PROBLEMS');
console.log('   - Organization filtering might use wrong column');
console.log('   - Sector filtering might use wrong column');
console.log('   - Page-section association might be incorrect');

console.log('\n❌ ISSUE 3: MISSING DATA');
console.log('   - Directors section might not exist in accordion_sections');
console.log('   - Directors pages might have wrong page_prefix');
console.log('   - Pages might have wrong organization_name');

console.log('\n🔧 FIX NEEDED IN ACCORDION COMPONENT');
console.log('====================================');

console.log('\n1. Update column references in accordion component:');
console.log('   - Change "sector" to "sector_id"');
console.log('   - Verify all column names match actual schema');

console.log('\n2. Fix organization filtering:');
console.log('   - Ensure organization_name values match expected format');
console.log('   - Check organization mapping logic');

console.log('\n3. Fix page-section association:');
console.log('   - Verify section_key to page_prefix mapping');
console.log('   - Check if Directors pages have correct page_prefix');

console.log('\n4. Debug data loading:');
console.log('   - Add console logging to see filtered data');
console.log('   - Check if any data is being excluded');

console.log('\n📋 IMMEDIATE ACTION ITEMS');
console.log('=========================');

console.log('\n1. Run the corrected queries above to check actual data');
console.log('2. Check browser console for any data loading errors');
console.log('3. Verify the accordion_sections table has Directors section');
console.log('4. Verify pages table has all Directors pages with correct metadata');
console.log('5. Update accordion component queries to use correct column names');

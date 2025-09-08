import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
config({ path: '.env' });

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
  console.error('❌ Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// EPCM Organization ID
const EPCM_ORG_ID = '90cd635a-380f-4586-a3b7-a09103b6df94';

async function comprehensiveEPCPAnalysis() {
  console.log('=== COMPREHENSIVE EPCM ANALYSIS ===\n');
  console.log(`Target Organization: EPCM (${EPCM_ORG_ID})`);
  console.log('');

  // Step 1: Get all EPCM pages with full details
  console.log('🔍 Fetching all EPCM pages with full details...');

  const { data: allPages, error } = await supabase
    .from('pages')
    .select('*')
    .eq('organisation_id', EPCM_ORG_ID)
    .order('page_name');

  if (error) {
    console.error('❌ Error fetching EPCM pages:', error);
    return;
  }

  console.log(`📊 Found ${allPages.length} pages in EPCM organization\n`);

  // Step 2: Analyze data completeness
  console.log('🔍 ANALYZING DATA COMPLETENESS...\n');

  let issues = {
    missingOrgId: [],
    missingSectorId: [],
    missingOrgName: [],
    missingSectorName: [],
    nullValues: [],
    duplicates: new Map()
  };

  // Count occurrences for duplicate detection
  const nameCounts = new Map();

  allPages.forEach((page, index) => {
    const pageName = page.page_name?.toLowerCase().trim();
    if (pageName) {
      nameCounts.set(pageName, (nameCounts.get(pageName) || 0) + 1);
    }

    // Check for missing associations
    if (!page.organisation_id || page.organisation_id === null) {
      issues.missingOrgId.push({ page, index: index + 1 });
    }
    if (!page.sector_id || page.sector_id === null) {
      issues.missingSectorId.push({ page, index: index + 1 });
    }
    if (!page.organisation_name || page.organisation_name === null) {
      issues.missingOrgName.push({ page, index: index + 1 });
    }
    if (!page.sector_name || page.sector_name === null) {
      issues.missingSectorName.push({ page, index: index + 1 });
    }

    // Check for null values in key fields
    const nullFields = [];
    if (page.page_name === null) nullFields.push('page_name');
    if (page.page_slug === null) nullFields.push('page_slug');
    if (page.page_prefix === null) nullFields.push('page_prefix');

    if (nullFields.length > 0) {
      issues.nullValues.push({ page, nullFields, index: index + 1 });
    }
  });

  // Find duplicates
  nameCounts.forEach((count, name) => {
    if (count > 1) {
      const duplicatePages = allPages.filter(p =>
        p.page_name?.toLowerCase().trim() === name
      );
      issues.duplicates.set(name, duplicatePages);
    }
  });

  // Step 3: Report findings
  console.log('📋 ANALYSIS RESULTS:\n');

  // Missing Organization ID
  if (issues.missingOrgId.length > 0) {
    console.log(`❌ MISSING ORGANIZATION ID: ${issues.missingOrgId.length} pages`);
    issues.missingOrgId.forEach(({ page, index }) => {
      console.log(`   - Record ${index}: ${page.page_name} (${page.page_id})`);
    });
    console.log('');
  } else {
    console.log('✅ Organization ID: All pages properly associated\n');
  }

  // Missing Sector ID
  if (issues.missingSectorId.length > 0) {
    console.log(`❌ MISSING SECTOR ID: ${issues.missingSectorId.length} pages`);
    issues.missingSectorId.forEach(({ page, index }) => {
      console.log(`   - Record ${index}: ${page.page_name} (${page.page_id})`);
    });
    console.log('');
  } else {
    console.log('✅ Sector ID: All pages properly associated\n');
  }

  // Missing Organization Name
  if (issues.missingOrgName.length > 0) {
    console.log(`❌ MISSING ORGANIZATION NAME: ${issues.missingOrgName.length} pages`);
    issues.missingOrgName.forEach(({ page, index }) => {
      console.log(`   - Record ${index}: ${page.page_name} (${page.page_id})`);
    });
    console.log('');
  } else {
    console.log('✅ Organization Name: All pages have names\n');
  }

  // Missing Sector Name
  if (issues.missingSectorName.length > 0) {
    console.log(`❌ MISSING SECTOR NAME: ${issues.missingSectorName.length} pages`);
    issues.missingSectorName.forEach(({ page, index }) => {
      console.log(`   - Record ${index}: ${page.page_name} (${page.page_id})`);
    });
    console.log('');
  } else {
    console.log('✅ Sector Name: All pages have sector names\n');
  }

  // Null values in key fields
  if (issues.nullValues.length > 0) {
    console.log(`❌ NULL VALUES IN KEY FIELDS: ${issues.nullValues.length} pages`);
    issues.nullValues.forEach(({ page, nullFields, index }) => {
      console.log(`   - Record ${index}: ${page.page_id} - Null fields: ${nullFields.join(', ')}`);
    });
    console.log('');
  } else {
    console.log('✅ Key Fields: No null values in page_name, page_slug, page_prefix\n');
  }

  // Duplicates
  if (issues.duplicates.size > 0) {
    console.log(`🔴 DUPLICATES FOUND: ${issues.duplicates.size} duplicate groups`);
    issues.duplicates.forEach((pages, name) => {
      console.log(`\n--- "${name}" (${pages.length} instances) ---`);
      pages.forEach((page, idx) => {
        const status = idx === 0 ? '✅ KEEP (first)' : '🗑️  DELETE (duplicate)';
        console.log(`   ${status}: ${page.page_id} - Created: ${page.created_at}`);
      });
    });
    console.log('');
  } else {
    console.log('✅ Duplicates: No duplicate page names found\n');
  }

  // Step 4: Examine specific records mentioned by user
  console.log('🔍 EXAMINING SPECIFIC RECORDS MENTIONED...\n');

  const specificIds = [
    '8866eced-5c84-4f49-8ceb-41864af9cf5d',
    'a2f1dbb3-8794-4a08-acf1-fc732671bd2f'
  ];

  for (const pageId of specificIds) {
    const page = allPages.find(p => p.page_id === pageId);
    if (page) {
      console.log(`📋 Record ${pageId}:`);
      console.log(`   - Page Name: ${page.page_name}`);
      console.log(`   - Organization ID: ${page.organisation_id || 'MISSING'}`);
      console.log(`   - Sector ID: ${page.sector_id || 'MISSING'}`);
      console.log(`   - Organization Name: ${page.organisation_name || 'MISSING'}`);
      console.log(`   - Sector Name: ${page.sector_name || 'MISSING'}`);
      console.log(`   - Created: ${page.created_at}`);
      console.log(`   - Is Active: ${page.is_active}`);
      console.log('');
    } else {
      console.log(`❌ Record ${pageId}: NOT FOUND in EPCM organization\n`);
    }
  }

  // Step 5: Summary and recommendations
  console.log('🎯 SUMMARY AND RECOMMENDATIONS:\n');

  const totalIssues = issues.missingOrgId.length + issues.missingSectorId.length +
                     issues.missingOrgName.length + issues.missingSectorName.length +
                     issues.nullValues.length;

  if (totalIssues === 0 && issues.duplicates.size === 0) {
    console.log('✅ ALL RECORDS ARE COMPLETE AND PROPERLY ASSOCIATED');
    console.log('✅ No cleanup required');
  } else {
    console.log('⚠️  ISSUES FOUND REQUIRING ATTENTION:');
    if (issues.missingOrgId.length > 0) console.log(`   - ${issues.missingOrgId.length} pages missing organization ID`);
    if (issues.missingSectorId.length > 0) console.log(`   - ${issues.missingSectorId.length} pages missing sector ID`);
    if (issues.missingOrgName.length > 0) console.log(`   - ${issues.missingOrgName.length} pages missing organization name`);
    if (issues.missingSectorName.length > 0) console.log(`   - ${issues.missingSectorName.length} pages missing sector name`);
    if (issues.nullValues.length > 0) console.log(`   - ${issues.nullValues.length} pages with null values in key fields`);
    if (issues.duplicates.size > 0) console.log(`   - ${issues.duplicates.size} duplicate page name groups`);

    console.log('\n💡 RECOMMENDATION: Run cleanup to fix these issues');
  }

  return { allPages, issues };
}

// Run the analysis
comprehensiveEPCPAnalysis().catch(error => {
  console.error('❌ Analysis error:', error);
  process.exit(1);
});

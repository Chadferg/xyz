/**
 * Check what pages are in the Supabase pages table
 * This will help verify if all expected pages like Home, IT, Admin are present
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.log('Required: SUPABASE_URL/REACT_APP_SUPABASE_URL, SUPABASE_KEY/REACT_APP_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPagesInSupabase() {
  console.log('🔍 [CHECK] ========== CHECKING PAGES IN SUPABASE ==========');
  console.log('🔍 [CHECK] Supabase URL:', supabaseUrl);
  console.log('🔍 [CHECK] Timestamp:', new Date().toISOString());

  try {
    // Load all pages from Supabase
    const { data: pages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .order('page_name');

    if (pagesError) {
      console.error('❌ [CHECK] Error loading pages:', pagesError);
      return;
    }

    console.log(`\n📊 [CHECK] Total pages found: ${pages?.length || 0}`);

    if (!pages || pages.length === 0) {
      console.log('⚠️ [CHECK] No pages found in the database!');
      return;
    }

    // Check for specific expected pages
    const expectedPages = [
      'Home', 'home', '00100', 
      'Administration', 'admin', '00102',
      'Information Technology', 'IT', '02050',
      'Construction', '00300',
      'Commercial', '00200',
      'Contracts', '00400',
      'Pre-award', '00425',
      'Post-award', '00435',
      'Document Control', '00900'
    ];

    console.log('\n🔍 [CHECK] Looking for expected pages...');
    
    const foundPages = [];
    const missingPages = [];

    expectedPages.forEach(expected => {
      const found = pages.find(page => 
        page.page_name?.toLowerCase().includes(expected.toLowerCase()) ||
        page.display_name?.toLowerCase().includes(expected.toLowerCase()) ||
        page.page_path?.toLowerCase().includes(expected.toLowerCase()) ||
        page.page_id?.includes(expected)
      );
      
      if (found) {
        foundPages.push({ expected, found: found.page_name || found.display_name });
      } else {
        missingPages.push(expected);
      }
    });

    console.log('\n✅ [CHECK] Found expected pages:');
    foundPages.forEach(({ expected, found }) => {
      console.log(`   - ${expected} → ${found}`);
    });

    if (missingPages.length > 0) {
      console.log('\n❌ [CHECK] Missing expected pages:');
      missingPages.forEach(missing => {
        console.log(`   - ${missing}`);
      });
    }

    // Show all pages grouped by prefix
    console.log('\n📋 [CHECK] All pages grouped by prefix:');
    
    const pagesByPrefix = {};
    pages.forEach(page => {
      const prefix = page.page_prefix || page.page_name?.substring(0, 5) || 'unknown';
      if (!pagesByPrefix[prefix]) {
        pagesByPrefix[prefix] = [];
      }
      pagesByPrefix[prefix].push(page);
    });

    Object.keys(pagesByPrefix).sort().forEach(prefix => {
      console.log(`\n   ${prefix}:`);
      pagesByPrefix[prefix].forEach(page => {
        console.log(`     - ${page.page_name || page.display_name || 'Unnamed'} (ID: ${page.page_id || 'No ID'})`);
      });
    });

    // Show sample page structure
    console.log('\n📄 [CHECK] Sample page structure:');
    const samplePage = pages[0];
    console.log('   Sample page fields:', Object.keys(samplePage));
    console.log('   Sample page data:', {
      page_id: samplePage.page_id,
      page_name: samplePage.page_name,
      display_name: samplePage.display_name,
      page_path: samplePage.page_path,
      page_prefix: samplePage.page_prefix,
      parent_page_id: samplePage.parent_page_id
    });

    // Check for pages that might be linked to accordion sections
    console.log('\n🔗 [CHECK] Pages that might link to accordion sections:');
    const linkedPages = pages.filter(page => 
      page.page_prefix || 
      page.page_name?.match(/^\d{5}/) ||
      page.page_id?.match(/^\d{5}/)
    );
    
    console.log(`   Found ${linkedPages.length} pages with prefixes or numeric IDs`);
    linkedPages.slice(0, 10).forEach(page => {
      console.log(`     - ${page.page_name || page.display_name} (Prefix: ${page.page_prefix || 'None'}, ID: ${page.page_id})`);
    });

    if (linkedPages.length > 10) {
      console.log(`     ... and ${linkedPages.length - 10} more`);
    }

    console.log('\n🎯 [CHECK] ========== PAGES CHECK COMPLETE ==========');

  } catch (error) {
    console.error('💥 [CHECK] Critical error:', error);
  }
}

// Run the check
checkPagesInSupabase();

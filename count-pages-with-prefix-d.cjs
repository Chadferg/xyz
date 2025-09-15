const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function countPagesWithPrefixD() {
  console.log('Counting pages with prefix "D"...');

  try {
    // Query pages where page_prefix starts with 'D'
    const { data, error } = await supabase
      .from('pages')
      .select('page_id, page_prefix, page_name, sector_name')
      .ilike('page_prefix', 'D%'); // Case-insensitive like query for prefix starting with D

    if (error) {
      console.log('Error:', error.message);
      return;
    }

    console.log(`Found ${data.length} pages with prefix starting with "D"`);

    if (data.length > 0) {
      console.log('\nPages with prefix "D":');
      data.forEach(page => {
        console.log(`  - ${page.page_prefix}: ${page.page_name} (${page.sector_name})`);
      });
    }

    // Also count pages that have 'D' anywhere in prefix
    const { data: allData, error: allError } = await supabase
      .from('pages')
      .select('page_prefix');

    if (!allError && allData) {
      let dPageCount = 0;
      const dPages = [];

      allData.forEach(page => {
        if (page.page_prefix && page.page_prefix.toUpperCase().startsWith('D')) {
          dPageCount++;
          dPages.push(page.page_prefix);
        }
      });

      console.log(`\nVerification: Total pages in database: ${allData.length}`);
      console.log(`Pages with prefix starting with "D": ${dPageCount}`);

      if (dPages.length > 0) {
        // Show unique prefixes
        const uniquePrefixes = [...new Set(dPages)].sort();
        console.log(`Unique "D" prefixes: ${uniquePrefixes.join(', ')}`);
      }
    }

  } catch (e) {
    console.log('Error:', e.message);
  }
}

countPagesWithPrefixD();

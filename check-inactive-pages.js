import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Get all inactive pages
  const { data: inactivePages, error } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', false);
  
  if (!error && inactivePages && inactivePages.length > 0) {
    console.log('=== INACTIVE PAGES ===');
    inactivePages.forEach(page => {
      console.log(`  - ${page.page_prefix}: ${page.page_name} (ID: ${page.page_id})`);
    });
  } else {
    console.log('No inactive pages found or error:', error);
  }
});

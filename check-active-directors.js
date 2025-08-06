import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Get all active Directors pages
  const { data: activePages, error } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .or('page_prefix.like.%00876%,page_prefix.like.%0088%')
    .order('page_prefix, display_order');
  
  if (!error && activePages && activePages.length > 0) {
    console.log('=== ACTIVE DIRECTORS PAGES ===');
    activePages.forEach(page => {
      console.log(`  - ${page.page_prefix}: ${page.page_name} (parent: ${page.parent_page_id || 'NULL'})`);
    });
  } else {
    console.log('No active pages found or error:', error);
  }
});

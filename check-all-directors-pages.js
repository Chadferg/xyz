import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  const { data: pages, error } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .or('page_prefix.like.%00876%,page_prefix.like.%0088%');
  
  if (!error && pages) {
    console.log('=== ALL ACTIVE DIRECTORS PAGES ===');
    pages.forEach(page => {
      console.log(`  ${page.page_prefix}: ${page.page_name} (ID: ${page.page_id.substring(0,8)}..., parent: ${page.parent_page_id ? page.parent_page_id.substring(0,8) + '...' : 'NULL'})`);
    });
  }
});

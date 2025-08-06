import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  const { data: pages, error } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .or('page_prefix.like.%00800%,page_prefix.like.%00825%,page_prefix.like.%00835%,page_prefix.like.%00850%,page_prefix.like.%00860%,page_prefix.like.%00870%');
  
  if (!error && pages) {
    console.log('=== ALL ACTIVE DESIGN PAGES ===');
    pages.forEach(page => {
      console.log(`  ${page.page_prefix}: ${page.page_name} (ID: ${page.page_id.substring(0,8)}..., parent: ${page.parent_page_id ? page.parent_page_id.substring(0,8) + '...' : 'NULL'})`);
    });
  }
});

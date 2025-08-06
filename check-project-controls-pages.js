import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  const { data: pages, error } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .or('page_prefix.like.%00600%,page_prefix.like.%00601%,page_prefix.like.%00602%,page_prefix.like.%00603%,page_prefix.like.%00604%,page_prefix.like.%00605%');
  
  if (!error && pages) {
    console.log('=== ALL ACTIVE PROJECT CONTROLS PAGES ===');
    pages.forEach(page => {
      console.log(`  ${page.page_prefix}: ${page.page_name} (ID: ${page.page_id.substring(0,8)}..., parent: ${page.parent_page_id ? page.parent_page_id.substring(0,8) + '...' : 'NULL'})`);
    });
  }
});

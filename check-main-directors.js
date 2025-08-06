import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Get the main Directors page
  const { data: directorsPage, error } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00876')
    .is('parent_page_id', null);
  
  if (!error && directorsPage && directorsPage.length > 0) {
    console.log('=== MAIN DIRECTORS PAGE ===');
    console.log('Page ID:', directorsPage[0].page_id);
    console.log('Page Name:', directorsPage[0].page_name);
    console.log('Page Prefix:', directorsPage[0].page_prefix);
    console.log('Parent Page ID:', directorsPage[0].parent_page_id);
  } else {
    console.log('Directors page not found or error:', error);
  }
});

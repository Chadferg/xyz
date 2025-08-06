import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Get the fake parent page
  const { data: parentPage, error } = await supabase
    .from('pages')
    .select('*')
    .eq('page_id', '3b4cbf24-7909-4fcf-bac0-239c76427174');
  
  if (!error && parentPage && parentPage.length > 0) {
    console.log('=== FAKE PARENT PAGE DETAILS ===');
    console.log('Page ID:', parentPage[0].page_id);
    console.log('Page Name:', parentPage[0].page_name);
    console.log('Page Prefix:', parentPage[0].page_prefix);
    console.log('Is Active:', parentPage[0].is_active);
    console.log('Created At:', parentPage[0].created_at);
  } else {
    console.log('Parent page not found or error:', error);
  }
});

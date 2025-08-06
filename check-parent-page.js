import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Get the parent page
  const { data: parentPage, error } = await supabase
    .from('pages')
    .select('*')
    .eq('page_id', '469cb0cb-f939-4343-a692-e60064105e9d');
  
  if (!error && parentPage && parentPage.length > 0) {
    console.log('=== PARENT PAGE DETAILS ===');
    console.log(JSON.stringify(parentPage[0], null, 2));
  } else {
    console.log('Parent page not found or error:', error);
  }
});

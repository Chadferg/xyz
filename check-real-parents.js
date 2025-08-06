import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Get the real parent pages
  const realParentIds = [
    '469cb0cb-f939-4343-a692-e60064105e9d',
    '6d19306a-e578-46c4-9d26-80e1e5790ed0',
    '5417e85b-fa0f-4f12-98a4-eae8b8019bc5',
    '7df292e8-3122-4648-8e86-2b8caec73775',
    '248eada8-241a-4fca-ba69-b63bfe2f37e9',
    'f77b3d6b-0dd0-4f00-beb0-3d2446265204',
    '398a13d7-89f9-4641-8107-98faba97447f',
    'c2204ef9-e6de-4e18-822f-66785fb28a61'
  ];
  
  const { data: realParents, error } = await supabase
    .from('pages')
    .select('*')
    .in('page_id', realParentIds);
  
  if (!error && realParents && realParents.length > 0) {
    console.log('=== REAL PARENT PAGES ===');
    realParents.forEach(page => {
      console.log(`  - ${page.page_id}: ${page.page_name} (${page.page_prefix}) - Active: ${page.is_active}`);
    });
  } else {
    console.log('No real parents found or error:', error);
  }
});

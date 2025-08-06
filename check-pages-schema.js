import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  console.log('=== CHECKING PAGES TABLE SCHEMA ===\n');
  
  // Get a sample record to see the actual columns
  const { data: samplePage, error } = await supabase
    .from('pages')
    .select('*')
    .limit(1)
    .single();
  
  if (error) {
    console.error('Error fetching sample page:', error);
    return;
  }
  
  console.log('Available columns in pages table:');
  Object.keys(samplePage).forEach(column => {
    console.log(`  - ${column}: ${typeof samplePage[column]} (${samplePage[column]})`);
  });
});

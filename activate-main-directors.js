import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Activate the main Directors page
  const directorsPageId = '3b4cbf24-7909-4fcf-bac0-239c76427174';
  
  console.log('🔧 Activating main Directors page...');
  
  const { error: updateError } = await supabase
    .from('pages')
    .update({ is_active: true })
    .eq('page_id', directorsPageId);
  
  if (updateError) {
    console.error('❌ Error activating Directors page:', updateError);
    return;
  }
  
  console.log('✅ Main Directors page activated');
  
  // Verify the change
  const { data: verifiedPage, error: verifyError } = await supabase
    .from('pages')
    .select('page_id, page_name, page_prefix, is_active')
    .eq('page_id', directorsPageId);
  
  if (!verifyError && verifiedPage && verifiedPage.length > 0) {
    console.log('\n📋 Verification:');
    console.log(`  Page ID: ${verifiedPage[0].page_id}`);
    console.log(`  Page Name: ${verifiedPage[0].page_name}`);
    console.log(`  Page Prefix: ${verifiedPage[0].page_prefix}`);
    console.log(`  Is Active: ${verifiedPage[0].is_active}`);
  }
  
  console.log('\n📋 Next steps:');
  console.log('1. Restart the development servers');
  console.log('2. Test the accordion to verify the Directors section structure');
});

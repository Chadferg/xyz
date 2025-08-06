const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

async function createCommercialSection() {
  console.log('========== CREATING COMMERCIAL SECTION (00250) ==========\n');

  try {
    // Get organization and sector info from a working section (like Landscaping)
    const { data: landscapingData, error: landscapingError } = await supabase
      .from('pages')
      .select('organization_id, sector_id, organisation_name, sector_name')
      .eq('page_prefix', '03000')
      .is('parent_page_id', null)
      .single();

    if (landscapingError) {
      console.error('Error getting reference data:', landscapingError);
      return;
    }

    console.log(`Using organization: ${landscapingData.organization_id} and sector: ${landscapingData.sector_id}`);

    // Create the main Commercial section
    const { data: mainSection, error: mainError } = await supabase
      .from('pages')
      .insert({
        page_prefix: '00250',
        page_name: 'Commercial',
        page_slug: 'commercial',
        organisation_name: landscapingData.organisation_name,
        organization_id: landscapingData.organization_id,
        sector_name: landscapingData.sector_name,
        sector_id: landscapingData.sector_id,
        parent_page_id: null, // This is a main section
        is_active: true,
        display_order: 250,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (mainError) {
      console.error('Error creating main section:', mainError);
      return;
    }

    console.log(`✅ Created main Commercial section with ID: ${mainSection.page_id}`);

    // Add the main page direct link (00250 - Commercial as child of itself)
    const { error: mainLinkError } = await supabase
      .from('pages')
      .insert({
        page_prefix: '00250',
        page_name: 'Commercial',
        page_slug: 'commercial',
        organisation_name: landscapingData.organisation_name,
        organization_id: landscapingData.organization_id,
        sector_name: landscapingData.sector_name,
        sector_id: landscapingData.sector_id,
        parent_page_id: mainSection.page_id, // Child of the main section
        is_active: true,
        display_order: 1, // First in display order (main page link first)
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

    if (mainLinkError) {
      console.error('Error creating main page link:', mainLinkError);
      return;
    }

    console.log('✅ Added main page direct link for Commercial');

    // Add standard "All Documents" link
    const { error: allDocsError } = await supabase
      .from('pages')
      .insert({
        page_prefix: '00200',
        page_name: 'All Documents',
        page_slug: 'all-documents',
        organisation_name: landscapingData.organisation_name,
        organization_id: landscapingData.organization_id,
        sector_name: landscapingData.sector_name,
        sector_id: landscapingData.sector_id,
        parent_page_id: mainSection.page_id, // Child of Commercial section
        is_active: true,
        display_order: 200, // Second in display order
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

    if (allDocsError) {
      console.error('Error creating All Documents link:', allDocsError);
      return;
    }

    console.log('✅ Added All Documents standard link');

    // Add standard "Email Management" link
    const { error: emailError } = await supabase
      .from('pages')
      .insert({
        page_prefix: '03010',
        page_name: 'Email Management',
        page_slug: 'email-management',
        organisation_name: landscapingData.organisation_name,
        organization_id: landscapingData.organization_id,
        sector_name: landscapingData.sector_name,
        sector_id: landscapingData.sector_id,
        parent_page_id: mainSection.page_id, // Child of Commercial section
        is_active: true,
        display_order: 3010, // Third in display order
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

    if (emailError) {
      console.error('Error creating Email Management link:', emailError);
      return;
    }

    console.log('✅ Added Email Management standard link');

    console.log('\n========== COMMERCIAL SECTION CREATION COMPLETED ==========');
    console.log('Commercial section now has proper accordion hierarchy:');
    console.log('  1. 00250 - Commercial (main page direct link)');
    console.log('  2. 00200 - All Documents (standard link)');
    console.log('  3. 03010 - Email Management (standard link)');
    console.log('\nThis resolves the 00200 conflict and matches Landscaping structure!');

    // Verification
    const { data: verification, error: verifyError } = await supabase
      .from('pages')
      .select('page_prefix, page_name, display_order')
      .eq('parent_page_id', mainSection.page_id)
      .order('display_order');

    if (!verifyError && verification) {
      console.log('\n📊 VERIFICATION - Commercial section children:');
      verification.forEach((child, i) => {
        console.log(`  ${i + 1}. ${child.page_prefix} - ${child.page_name} (order: ${child.display_order})`);
      });
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

createCommercialSection();

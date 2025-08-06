const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function populateDocumentTypesForEPCM() {
  console.log('Starting document types population for EPCM organization...');
  
  // Initialize Supabase client
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
  );

  try {
    // First, let's check what organizations exist
    console.log('Checking existing organizations...');
    const { data: orgs, error: orgsError } = await supabase
      .from('organisations')
      .select('id, name');
    
    if (orgsError) {
      console.error('Error fetching organizations:', orgsError);
      return;
    }
    
    console.log('Found organizations:', orgs);
    
    // Find the EPCM organization
    const epcmOrg = orgs.find(org => org.name === 'Organisations - EPCM');
    if (!epcmOrg) {
      console.error('EPCM organization not found!');
      return;
    }
    
    console.log('Found EPCM organization:', epcmOrg);
    
    // Check if document types already exist for this organization
    console.log('Checking existing document types for EPCM...');
    const { data: existingTypes, error: existingError } = await supabase
      .from('document_types_by_discipline')
      .select('*')
      .eq('discipline_code', '00435')
      .eq('organization_id', epcmOrg.id);
    
    if (existingError) {
      console.error('Error checking existing document types:', existingError);
      return;
    }
    
    console.log('Existing document types for EPCM:', existingTypes);
    
    if (existingTypes && existingTypes.length > 0) {
      console.log('Document types already exist for EPCM organization. Skipping...');
      return;
    }
    
    // Create document types for the EPCM organization
    console.log('Creating document types for EPCM organization...');
    
    const documentTypes = [
      {
        discipline_code: '00435',
        discipline_name: 'Contracts',
        document_type_code: 'CONTRACT',
        document_type: 'Contract',
        numbering_pattern: '[discipline]-[year]-[type]-[seq]',
        numbering_explanation: 'Standard contract numbering format',
        organization_id: epcmOrg.id,
        company_id: null, // Global for this organization
        auto_increment_start: 1,
        auto_increment_current: 1,
        is_active: true
      },
      {
        discipline_code: '00435',
        discipline_name: 'Contracts',
        document_type_code: 'AMENDMENT',
        document_type: 'Amendment',
        numbering_pattern: '[discipline]-[year]-AMEND-[seq]',
        numbering_explanation: 'Amendment document numbering format',
        organization_id: epcmOrg.id,
        company_id: null, // Global for this organization
        auto_increment_start: 1,
        auto_increment_current: 1,
        is_active: true
      },
      {
        discipline_code: '00435',
        discipline_name: 'Contracts',
        document_type_code: 'VARIATION',
        document_type: 'Variation Order',
        numbering_pattern: '[discipline]-[year]-VAR-[seq]',
        numbering_explanation: 'Variation order numbering format',
        organization_id: epcmOrg.id,
        company_id: null, // Global for this organization
        auto_increment_start: 1,
        auto_increment_current: 1,
        is_active: true
      },
      {
        discipline_code: '00435',
        discipline_name: 'Contracts',
        document_type_code: 'AGREEMENT',
        document_type: 'Service Agreement',
        numbering_pattern: '[discipline]-[year]-AGREE-[seq]',
        numbering_explanation: 'Service agreement numbering format',
        organization_id: epcmOrg.id,
        company_id: null, // Global for this organization
        auto_increment_start: 1,
        auto_increment_current: 1,
        is_active: true
      }
    ];
    
    // Insert document types
    const { data: insertedTypes, error: insertError } = await supabase
      .from('document_types_by_discipline')
      .insert(documentTypes)
      .select();
    
    if (insertError) {
      console.error('Error inserting document types:', insertError);
      return;
    }
    
    console.log('Successfully created document types:', insertedTypes);
    console.log(`Created ${insertedTypes.length} document types for EPCM organization.`);
    
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

// Run the script
populateDocumentTypesForEPCM()
  .then(() => {
    console.log('Script completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  });

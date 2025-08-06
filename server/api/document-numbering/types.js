import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  console.log('=== [types.js] API Request START ===');
  console.log('[types.js] Request method:', req.method);
  console.log('[types.js] Request URL:', req.url);
  console.log('[types.js] Request query:', req.query);
  
  // Validate request method
  if (req.method !== 'GET') {
    console.log('[types.js] ERROR: Invalid method:', req.method);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Extract query parameters
  const { discipline_code, organization_id, company_id } = req.query;
  console.log('[types.js] Extracted parameters:');
  console.log('  - discipline_code:', discipline_code);
  console.log('  - organization_id:', organization_id);
  console.log('  - company_id:', company_id);

  // Validate required parameters - now prioritize organization_id over company_id
  if (!discipline_code) {
    console.log('[types.js] ERROR: Missing required parameter: discipline_code');
    return res.status(400).json({ 
      error: 'Missing required parameter: discipline_code'
    });
  }
  
  // Check if we have either organization_id or company_id
  if (!organization_id && !company_id) {
    console.log('[types.js] ERROR: Missing required parameters');
    console.log('  - organization_id present:', !!organization_id);
    console.log('  - company_id present:', !!company_id);
    return res.status(400).json({ 
      error: 'Missing required parameters: either organization_id or company_id must be provided'
    });
  }
  
  // Prioritize organization_id over company_id for the new organization-first approach
  let effectiveOrganizationId = organization_id;
  let effectiveCompanyId = company_id;
  
  console.log('[types.js] ID resolution (organization-first approach):');
  console.log('  - Provided organization_id:', organization_id);
  console.log('  - Provided company_id:', company_id);
  
  // If no organization_id but we have company_id, use company_id as organization_id for backward compatibility
  if (!effectiveOrganizationId && effectiveCompanyId) {
    console.log('[types.js] No organization_id provided, using company_id as organization_id for backward compatibility');
    effectiveOrganizationId = effectiveCompanyId;
  }
  
  console.log('[types.js] Final effective IDs:');
  console.log('  - effectiveOrganizationId:', effectiveOrganizationId);
  console.log('  - effectiveCompanyId:', effectiveCompanyId);

  try {
    // Initialize Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    console.log('[types.js] Supabase client initialized');
    console.log('[types.js] Fetching document types for:', { 
      discipline_code, 
      effectiveOrganizationId,
      effectiveCompanyId
    });
    
    // First try to get organization-specific document types using the effective organization ID
    console.log('[types.js] Executing organization-specific query...');
    console.log('[types.js] Query filters:');
    console.log('  - discipline_code =', discipline_code);
    console.log('  - organization_id =', effectiveOrganizationId);
    
    let { data, error } = await supabase
      .from('document_types_by_discipline')
      .select(`
        id,
        document_type_code,
        document_type,
        numbering_pattern,
        numbering_explanation,
        discipline_code,
        company_id,
        organization_id
      `)
      .eq('discipline_code', discipline_code)
      .eq('organization_id', effectiveOrganizationId);

    console.log('[types.js] Organization-specific query results:');
    console.log('  - Data count:', data?.length || 0);
    console.log('  - Error:', error);
    console.log('  - Raw data:', JSON.stringify(data, null, 2));
    
    if (error) {
      console.log('[types.js] ERROR in organization-specific query:', error);
      throw error;
    }

    // If we found organization-specific records, use them regardless of company_id
    // This allows organization-level document types to work even if they have a company_id set
    if (data && data.length > 0) {
      console.log('[types.js] Found organization-specific document types, using them');
    } else {
      // If no organization-specific records found, try with company_id if we have one
      if (effectiveCompanyId && effectiveCompanyId !== effectiveOrganizationId) {
        console.log('[types.js] No organization-specific records found, trying company-specific records...');
        console.log('[types.js] Company-specific query filters:');
        console.log('  - discipline_code =', discipline_code);
        console.log('  - company_id =', effectiveCompanyId);
        
        const { data: companyData, error: companyError } = await supabase
          .from('document_types_by_discipline')
          .select(`
            id,
            document_type_code,
            document_type,
            numbering_pattern,
            numbering_explanation,
            discipline_code,
            company_id,
            organization_id
          `)
          .eq('discipline_code', discipline_code)
          .eq('company_id', effectiveCompanyId);

        console.log('[types.js] Company-specific query results:');
        console.log('  - Data count:', companyData?.length || 0);
        console.log('  - Error:', companyError);
        console.log('  - Raw data:', JSON.stringify(companyData, null, 2));
        
        if (companyError) {
          console.log('[types.js] ERROR in company-specific query:', companyError);
          throw companyError;
        }
        
        data = companyData;
      }
    }

    // If still no records found, fall back to global records (both company_id and organization_id = null)
    if (!data || data.length === 0) {
      console.log('[types.js] No specific records found, trying global records...');
      console.log('[types.js] Global query filters:');
      console.log('  - discipline_code =', discipline_code);
      console.log('  - company_id is null');
      console.log('  - organization_id is null');
      
      const { data: globalData, error: globalError } = await supabase
        .from('document_types_by_discipline')
        .select(`
          id,
          document_type_code,
          document_type,
          numbering_pattern,
          numbering_explanation,
          discipline_code,
          company_id,
          organization_id
        `)
        .eq('discipline_code', discipline_code)
        .is('company_id', null)
        .is('organization_id', null);

      console.log('[types.js] Global query results:');
      console.log('  - Data count:', globalData?.length || 0);
      console.log('  - Error:', globalError);
      console.log('  - Raw data:', JSON.stringify(globalData, null, 2));
      
      if (globalError) {
        console.log('[types.js] ERROR in global query:', globalError);
        throw globalError;
      }
      
      data = globalData;
    }

    // Format the response
    const formattedData = data.map(item => ({
      document_type_code: item.document_type_code,
      document_type: item.document_type,
      description: item.numbering_explanation,
      numbering_pattern: item.numbering_pattern
    }));

    console.log('[types.js] Final formatted response:');
    console.log('  - Count:', formattedData.length);
    console.log('  - Data:', JSON.stringify(formattedData, null, 2));
    console.log('=== [types.js] API Request SUCCESS ===');

    // Return formatted response
    return res.status(200).json({
      data: formattedData
    });

  } catch (error) {
    console.error('[types.js] ERROR: Exception caught:', error);
    console.error('[types.js] Error message:', error.message);
    console.error('[types.js] Error stack:', error.stack);
    console.log('=== [types.js] API Request FAILED ===');
    
    return res.status(500).json({ 
      error: 'Failed to fetch document types',
      details: error.message 
    });
  }
}

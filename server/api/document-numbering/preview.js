import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { 
    discipline_code,
    document_type,
    organization_id,
    company_id,
    context
  } = req.query;

  // Validate required parameters - now prioritize organization_id over company_id
  if (!discipline_code || !document_type) {
    return res.status(400).json({
      error: 'discipline_code and document_type are required'
    });
  }
  
  // Check if we have either organization_id or company_id
  if (!organization_id && !company_id) {
    return res.status(400).json({
      error: 'Either organization_id or company_id must be provided'
    });
  }

  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    // Prioritize organization_id over company_id for the new organization-first approach
    let effectiveOrganizationId = organization_id;
    let effectiveCompanyId = company_id;
    
    console.log('[Preview API] ID resolution (organization-first approach):');
    console.log('  - Provided organization_id:', organization_id);
    console.log('  - Provided company_id:', company_id);
    
    // If no organization_id but we have company_id, use company_id as organization_id for backward compatibility
    if (!effectiveOrganizationId && effectiveCompanyId) {
      console.log('[Preview API] No organization_id provided, using company_id as organization_id for backward compatibility');
      effectiveOrganizationId = effectiveCompanyId;
    }
    
    console.log('[Preview API] Final effective IDs:');
    console.log('  - effectiveOrganizationId:', effectiveOrganizationId);
    console.log('  - effectiveCompanyId:', effectiveCompanyId);

    console.log('[Preview API] Looking for document type configuration:', {
      discipline_code,
      document_type,
      effectiveOrganizationId,
      effectiveCompanyId
    });

    // First try to get organization-specific document types using the effective organization ID
    console.log('[Preview API] Executing organization-specific query...');
    let { data: docType, error: docError } = await supabase
      .from('document_types_by_discipline')
      .select('*')
      .eq('discipline_code', discipline_code)
      .eq('document_type', document_type)
      .eq('organization_id', effectiveOrganizationId)
      .eq('is_active', true)
      .single();

    console.log('[Preview API] Organization-specific query results:', { found: !!docType, error: docError });

    // If no organization-specific record found, try with company_id if we have one
    if ((!docType || docError) && effectiveCompanyId && effectiveCompanyId !== effectiveOrganizationId) {
      console.log('[Preview API] No organization-specific record found, trying company-specific records...');
      const { data: companyDocType, error: companyError } = await supabase
        .from('document_types_by_discipline')
        .select('*')
        .eq('discipline_code', discipline_code)
        .eq('document_type', document_type)
        .eq('company_id', effectiveCompanyId)
        .eq('is_active', true)
        .single();

      console.log('[Preview API] Company-specific query results:', { found: !!companyDocType, error: companyError });
      
      if (companyDocType && !companyError) {
        docType = companyDocType;
        docError = companyError;
      }
    }

    // If still no record found, try global records (both company_id and organization_id = null)
    if (!docType || docError) {
      console.log('[Preview API] No specific records found, trying global records...');
      const { data: globalDocType, error: globalError } = await supabase
        .from('document_types_by_discipline')
        .select('*')
        .eq('discipline_code', discipline_code)
        .eq('document_type', document_type)
        .is('company_id', null)
        .is('organization_id', null)
        .eq('is_active', true)
        .single();

      console.log('[Preview API] Global query results:', { found: !!globalDocType, error: globalError });
      
      if (globalDocType && !globalError) {
        docType = globalDocType;
        docError = globalError;
      }
    }

    if (docError) {
      console.error('[Preview API] Error fetching document type:', docError);
      throw docError;
    }

    if (!docType) {
      console.error('[Preview API] Document type configuration not found');
      return res.status(404).json({ 
        error: 'Document type configuration not found'
      });
    }

    console.log('[Preview API] Found document type:', docType);

    // Get or create sequence for this document type
    const sequenceKey = `${docType.document_type_code}-${discipline_code}-${company_id}`;
    
    let { data: sequence, error: seqError } = await supabase
      .from('document_numbering_sequences')
      .select('*')
      .eq('document_type_id', docType.id)
      .eq('sequence_key', sequenceKey)
      .single();

    if (seqError && seqError.code === 'PGRST116') {
      // Sequence doesn't exist, create it
      console.log('[Preview API] Creating new sequence for:', sequenceKey);
      
      const { data: newSequence, error: createError } = await supabase
        .from('document_numbering_sequences')
        .insert({
          document_type_id: docType.id,
          sequence_key: sequenceKey,
          current_number: docType.auto_increment_current || 1
        })
        .select()
        .single();

      if (createError) {
        console.error('[Preview API] Error creating sequence:', createError);
        throw createError;
      }

      sequence = newSequence;
    } else if (seqError) {
      console.error('[Preview API] Error fetching sequence:', seqError);
      throw seqError;
    }

    console.log('[Preview API] Using sequence:', sequence);

    // Parse context if provided
    let contextObj = {};
    if (context) {
      try {
        contextObj = JSON.parse(context);
      } catch (e) {
        console.warn('[Preview API] Invalid context JSON:', context);
      }
    }

    // Generate preview number using the pattern
    let previewNumber = docType.numbering_pattern;
    
    // Replace pattern variables
    previewNumber = previewNumber.replace('{doc_type_code}', docType.document_type_code);
    previewNumber = previewNumber.replace('{discipline_code}', discipline_code);
    previewNumber = previewNumber.replace('{sequence:03d}', sequence.current_number.toString().padStart(3, '0'));
    previewNumber = previewNumber.replace('{sequence}', sequence.current_number.toString());
    
    // Replace context variables if provided
    if (contextObj.package_no) {
      previewNumber = previewNumber.replace('{package_no}', contextObj.package_no);
    }
    if (contextObj.contract_no) {
      previewNumber = previewNumber.replace('{contract_no}', contextObj.contract_no);
    }

    console.log('[Preview API] Generated preview number:', previewNumber);

    return res.status(200).json({
      preview_number: previewNumber,
      document_type: docType,
      current_sequence: sequence.current_number,
      pattern_used: docType.numbering_pattern,
      explanation: docType.numbering_explanation
    });

  } catch (error) {
    console.error('[Preview API] Error generating document number preview:', error);
    return res.status(500).json({
      error: 'Document type configuration not found',
      details: error.message
    });
  }
}

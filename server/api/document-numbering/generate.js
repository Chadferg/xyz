import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { 
    discipline_code,
    document_type,
    organization_id,
    company_id,
    context = {}
  } = req.body;

  // Validate required parameters - prioritize organization_id over company_id
  if (!discipline_code || !document_type || (!organization_id && !company_id)) {
    return res.status(400).json({
      error: 'discipline_code, document_type and either organization_id or company_id are required'
    });
  }

  // Use organization_id if provided, otherwise fall back to company_id
  const effectiveOrgId = organization_id || company_id;

  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    console.log('[Generate API] Looking for document type configuration:', {
      discipline_code,
      document_type,
      organization_id,
      company_id,
      effectiveOrgId
    });

    // Get the document type configuration using organization-first approach
    let docType = null;
    let docError = null;

    // First try with organization_id
    if (effectiveOrgId) {
      const { data, error } = await supabase
        .from('document_types_by_discipline')
        .select('*')
        .eq('discipline_code', discipline_code)
        .eq('document_type', document_type)
        .eq('organization_id', effectiveOrgId)
        .eq('is_active', true)
        .single();
      
      if (!error && data) {
        docType = data;
        console.log('[Generate API] Found document type by organization_id:', docType);
      } else if (error.code !== 'PGRST116') {
        // If it's not a "not found" error, log it
        console.log('[Generate API] Error querying by organization_id:', error);
      }
    }

    // If not found by organization_id, try with company_id (for backward compatibility)
    if (!docType && company_id && company_id !== organization_id) {
      const { data, error } = await supabase
        .from('document_types_by_discipline')
        .select('*')
        .eq('discipline_code', discipline_code)
        .eq('document_type', document_type)
        .eq('company_id', company_id)
        .eq('is_active', true)
        .single();
      
      if (!error && data) {
        docType = data;
        console.log('[Generate API] Found document type by company_id:', docType);
      } else {
        docError = error;
      }
    }

    if (docError) {
      console.error('[Generate API] Error fetching document type:', docError);
      throw docError;
    }

    if (!docType) {
      console.error('[Generate API] Document type configuration not found');
      return res.status(404).json({ 
        error: 'Document type configuration not found'
      });
    }

    console.log('[Generate API] Found document type:', docType);

    // Get or create sequence for this document type
    const sequenceKey = `${docType.document_type_code}-${discipline_code}-${effectiveOrgId}`;
    
    let { data: sequence, error: seqError } = await supabase
      .from('document_numbering_sequences')
      .select('*')
      .eq('document_type_id', docType.id)
      .eq('sequence_key', sequenceKey)
      .single();

    if (seqError && seqError.code === 'PGRST116') {
      // Sequence doesn't exist, create it
      console.log('[Generate API] Creating new sequence for:', sequenceKey);
      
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
        console.error('[Generate API] Error creating sequence:', createError);
        throw createError;
      }

      sequence = newSequence;
    } else if (seqError) {
      console.error('[Generate API] Error fetching sequence:', seqError);
      throw seqError;
    }

    console.log('[Generate API] Using sequence:', sequence);

    // Generate document number using the pattern
    let documentNumber = docType.numbering_pattern;
    
    // Replace pattern variables
    documentNumber = documentNumber.replace(/{DISCIPLINE_CODE}/g, discipline_code);
    documentNumber = documentNumber.replace(/{DOCUMENT_TYPE_CODE}/g, docType.document_type_code);
    documentNumber = documentNumber.replace(/{AUTO_INCREMENT:4}/g, sequence.current_number.toString().padStart(4, '0'));
    documentNumber = documentNumber.replace(/{AUTO_INCREMENT:3}/g, sequence.current_number.toString().padStart(3, '0'));
    documentNumber = documentNumber.replace(/{AUTO_INCREMENT}/g, sequence.current_number.toString());
    
    // For company code, we need to get the organization's company code
    // For now, let's use a default company code for EPCM
    const companyCode = 'EPCM'; // This should ideally come from the organization data
    documentNumber = documentNumber.replace(/{COMPANY_CODE}/g, companyCode);
    
    // Legacy pattern support
    documentNumber = documentNumber.replace('{doc_type_code}', docType.document_type_code);
    documentNumber = documentNumber.replace('{discipline_code}', discipline_code);
    documentNumber = documentNumber.replace('{sequence:03d}', sequence.current_number.toString().padStart(3, '0'));
    documentNumber = documentNumber.replace('{sequence}', sequence.current_number.toString());
    
    // Replace context variables if provided
    if (context.package_no) {
      documentNumber = documentNumber.replace('{package_no}', context.package_no);
    }
    if (context.contract_no) {
      documentNumber = documentNumber.replace('{contract_no}', context.contract_no);
    }

    console.log('[Generate API] Generated document number:', documentNumber);

    // Update the sequence to increment for next use
    const { error: updateError } = await supabase
      .from('document_numbering_sequences')
      .update({ 
        current_number: sequence.current_number + 1,
        last_generated_at: new Date().toISOString()
      })
      .eq('id', sequence.id);

    if (updateError) {
      console.error('[Generate API] Error updating sequence:', updateError);
      throw updateError;
    }

    console.log('[Generate API] Updated sequence to:', sequence.current_number + 1);

    return res.status(200).json({
      document_number: documentNumber,
      document_type_id: docType.id,
      sequence_id: sequence.id,
      current_sequence: sequence.current_number,
      next_sequence_value: sequence.current_number + 1,
      pattern_used: docType.numbering_pattern
    });

  } catch (error) {
    console.error('[Generate API] Error generating document number:', error);
    return res.status(500).json({
      error: 'Failed to generate document number',
      details: error.message
    });
  }
}

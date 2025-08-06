import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Get document types for a discipline and organization
 */
export const getDocumentTypes = async (req, res) => {
  try {
    const { discipline_code, organization_id, company_id } = req.query;

    const { data, error } = await supabase
      .from('document_types')
      .select('*')
      .eq('discipline_code', discipline_code)
      .eq('organization_id', organization_id || company_id);

    if (error) throw error;

    res.json({ data });
  } catch (error) {
    console.error('Error fetching document types:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Generate a document number
 */
export const generateDocumentNumber = async (req, res) => {
  try {
    const { discipline_code, document_type, organization_id, company_id, context } = req.body;

    // Call database function to generate number
    const { data, error } = await supabase.rpc('generate_document_number', {
      p_discipline_code: discipline_code,
      p_document_type: document_type,
      p_organization_id: organization_id || company_id,
      p_context: context || {}
    });

    if (error) throw error;

    res.json({ document_number: data });
  } catch (error) {
    console.error('Error generating document number:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Preview a document number without generating
 */
export const previewDocumentNumber = async (req, res) => {
  try {
    const { discipline_code, document_type, organization_id, company_id, context } = req.query;

    // Call database function in preview mode
    const { data, error } = await supabase.rpc('preview_document_number', {
      p_discipline_code: discipline_code,
      p_document_type: document_type,
      p_organization_id: organization_id || company_id,
      p_context: context ? JSON.parse(context) : {}
    });

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error previewing document number:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get numbering methodologies
 */
export const getMethodologies = async (req, res) => {
  try {
    const { organization_id, company_id } = req.query;

    const { data, error } = await supabase
      .from('numbering_methodologies')
      .select('*')
      .eq('organization_id', organization_id || company_id);

    if (error) throw error;

    res.json({ data });
  } catch (error) {
    console.error('Error fetching methodologies:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Create a document type
 */
export const createDocumentType = async (req, res) => {
  try {
    const docType = {
      ...req.body,
      id: uuidv4(),
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('document_types')
      .insert(docType)
      .select();

    if (error) throw error;

    res.json({ data: data[0] });
  } catch (error) {
    console.error('Error creating document type:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Update a document type
 */
export const updateDocumentType = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('document_types')
      .update(req.body)
      .eq('id', id)
      .select();

    if (error) throw error;

    res.json({ data: data[0] });
  } catch (error) {
    console.error('Error updating document type:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get numbering patterns
 */
export const getPatterns = async (req, res) => {
  try {
    const { organization_id, company_id } = req.query;

    const { data, error } = await supabase
      .from('numbering_patterns')
      .select('*')
      .eq('organization_id', organization_id || company_id);

    if (error) throw error;

    res.json({ data });
  } catch (error) {
    console.error('Error fetching patterns:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get a specific pattern
 */
export const getPattern = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('numbering_patterns')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    res.json({ data });
  } catch (error) {
    console.error('Error fetching pattern:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Save a numbering pattern
 */
export const savePattern = async (req, res) => {
  try {
    const pattern = {
      ...req.body,
      id: req.body.id || uuidv4(),
      created_at: req.body.created_at || new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('numbering_patterns')
      .upsert(pattern)
      .select();

    if (error) throw error;

    res.json({ data: data[0] });
  } catch (error) {
    console.error('Error saving pattern:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Preview a numbering pattern
 */
export const previewPattern = async (req, res) => {
  try {
    // Implement pattern preview logic here
    // This would typically validate the pattern and return sample numbers
    res.json({ 
      data: {
        samples: [
          "DOC-2023-001",
          "DOC-2023-002", 
          "DOC-2023-003"
        ],
        valid: true
      }
    });
  } catch (error) {
    console.error('Error previewing pattern:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get available numbering components
 */
export const getNumberingComponents = async (req, res) => {
  try {
    // Return static list of supported components
    res.json({
      components: [
        { name: 'year', description: 'Current year (YYYY)' },
        { name: 'month', description: 'Current month (MM)' },
        { name: 'day', description: 'Current day (DD)' },
        { name: 'discipline', description: 'Discipline code' },
        { name: 'doc_type', description: 'Document type code' },
        { name: 'org_code', description: 'Organization code' },
        { name: 'sequence', description: 'Auto-incrementing number' },
        { name: 'contract', description: 'Contract number' },
        { name: 'package', description: 'Package number' }
      ]
    });
  } catch (error) {
    console.error('Error fetching components:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get numbering configuration
 */
export const getNumberingConfig = async (req, res) => {
  try {
    const { organization_id } = req.query;
    const { data, error } = await supabase
      .from('numbering_config')
      .select('*')
      .eq('organization_id', organization_id)
      .single();

    if (error) throw error;

    res.json(data || {});
  } catch (error) {
    console.error('Error fetching numbering config:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Save numbering configuration
 */
export const saveNumberingConfig = async (req, res) => {
  try {
    const { organization_id, ...config } = req.body;
    const { data, error } = await supabase
      .from('numbering_config')
      .upsert({ organization_id, config })
      .select();

    if (error) throw error;

    res.json(data[0]);
  } catch (error) {
    console.error('Error saving numbering config:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Register a temporary upload
 */
export const registerTemporaryUpload = async (req, res) => {
  try {
    const upload = {
      id: uuidv4(),
      ...req.body,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
    };

    const { data, error } = await supabase
      .from('temporary_uploads')
      .insert(upload)
      .select();

    if (error) throw error;

    res.json({ data: data[0] });
  } catch (error) {
    console.error('Error registering upload:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get temporary uploads
 */
export const getTemporaryUploads = async (req, res) => {
  try {
    const { user_id, organization_id, company_id } = req.query;
    
    let query = supabase
      .from('temporary_uploads')
      .select('*')
      .eq('user_id', user_id);

    if (organization_id) query = query.eq('organization_id', organization_id);
    if (company_id) query = query.eq('company_id', company_id);

    const { data, error } = await query;

    if (error) throw error;

    res.json({ data });
  } catch (error) {
    console.error('Error fetching uploads:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Cleanup expired uploads
 */
export const cleanupExpiredUploads = async (req, res) => {
  try {
    const { error } = await supabase
      .from('temporary_uploads')
      .delete()
      .lt('expires_at', new Date().toISOString());

    if (error) throw error;

    res.json({ success: true });
  } catch (error) {
    console.error('Error cleaning uploads:', error);
    res.status(500).json({ error: error.message });
  }
};

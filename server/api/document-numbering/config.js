import express from 'express';
import { getSupabaseClient } from '../../src/utils/supabaseClient.js';

const router = express.Router();

// Initialize Supabase client
const supabase = getSupabaseClient();

// Available numbering components
const AVAILABLE_COMPONENTS = [
  'company_name',
  'company_code',
  'organization_name',
  'organization_code',
  'project_name',
  'project_code',
  'project_phase',
  'variable_name',
  'discipline_abbreviation',
  'discipline_code',
  'document_name',
  'document_abbreviation',
  'auto_increment_number'
];

/**
 * GET /api/document-numbering/config
 * Get document numbering configuration for an organization
 */
router.get('/', async (req, res) => {
  try {
    const { organization_id } = req.query;

    if (!organization_id) {
      return res.status(400).json({
        error: 'Missing required parameter: organization_id'
      });
    }

    const { data, error } = await supabase
      .from('document_numbering_configs')
      .select('*')
      .eq('organization_id', organization_id)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    // Return default config if none exists
    if (!data) {
      return res.json({
        components: ['company_code', 'discipline_code', 'document_abbreviation', 'auto_increment_number'],
        separators: ['-', '-', '-'],
        organization_id
      });
    }

    res.json(data);
  } catch (error) {
    console.error('Error getting document numbering config:', error);
    res.status(500).json({ 
      error: 'Failed to get document numbering config',
      details: error.message 
    });
  }
});

/**
 * POST /api/document-numbering/config
 * Save document numbering configuration
 */
router.post('/', async (req, res) => {
  try {
    const { organization_id, components, separators } = req.body;

    if (!organization_id || !components || !separators) {
      return res.status(400).json({
        error: 'Missing required parameters: organization_id, components, separators'
      });
    }

    // Validate components
    if (components.length - 1 !== separators.length) {
      return res.status(400).json({
        error: 'Number of separators must be one less than number of components'
      });
    }

    const { data, error } = await supabase
      .from('document_numbering_configs')
      .upsert({
        organization_id,
        components,
        separators,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error saving document numbering config:', error);
    res.status(500).json({ 
      error: 'Failed to save document numbering config',
      details: error.message 
    });
  }
});

/**
 * GET /api/document-numbering/config/components
 * Get available numbering components
 */
router.get('/components', (req, res) => {
  res.json({
    components: AVAILABLE_COMPONENTS
  });
});

export default router;

import express from 'express';
import { getSupabaseClient } from '../utils/supabaseClient.js';

const router = express.Router();

// Get all modal configurations
router.get('/', async (req, res) => {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('modal_configurations')
      .select('*')
      .order('display_name');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching modal configurations:', error);
    res.status(500).json({ error: 'Failed to fetch modal configurations' });
  }
});

// Get modal configuration by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('modal_configurations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching modal configuration:', error);
    res.status(500).json({ error: 'Failed to fetch modal configuration' });
  }
});

// Get modal configurations by page
router.get('/page/:pageId', async (req, res) => {
  try {
    const { pageId } = req.params;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('modal_configurations')
      .select('*')
      .eq('page_id', pageId)
      .order('display_name');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching modal configurations for page:', error);
    res.status(500).json({ error: 'Failed to fetch modal configurations for page' });
  }
});

// Create new modal configuration
router.post('/', async (req, res) => {
  try {
    const { 
      modal_key, 
      display_name, 
      description, 
      component_path, 
      target_page_prefix, 
      integration_type, 
      interaction_style, 
      target_state,
      // Legacy fields for backward compatibility
      modal_name, 
      trigger_condition, 
      page_id 
    } = req.body;
    
    const supabase = getSupabaseClient();
    
    // Build the insert object with all possible fields
    const insertData = {
      // New fields
      modal_key: modal_key || (modal_name ? modal_name.toLowerCase().replace(/\s+/g, '_') + '_modal' : undefined),
      display_name: display_name || modal_name,
      description,
      component_path,
      target_page_prefix,
      integration_type,
      interaction_style,
      target_state,
      // Legacy fields
      modal_name: modal_name || display_name,
      trigger_condition,
      page_id
    };
    
    // Remove undefined values
    Object.keys(insertData).forEach(key => {
      if (insertData[key] === undefined) {
        delete insertData[key];
      }
    });
    
    const { data, error } = await supabase
      .from('modal_configurations')
      .insert(insertData)
      .select();

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }
    
    res.status(201).json(data[0]);
  } catch (error) {
    console.error('Error creating modal configuration:', error);
    res.status(500).json({ 
      error: 'Failed to create modal configuration',
      details: error.message 
    });
  }
});

// Update modal configuration
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { modal_name, description, trigger_condition, page_id } = req.body;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('modal_configurations')
      .update({
        modal_name,
        description,
        trigger_condition,
        page_id
      })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json(data[0]);
  } catch (error) {
    console.error('Error updating modal configuration:', error);
    res.status(500).json({ error: 'Failed to update modal configuration' });
  }
});

// Delete modal configuration
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseClient();
    
    const { error } = await supabase
      .from('modal_configurations')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ message: 'Modal configuration deleted successfully' });
  } catch (error) {
    console.error('Error deleting modal configuration:', error);
    res.status(500).json({ error: 'Failed to delete modal configuration' });
  }
});

export default router;

import express from 'express';
import { getSupabaseClient } from '../utils/supabaseClient.js';

const supabase = getSupabaseClient();

const router = express.Router();

// Get all agent-modal assignments
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('agent_modal_assignments')
      .select(`
        id,
        agent_names(name),
        modal_configurations(display_name),
        pages(page_name),
        last_used
      `);

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching agent-modal assignments:', error);
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
});

// Create new agent-modal assignment
router.post('/', async (req, res) => {
  try {
    const { 
      agent_name_id, 
      modal_configuration_id, 
      page_id,
      contributor_id,
      company,
      sector,
      organization,
      phase
    } = req.body;
    
    // For now, we'll just create the basic assignment
    // TODO: Consider creating a more comprehensive assignments table that includes contributor info
    const { data, error } = await supabase
      .from('agent_modal_assignments')
      .insert({
        agent_name_id,
        modal_configuration_id, 
        page_id,
        last_used: new Date().toISOString()
      })
      .select();

    if (error) {
      console.error('Supabase error details:', error);
      throw error;
    }
    
    console.log('Assignment created successfully:', data[0]);
    res.status(201).json(data[0]);
  } catch (error) {
    console.error('Error creating assignment:', error);
    
    // Provide more specific error messages
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Assignment already exists for this combination' });
    }
    
    if (error.code === '23503') {
      return res.status(400).json({ error: 'Invalid reference - check that agent, modal, and page exist' });
    }
    
    if (error.code === '22P02') {
      return res.status(400).json({ error: 'Invalid data format - check that IDs are valid UUIDs' });
    }
    
    res.status(500).json({ error: 'Failed to create assignment', details: error.message });
  }
});

// Update last_used timestamp
router.patch('/:id/use', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('agent_modal_assignments')
      .update({ last_used: new Date().toISOString() })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json(data[0]);
  } catch (error) {
    console.error('Error updating assignment:', error);
    res.status(500).json({ error: 'Failed to update assignment' });
  }
});

// Get assignments for a specific agent
router.get('/agent/:agentId/assignments', async (req, res) => {
  try {
    const { agentId } = req.params;
    
    const { data, error } = await supabase
      .from('agent_modal_assignments')
      .select(`
        id,
        pages(page_name),
        modal_configurations(display_name),
        last_used
      `)
      .eq('agent_name_id', agentId);

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching agent assignments:', error);
    res.status(500).json({ error: 'Failed to fetch agent assignments' });
  }
});

export default router;

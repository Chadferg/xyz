import express from 'express';
import { getSupabaseClient } from '../utils/supabaseClient.js';

const router = express.Router();

// Get all agent names
router.get('/', async (req, res) => {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('agent_names')
      .select('*')
      .order('name');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching agent names:', error);
    res.status(500).json({ error: 'Failed to fetch agent names' });
  }
});

// Get agent name by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('agent_names')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching agent name:', error);
    res.status(500).json({ error: 'Failed to fetch agent name' });
  }
});

// Get assignments for a specific agent
router.get('/:id/assignments', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('agent_modal_assignments')
      .select(`
        id,
        pages(page_name),
        modal_configurations(modal_name),
        last_used,
        created_at
      `)
      .eq('agent_name_id', id)
      .order('last_used', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching agent assignments:', error);
    res.status(500).json({ error: 'Failed to fetch agent assignments' });
  }
});

// Create new agent name
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('agent_names')
      .insert({
        name,
        description
      })
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) {
    console.error('Error creating agent name:', error);
    res.status(500).json({ error: 'Failed to create agent name' });
  }
});

// Update agent name
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('agent_names')
      .update({
        name,
        description
      })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json(data[0]);
  } catch (error) {
    console.error('Error updating agent name:', error);
    res.status(500).json({ error: 'Failed to update agent name' });
  }
});

// Delete agent name
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseClient();
    
    const { error } = await supabase
      .from('agent_names')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ message: 'Agent name deleted successfully' });
  } catch (error) {
    console.error('Error deleting agent name:', error);
    res.status(500).json({ error: 'Failed to delete agent name' });
  }
});

export default router;

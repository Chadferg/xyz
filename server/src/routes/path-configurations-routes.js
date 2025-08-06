import express from 'express';
import { getSupabase } from '../config/supabase.js';

const router = express.Router();

// Get all path configurations for the current user's organization
router.get('/path-configurations', async (req, res) => {
  try {
    const supabase = await getSupabase();
    
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user's organization
    const { data: userOrg, error: orgError } = await supabase
      .from('user_organizations')
      .select('organization_id')
      .eq('user_id', user.id)
      .single();

    if (orgError) throw orgError;

    // Get path configurations for the organization
    const { data: configurations, error: configError } = await supabase
      .from('path_configurations')
      .select('*')
      .eq('organization_id', userOrg.organization_id)
      .order('created_at', { ascending: false });

    if (configError) throw configError;

    res.json(configurations);
  } catch (error) {
    console.error('Error fetching path configurations:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get a specific path configuration
router.get('/path-configurations/:id', async (req, res) => {
  try {
    const supabase = await getSupabase();
    const { id } = req.params;

    const { data: configuration, error } = await supabase
      .from('path_configurations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!configuration) {
      return res.status(404).json({ error: 'Configuration not found' });
    }

    res.json(configuration);
  } catch (error) {
    console.error('Error fetching path configuration:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create a new path configuration
router.post('/path-configurations', async (req, res) => {
  try {
    const supabase = await getSupabase();
    const { name, components, is_default = false } = req.body;

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user's organization
    const { data: userOrg, error: orgError } = await supabase
      .from('user_organizations')
      .select('organization_id')
      .eq('user_id', user.id)
      .single();

    if (orgError) throw orgError;

    // Create configuration
    const { data: configuration, error } = await supabase
      .from('path_configurations')
      .insert({
        organization_id: userOrg.organization_id,
        name,
        components,
        is_default,
        created_by: user.id
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(configuration);
  } catch (error) {
    console.error('Error creating path configuration:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update a path configuration
router.put('/path-configurations/:id', async (req, res) => {
  try {
    const supabase = await getSupabase();
    const { id } = req.params;
    const { name, components, is_default } = req.body;

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Update configuration
    const { data: configuration, error } = await supabase
      .from('path_configurations')
      .update({
        name,
        components,
        is_default,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('created_by', user.id) // Ensure user owns this configuration
      .select()
      .single();

    if (error) throw error;

    if (!configuration) {
      return res.status(404).json({ error: 'Configuration not found or unauthorized' });
    }

    res.json(configuration);
  } catch (error) {
    console.error('Error updating path configuration:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a path configuration
router.delete('/path-configurations/:id', async (req, res) => {
  try {
    const supabase = await getSupabase();
    const { id } = req.params;

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Delete configuration
    const { error } = await supabase
      .from('path_configurations')
      .delete()
      .eq('id', id)
      .eq('created_by', user.id); // Ensure user owns this configuration

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting path configuration:', error);
    res.status(500).json({ error: error.message });
  }
});

// Set a configuration as default
router.patch('/path-configurations/:id/set-default', async (req, res) => {
  try {
    const supabase = await getSupabase();
    const { id } = req.params;

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user's organization
    const { data: userOrg, error: orgError } = await supabase
      .from('user_organizations')
      .select('organization_id')
      .eq('user_id', user.id)
      .single();

    if (orgError) throw orgError;

    // First, unset all other default configurations
    await supabase
      .from('path_configurations')
      .update({ is_default: false })
      .eq('organization_id', userOrg.organization_id);

    // Then set the specified configuration as default
    const { data: configuration, error } = await supabase
      .from('path_configurations')
      .update({ is_default: true })
      .eq('id', id)
      .eq('organization_id', userOrg.organization_id)
      .select()
      .single();

    if (error) throw error;

    res.json(configuration);
  } catch (error) {
    console.error('Error setting default path configuration:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;

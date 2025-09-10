// server/src/routes/agents-tracking-routes.js
// server/src/routes/agents-tracking-routes.js
import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

// Initialize Supabase client
let supabase;
let isSupabaseInitialized = false;

function initializeSupabase() {
  if (isSupabaseInitialized) {
    return supabase;
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseServiceKey) {
    try {
      supabase = createClient(supabaseUrl, supabaseServiceKey);
      isSupabaseInitialized = true;
      console.log('Supabase client initialized successfully in agents-tracking-routes.');
      return supabase;
    } catch (error) {
      console.error('Error initializing Supabase client in agents-tracking-routes:', error);
      return null;
    }
  } else {
    console.warn('Supabase URL or Service Key is missing in agents-tracking-routes.');
    return null;
  }
}

// GET /api/agents-tracking - Get all agents tracking records
router.get('/', async (req, res) => {
  try {
    const supabaseClient = initializeSupabase();
    if (!supabaseClient) {
      return res.status(500).json({ 
        error: 'Database connection not available',
        message: 'Supabase client not initialized'
      });
    }

    const { data, error } = await supabaseClient
      .from('agents_tracking')
      .select(`
        *,
        pages:page_id(page_name, page_prefix, page_slug)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching agents tracking:', error);
      return res.status(500).json({ 
        error: 'Database error',
        message: error.message 
      });
    }

    res.status(200).json(data || []);

  } catch (error) {
    console.error('Error in GET /agents-tracking:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// POST /api/agents-tracking - Create new agent tracking record
router.post('/', async (req, res) => {
  try {
    const supabaseClient = initializeSupabase();
    if (!supabaseClient) {
      return res.status(500).json({ 
        error: 'Database connection not available',
        message: 'Supabase client not initialized'
      });
    }

    const {
      agent_name,
      company,
      sector,
      organization,
      phase,
      page_id,
      page_name,
      page_prefix,
      contributor_id,
      notes
    } = req.body;

    if (!agent_name) {
      return res.status(400).json({ 
        error: 'Missing required field',
        message: 'agent_name is required'
      });
    }

    const { data, error } = await supabaseClient
      .from('agents_tracking')
      .insert([{
        agent_name,
        company,
        sector,
        organization,
        phase,
        page_id,
        page_name,
        page_prefix,
        contributor_id,
        notes
      }])
      .select();

    if (error) {
      console.error('Error creating agent tracking record:', error);
      return res.status(500).json({ 
        error: 'Database error',
        message: error.message 
      });
    }

    res.status(201).json({ 
      message: 'Agent tracking record created successfully',
      data: data[0] 
    });

  } catch (error) {
    console.error('Error in POST /agents-tracking:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// PUT /api/agents-tracking/:id - Update agent tracking record
router.put('/:id', async (req, res) => {
  try {
    const supabaseClient = initializeSupabase();
    if (!supabaseClient) {
      return res.status(500).json({ 
        error: 'Database connection not available',
        message: 'Supabase client not initialized'
      });
    }

    const { id } = req.params;
    const {
      agent_name,
      company,
      sector,
      organization,
      phase,
      page_id,
      page_name,
      page_prefix,
      contributor_id,
      notes,
      is_active,
      last_used
    } = req.body;

    const updateData = {};
    if (agent_name !== undefined) updateData.agent_name = agent_name;
    if (company !== undefined) updateData.company = company;
    if (sector !== undefined) updateData.sector = sector;
    if (organization !== undefined) updateData.organization = organization;
    if (phase !== undefined) updateData.phase = phase;
    if (page_id !== undefined) updateData.page_id = page_id;
    if (page_name !== undefined) updateData.page_name = page_name;
    if (page_prefix !== undefined) updateData.page_prefix = page_prefix;
    if (contributor_id !== undefined) updateData.contributor_id = contributor_id;
    if (notes !== undefined) updateData.notes = notes;
    if (is_active !== undefined) updateData.is_active = is_active;
    if (last_used !== undefined) updateData.last_used = last_used;

    const { data, error } = await supabaseClient
      .from('agents_tracking')
      .update(updateData)
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error updating agent tracking record:', error);
      return res.status(500).json({ 
        error: 'Database error',
        message: error.message 
      });
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ 
        error: 'Agent tracking record not found',
        message: `No record found with ID: ${id}`
      });
    }

    res.status(200).json({ 
      message: 'Agent tracking record updated successfully',
      data: data[0] 
    });

  } catch (error) {
    console.error('Error in PUT /agents-tracking/:id:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// DELETE /api/agents-tracking/:id - Delete agent tracking record
router.delete('/:id', async (req, res) => {
  try {
    const supabaseClient = initializeSupabase();
    if (!supabaseClient) {
      return res.status(500).json({ 
        error: 'Database connection not available',
        message: 'Supabase client not initialized'
      });
    }

    const { id } = req.params;

    const { data, error } = await supabaseClient
      .from('agents_tracking')
      .delete()
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error deleting agent tracking record:', error);
      return res.status(500).json({ 
        error: 'Database error',
        message: error.message 
      });
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ 
        error: 'Agent tracking record not found',
        message: `No record found with ID: ${id}`
      });
    }

    res.status(200).json({ 
      message: 'Agent tracking record deleted successfully',
      data: data[0] 
    });

  } catch (error) {
    console.error('Error in DELETE /agents-tracking/:id:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// GET /api/agents-tracking/by-company/:company - Get agents by company
router.get('/by-company/:company', async (req, res) => {
  try {
    const supabaseClient = initializeSupabase();
    if (!supabaseClient) {
      return res.status(500).json({ 
        error: 'Database connection not available',
        message: 'Supabase client not initialized'
      });
    }

    const { company } = req.params;

    const { data, error } = await supabaseClient
      .from('agents_tracking')
      .select(`
        *,
        pages:page_id(page_name, page_prefix, page_slug)
      `)
      .eq('company', company)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching agents by company:', error);
      return res.status(500).json({ 
        error: 'Database error',
        message: error.message 
      });
    }

    res.status(200).json(data || []);

  } catch (error) {
    console.error('Error in GET /agents-tracking/by-company/:company:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// GET /api/agents-tracking/by-sector/:sector - Get agents by sector
router.get('/by-sector/:sector', async (req, res) => {
  try {
    const supabaseClient = initializeSupabase();
    if (!supabaseClient) {
      return res.status(500).json({ 
        error: 'Database connection not available',
        message: 'Supabase client not initialized'
      });
    }

    const { sector } = req.params;

    const { data, error } = await supabaseClient
      .from('agents_tracking')
      .select(`
        *,
        pages:page_id(page_name, page_prefix, page_slug)
      `)
      .eq('sector', sector)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching agents by sector:', error);
      return res.status(500).json({ 
        error: 'Database error',
        message: error.message 
      });
    }

    res.status(200).json(data || []);

  } catch (error) {
    console.error('Error in GET /agents-tracking/by-sector/:sector:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// POST /api/agents-tracking/bulk - Create multiple agent tracking records
router.post('/bulk', async (req, res) => {
  try {
    const supabaseClient = initializeSupabase();
    if (!supabaseClient) {
      return res.status(500).json({ 
        error: 'Database connection not available',
        message: 'Supabase client not initialized'
      });
    }

    const { agents } = req.body;

    if (!agents || !Array.isArray(agents) || agents.length === 0) {
      return res.status(400).json({ 
        error: 'Invalid input',
        message: 'agents array is required and must not be empty'
      });
    }

    // Validate each agent has required fields
    for (const agent of agents) {
      if (!agent.agent_name) {
        return res.status(400).json({ 
          error: 'Invalid agent data',
          message: 'Each agent must have an agent_name'
        });
      }
    }

    const { data, error } = await supabaseClient
      .from('agents_tracking')
      .insert(agents)
      .select();

    if (error) {
      console.error('Error creating bulk agent tracking records:', error);
      return res.status(500).json({ 
        error: 'Database error',
        message: error.message 
      });
    }

    res.status(201).json({ 
      message: `Successfully created ${data.length} agent tracking records`,
      data: data 
    });

  } catch (error) {
    console.error('Error in POST /agents-tracking/bulk:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

export default router;

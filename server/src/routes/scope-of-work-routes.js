import express from 'express';
import { getSupabaseServerClient } from '../utils/supabase-server-client.js';

const router = express.Router();

// Enhanced debugging function
function logDebug(prefix, message, data = null) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] 🔍 [${prefix}] ${message}`;
  console.log(logMessage);
  if (data !== null) {
    console.log(`[${timestamp}] 🔍 [${prefix}] Data:`, JSON.stringify(data, null, 2));
  }
}

// Get all scope of work records
router.get('/scope-of-work', async (req, res) => {
  logDebug('SCOPE-OF-WORK-ROUTES', 'GET /scope-of-work endpoint hit');
  
  try {
    logDebug('SCOPE-OF-WORK-ROUTES', 'Getting Supabase client...');
    const supabase = getSupabaseServerClient(req);
    logDebug('SCOPE-OF-WORK-ROUTES', 'Supabase client obtained', { hasClient: !!supabase });
    
    logDebug('SCOPE-OF-WORK-ROUTES', 'Querying scope_of_work table with joins...');
    
    const startTime = Date.now();
    const { data: scopes, error: scopesError } = await supabase
      .from('scope_of_work')
      .select(`
        id,
        title,
        description,
        project_id,
        projects (name),
        status,
        priority,
        estimated_cost,
        target_completion_date,
        assigned_to,
        user_management (email),
        scope_type,
        created_at,
        updated_at
      `)
      .order('created_at', { ascending: false });

    const queryTime = Date.now() - startTime;
    logDebug('SCOPE-OF-WORK-ROUTES', 'Scope of work query completed', {
      queryTimeMs: queryTime,
      hasError: !!scopesError,
      scopeCount: scopes ? scopes.length : 0
    });

    if (scopesError) {
      logDebug('SCOPE-OF-WORK-ROUTES', 'ERROR: Query failed', {
        error: scopesError.message,
        code: scopesError.code,
        details: scopesError.details
      });
      throw scopesError;
    }
    
    logDebug('SCOPE-OF-WORK-ROUTES', 'Successfully fetched scopes', {
      count: scopes?.length || 0,
      sampleScopes: scopes ? scopes.slice(0, 3) : []
    });
    
    logDebug('SCOPE-OF-WORK-ROUTES', 'Sending response', {
      statusCode: 200,
      scopeCount: scopes?.length || 0
    });
    
    return res.json(scopes || []);
  } catch (error) {
    logDebug('SCOPE-OF-WORK-ROUTES', 'FATAL ERROR: Unhandled exception in scope of work route', {
      message: error.message,
      stack: error.stack,
      code: error.code
    });
    res.status(500).json({ 
      error: 'Failed to fetch scope of work records', 
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Get a specific scope of work by ID
router.get('/scope-of-work/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseServerClient(req);
    
    const { data: scope, error } = await supabase
      .from('scope_of_work')
      .select(`
        id,
        title,
        description,
        project_id,
        projects (name),
        status,
        priority,
        estimated_cost,
        target_completion_date,
        assigned_to,
        user_management (email),
        scope_type,
        created_at,
        updated_at
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!scope) {
      return res.status(404).json({ error: 'Scope of work not found' });
    }

    res.json(scope);
  } catch (error) {
    console.error('Error fetching scope of work:', error);
    res.status(500).json({ error: 'Failed to fetch scope of work' });
  }
});

// Create a new scope of work
router.post('/scope-of-work', async (req, res) => {
  try {
    const supabase = getSupabaseServerClient(req);
    const scopeData = req.body;
    
    // Set default timestamps
    const now = new Date().toISOString();
    scopeData.created_at = scopeData.created_at || now;
    scopeData.updated_at = now;
    
    const { data, error } = await supabase
      .from('scope_of_work')
      .insert([scopeData])
      .select();

    if (error) throw error;

    res.status(201).json(data[0]);
  } catch (error) {
    console.error('Error creating scope of work:', error);
    res.status(500).json({ error: 'Failed to create scope of work' });
  }
});

// Update a scope of work
router.put('/scope-of-work/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Update timestamp
    updateData.updated_at = new Date().toISOString();
    
    const supabase = getSupabaseServerClient(req);
    const { data, error } = await supabase
      .from('scope_of_work')
      .update(updateData)
      .eq('id', id)
      .select();

    if (error) throw error;
    if (data.length === 0) {
      return res.status(404).json({ error: 'Scope of work not found' });
    }

    res.json(data[0]);
  } catch (error) {
    console.error('Error updating scope of work:', error);
    res.status(500).json({ error: 'Failed to update scope of work' });
  }
});

// Delete a scope of work
router.delete('/scope-of-work/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseServerClient(req);
    
    const { error } = await supabase
      .from('scope_of_work')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting scope of work:', error);
    res.status(500).json({ error: 'Failed to delete scope of work' });
  }
});

export default router;

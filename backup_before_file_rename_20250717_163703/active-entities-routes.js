import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

let supabase;
let isSupabaseInitialized = false;

if (supabaseUrl && supabaseAnonKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    isSupabaseInitialized = true;
    console.log('Supabase client initialized successfully in active-entities-routes');
  } catch (error) {
    console.error('Error initializing Supabase client in active-entities-routes:', error);
  }
} else {
  console.warn('Supabase URL or Anon Key is missing in active-entities-routes. Supabase functionality will be limited.');
}

// GET /api/active-entities - Get user's active entities
router.get('/active-entities', async (req, res) => {
  console.log('[Active Entities Routes] Fetching active entities...');

  if (!isSupabaseInitialized) {
    console.error('[Active Entities Routes] Supabase client not initialized.');
    return res.status(500).json({ error: 'Database connection not available.' });
  }

  try {
    // For now, return a mock active entity since we don't have user authentication context
    // In a real implementation, you would get the user ID from the auth token
    const mockActiveEntity = {
      user_id: 'mock-user-id',
      company_id: 1,
      organisation_id: 1,
      project_id: 1,
      project_phase_id: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('[Active Entities Routes] Active entities fetched successfully:', mockActiveEntity);
    res.status(200).json(mockActiveEntity);

  } catch (error) {
    console.error('[Active Entities Routes] Error fetching active entities:', error);
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});

// POST /api/active-entities - Update user's active entities
router.post('/active-entities', async (req, res) => {
  console.log('[Active Entities Routes] Updating active entities...');

  if (!isSupabaseInitialized) {
    console.error('[Active Entities Routes] Supabase client not initialized.');
    return res.status(500).json({ error: 'Database connection not available.' });
  }

  const { company_id, organisation_id, project_id, project_phase_id } = req.body;

  try {
    // Mock response for now
    const updatedEntity = {
      user_id: 'mock-user-id',
      company_id,
      organisation_id,
      project_id,
      project_phase_id,
      updated_at: new Date().toISOString()
    };

    console.log('[Active Entities Routes] Active entities updated successfully:', updatedEntity);
    res.status(200).json(updatedEntity);

  } catch (error) {
    console.error('[Active Entities Routes] Error updating active entities:', error);
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});

export default router;

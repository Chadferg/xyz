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
    console.log('Supabase client initialized successfully in pages-routes');
  } catch (error) {
    console.error('Error initializing Supabase client in pages-routes:', error);
  }
} else {
  console.warn('Supabase URL or Anon Key is missing in pages-routes. Supabase functionality will be limited.');
}

// Mock pages data for fallback
const mockPages = [
  { page_number: "0435", name: "contracts-post-award", description: "Contracts Post-Award", organisation_id: 1 },
  { page_number: "0200", name: "commercial", description: "Commercial", organisation_id: 1 },
  { page_number: "0300", name: "construction", description: "Construction", organisation_id: 1 },
  { page_number: "0850", name: "civil-engineering", description: "Civil Engineering", organisation_id: 1 },
  { page_number: "0860", name: "electrical-engineering", description: "Electrical Engineering", organisation_id: 1 },
  { page_number: "0870", name: "mechanical-engineering", description: "Mechanical Engineering", organisation_id: 1 },
  { page_number: "0900", name: "document-control", description: "Document Control", organisation_id: 1 },
  { page_number: "1200", name: "finance", description: "Finance", organisation_id: 1 },
  { page_number: "1500", name: "human-resources", description: "Human Resources", organisation_id: 1 },
  { page_number: "1900", name: "procurement", description: "Procurement", organisation_id: 1 },
  { page_number: "2050", name: "information-technology", description: "Information Technology", organisation_id: 1 },
  { page_number: "2400", name: "safety", description: "Safety", organisation_id: 1 }
];

// GET /api/pages - Get pages (optionally filtered by organisation_id)
router.get('/pages', async (req, res) => {
  const { organisation_id } = req.query;
  console.log(`[Pages Routes] Fetching pages for organisation_id: ${organisation_id || 'all'}`);

  if (!isSupabaseInitialized) {
    console.warn('[Pages Routes] Supabase client not initialized, using mock data.');
    
    // Filter mock data by organisation_id if provided
    let filteredPages = mockPages;
    if (organisation_id) {
      filteredPages = mockPages.filter(page => page.organisation_id == organisation_id);
    }
    
    return res.status(200).json(filteredPages);
  }

  try {
    // Try to fetch from pages table if it exists
    let query = supabase
      .from('pages')
      .select('page_number, name, description, organisation_id')
      .order('page_number', { ascending: true });

    if (organisation_id) {
      query = query.eq('organisation_id', organisation_id);
    }

    const { data, error } = await query;

    if (error) {
      console.warn('[Pages Routes] Error fetching from pages table, using mock data:', error.message);
      
      // Filter mock data by organisation_id if provided
      let filteredPages = mockPages;
      if (organisation_id) {
        filteredPages = mockPages.filter(page => page.organisation_id == organisation_id);
      }
      
      return res.status(200).json(filteredPages);
    }

    if (!data || data.length === 0) {
      console.warn('[Pages Routes] No pages found in database, using mock data.');
      
      // Filter mock data by organisation_id if provided
      let filteredPages = mockPages;
      if (organisation_id) {
        filteredPages = mockPages.filter(page => page.organisation_id == organisation_id);
      }
      
      return res.status(200).json(filteredPages);
    }

    console.log(`[Pages Routes] Pages fetched successfully from database: ${data.length} pages`);
    res.status(200).json(data);

  } catch (error) {
    console.error('[Pages Routes] Unexpected error fetching pages:', error);
    
    // Fallback to mock data on any error
    let filteredPages = mockPages;
    if (organisation_id) {
      filteredPages = mockPages.filter(page => page.organisation_id == organisation_id);
    }
    
    res.status(200).json(filteredPages);
  }
});

// POST /api/pages - Create a new page
router.post('/pages', async (req, res) => {
  console.log('[Pages Routes] Creating new page...');

  if (!isSupabaseInitialized) {
    console.error('[Pages Routes] Supabase client not initialized.');
    return res.status(500).json({ error: 'Database connection not available.' });
  }

  const { page_number, name, description, organisation_id } = req.body;

  if (!page_number || !name) {
    return res.status(400).json({ error: 'page_number and name are required.' });
  }

  try {
    const { data, error } = await supabase
      .from('pages')
      .insert([
        { 
          page_number: page_number.padStart(4, '0'), // Ensure 4-digit format
          name, 
          description: description || name,
          organisation_id: organisation_id || 1
        }
      ])
      .select();

    if (error) {
      console.error('[Pages Routes] Error creating page:', error);
      return res.status(500).json({ error: error.message });
    }

    console.log('[Pages Routes] Page created successfully:', data[0]);
    res.status(201).json(data[0]);

  } catch (error) {
    console.error('[Pages Routes] Unexpected error creating page:', error);
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});

// PUT /api/pages/:id - Update a page
router.put('/pages/:id', async (req, res) => {
  const { id } = req.params;
  console.log(`[Pages Routes] Updating page with ID: ${id}`);

  if (!isSupabaseInitialized) {
    console.error('[Pages Routes] Supabase client not initialized.');
    return res.status(500).json({ error: 'Database connection not available.' });
  }

  const { page_number, name, description, organisation_id } = req.body;

  try {
    const updateData = {};
    if (page_number) updateData.page_number = page_number.padStart(4, '0');
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (organisation_id) updateData.organisation_id = organisation_id;

    const { data, error } = await supabase
      .from('pages')
      .update(updateData)
      .eq('id', id)
      .select();

    if (error) {
      console.error('[Pages Routes] Error updating page:', error);
      return res.status(500).json({ error: error.message });
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Page not found.' });
    }

    console.log('[Pages Routes] Page updated successfully:', data[0]);
    res.status(200).json(data[0]);

  } catch (error) {
    console.error('[Pages Routes] Unexpected error updating page:', error);
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});

// DELETE /api/pages/:id - Delete a page
router.delete('/pages/:id', async (req, res) => {
  const { id } = req.params;
  console.log(`[Pages Routes] Deleting page with ID: ${id}`);

  if (!isSupabaseInitialized) {
    console.error('[Pages Routes] Supabase client not initialized.');
    return res.status(500).json({ error: 'Database connection not available.' });
  }

  try {
    const { error } = await supabase
      .from('pages')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('[Pages Routes] Error deleting page:', error);
      return res.status(500).json({ error: error.message });
    }

    console.log('[Pages Routes] Page deleted successfully');
    res.status(200).json({ message: 'Page deleted successfully.' });

  } catch (error) {
    console.error('[Pages Routes] Unexpected error deleting page:', error);
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});

export default router;

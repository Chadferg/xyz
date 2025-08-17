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
  { page_number: "0435", name: "contracts-post-award", description: "Contracts Post-Award", organisation_id: 1, organisation_ids: [1] },
  { page_number: "0200", name: "commercial", description: "Commercial", organisation_id: 1, organisation_ids: [1] },
  { page_number: "0300", name: "construction", description: "Construction", organisation_id: 1, organisation_ids: [1] },
  { page_number: "0850", name: "civil-engineering", description: "Civil Engineering", organisation_id: 1, organisation_ids: [1] },
  { page_number: "0860", name: "electrical-engineering", description: "Electrical Engineering", organisation_id: 1, organisation_ids: [1] },
  { page_number: "0870", name: "mechanical-engineering", description: "Mechanical Engineering", organisation_id: 1, organisation_ids: [1] },
  { page_number: "0900", name: "document-control", description: "Document Control", organisation_id: 1, organisation_ids: [1] },
  { page_number: "1200", name: "finance", description: "Finance", organisation_id: 1, organisation_ids: [1] },
  { page_number: "1500", name: "human-resources", description: "Human Resources", organisation_id: 1, organisation_ids: [1] },
  { page_number: "1900", name: "procurement", description: "Procurement", organisation_id: 1, organisation_ids: [1] },
  { page_number: "2050", name: "information-technology", description: "Information Technology", organisation_id: 1, organisation_ids: [1] },
  { page_number: "2400", name: "safety", description: "Safety", organisation_id: 1, organisation_ids: [1] }
];

// GET /api/pages - Get pages (optionally filtered by organisation_id)
router.get('/', async (req, res) => {
  const { organisation_id } = req.query;
  console.log(`[Pages Routes] Fetching pages for organisation_id: ${organisation_id || 'all'}`);

  if (!isSupabaseInitialized) {
    console.warn('[Pages Routes] Supabase client not initialized, using mock data.');
    
    // Filter mock data by organisation_id if provided
    let filteredPages = mockPages;
    if (organisation_id) {
      filteredPages = mockPages.filter(page => 
        page.organisation_ids?.includes(parseInt(organisation_id)) || 
        page.organisation_id == organisation_id
      );
    }
    
    return res.status(200).json(filteredPages);
  }

  try {
    // Try to fetch from pages table if it exists
    let query = supabase
      .from('pages')
      .select('page_id, page_prefix, page_name, page_slug, organisation_id, organisation_ids, sector_id')
      .order('page_prefix', { ascending: true });

    if (organisation_id) {
      // For backward compatibility, check both organisation_id and organisation_ids
      query = query.or(`organisation_id.eq.${organisation_id},organisation_ids.cs.{${organisation_id}}`);
    }

    const { data, error } = await query;

    if (error) {
      console.warn('[Pages Routes] Error fetching from pages table, using mock data:', error.message);
      
      // Filter mock data by organisation_id if provided
      let filteredPages = mockPages;
      if (organisation_id) {
        filteredPages = mockPages.filter(page => 
          page.organisation_ids?.includes(parseInt(organisation_id)) || 
          page.organisation_id == organisation_id
        );
      }
      
      return res.status(200).json(filteredPages);
    }

    if (!data || data.length === 0) {
      console.warn('[Pages Routes] No pages found in database, using mock data.');
      
      // Filter mock data by organisation_id if provided
      let filteredPages = mockPages;
      if (organisation_id) {
        filteredPages = mockPages.filter(page => 
          page.organisation_ids?.includes(parseInt(organisation_id)) || 
          page.organisation_id == organisation_id
        );
      }
      
      return res.status(200).json(filteredPages);
    }

    // Transform data to match expected format
    const transformedData = data.map(page => ({
      id: page.page_id,
      page_number: page.page_prefix,
      name: page.page_name,
      description: page.page_slug,
      organisation_id: page.organisation_id,
      organisation_ids: page.organisation_ids || (page.organisation_id ? [page.organisation_id] : []),
      sector_id: page.sector_id
    }));

    console.log(`[Pages Routes] Pages fetched successfully from database: ${transformedData.length} pages`);
    res.status(200).json(transformedData);

  } catch (error) {
    console.error('[Pages Routes] Unexpected error fetching pages:', error);
    
    // Fallback to mock data on any error
    let filteredPages = mockPages;
    if (organisation_id) {
      filteredPages = mockPages.filter(page => 
        page.organisation_ids?.includes(parseInt(organisation_id)) || 
        page.organisation_id == organisation_id
      );
    }
    
    res.status(200).json(filteredPages);
  }
});

// POST /api/pages - Create a new page
router.post('/', async (req, res) => {
  console.log('[Pages Routes] Creating new page...');

  if (!isSupabaseInitialized) {
    console.error('[Pages Routes] Supabase client not initialized.');
    return res.status(500).json({ error: 'Database connection not available.' });
  }

  const { page_number, name, description, organisation_id, organisation_ids, sector_id } = req.body;

  if (!page_number || !name) {
    return res.status(400).json({ error: 'page_number and name are required.' });
  }

  // Handle multiple organizations - default to single org if not provided
  let orgIds = [];
  if (organisation_ids && Array.isArray(organisation_ids) && organisation_ids.length > 0) {
    orgIds = organisation_ids;
  } else if (organisation_id) {
    orgIds = [organisation_id];
  } else {
    orgIds = [1]; // Default organization
  }

  try {
    const { data, error } = await supabase
      .from('pages')
      .insert([
        { 
          page_prefix: page_number.padStart(5, '0'), // Ensure 5-digit format
          page_name: name, 
          page_slug: description || name,
          organisation_id: orgIds[0], // Primary organization
          organisation_ids: orgIds.length > 1 ? orgIds : null, // Store array if multiple orgs
          sector_id: sector_id || null
        }
      ])
      .select();

    if (error) {
      console.error('[Pages Routes] Error creating page:', error);
      return res.status(500).json({ error: error.message });
    }

    // Transform response to match expected format
    const transformedPage = {
      id: data[0].page_id,
      page_number: data[0].page_prefix,
      name: data[0].page_name,
      description: data[0].page_slug,
      organisation_id: data[0].organisation_id,
      organisation_ids: data[0].organisation_ids || [data[0].organisation_id],
      sector_id: data[0].sector_id
    };

    console.log('[Pages Routes] Page created successfully:', transformedPage);
    res.status(201).json(transformedPage);

  } catch (error) {
    console.error('[Pages Routes] Unexpected error creating page:', error);
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});

// PUT /api/pages/:id - Update a page
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  console.log(`[Pages Routes] Updating page with ID: ${id}`);

  if (!isSupabaseInitialized) {
    console.error('[Pages Routes] Supabase client not initialized.');
    return res.status(500).json({ error: 'Database connection not available.' });
  }

  const { page_number, name, description, organisation_id, organisation_ids, sector_id } = req.body;

  try {
    const updateData = {};
    if (page_number) updateData.page_prefix = page_number.padStart(5, '0');
    if (name) updateData.page_name = name;
    if (description) updateData.page_slug = description;
    
    // Handle multiple organizations
    if (organisation_ids && Array.isArray(organisation_ids) && organisation_ids.length > 0) {
      updateData.organisation_id = organisation_ids[0]; // Primary organization
      updateData.organisation_ids = organisation_ids.length > 1 ? organisation_ids : null;
    } else if (organisation_id) {
      updateData.organisation_id = organisation_id;
      updateData.organisation_ids = null;
    }
    
    if (sector_id !== undefined) updateData.sector_id = sector_id;

    const { data, error } = await supabase
      .from('pages')
      .update(updateData)
      .eq('page_id', id)
      .select();

    if (error) {
      console.error('[Pages Routes] Error updating page:', error);
      return res.status(500).json({ error: error.message });
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Page not found.' });
    }

    // Transform response to match expected format
    const transformedPage = {
      id: data[0].page_id,
      page_number: data[0].page_prefix,
      name: data[0].page_name,
      description: data[0].page_slug,
      organisation_id: data[0].organisation_id,
      organisation_ids: data[0].organisation_ids || [data[0].organisation_id],
      sector_id: data[0].sector_id
    };

    console.log('[Pages Routes] Page updated successfully:', transformedPage);
    res.status(200).json(transformedPage);

  } catch (error) {
    console.error('[Pages Routes] Unexpected error updating page:', error);
    res.status(500).json({ error: 'An unexpected error occurred.' });
  }
});

// DELETE /api/pages/:id - Delete a page
router.delete('/:id', async (req, res) => {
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
      .eq('page_id', id);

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

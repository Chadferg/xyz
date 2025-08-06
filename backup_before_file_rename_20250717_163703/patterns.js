import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  console.log('=== [patterns.js] API Request START ===');
  console.log('[patterns.js] Request method:', req.method);
  console.log('[patterns.js] Request URL:', req.url);
  console.log('[patterns.js] Request query:', req.query);
  console.log('[patterns.js] Request body:', req.body);

  try {
    // Initialize Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    if (req.method === 'GET') {
      // Get patterns
      const { organization_id, company_id } = req.query;
      
      console.log('[patterns.js] GET request parameters:');
      console.log('  - organization_id:', organization_id);
      console.log('  - company_id:', company_id);

      // For now, return empty array since we don't have a patterns table yet
      // This will prevent the error and allow the page to load
      console.log('[patterns.js] Returning empty patterns array (table not implemented yet)');
      
      return res.status(200).json({
        data: []
      });

    } else if (req.method === 'POST') {
      // Save pattern
      console.log('[patterns.js] POST request to save pattern');
      console.log('[patterns.js] Pattern data:', req.body);

      // For now, return success without actually saving
      // This will prevent errors when trying to save patterns
      console.log('[patterns.js] Pattern save simulated (table not implemented yet)');
      
      return res.status(200).json({
        success: true,
        message: 'Pattern saved successfully (simulated)',
        data: {
          id: Date.now().toString(),
          ...req.body
        }
      });

    } else {
      console.log('[patterns.js] ERROR: Method not allowed:', req.method);
      return res.status(405).json({ error: 'Method not allowed' });
    }

  } catch (error) {
    console.error('[patterns.js] ERROR: Exception caught:', error);
    console.error('[patterns.js] Error message:', error.message);
    console.error('[patterns.js] Error stack:', error.stack);
    console.log('=== [patterns.js] API Request FAILED ===');
    
    return res.status(500).json({ 
      error: 'Failed to handle patterns request',
      details: error.message 
    });
  }
}

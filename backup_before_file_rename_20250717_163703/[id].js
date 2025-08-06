import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  console.log('=== [patterns/[id].js] API Request START ===');
  console.log('[patterns/[id].js] Request method:', req.method);
  console.log('[patterns/[id].js] Request URL:', req.url);
  console.log('[patterns/[id].js] Request query:', req.query);

  const { id } = req.query;
  console.log('[patterns/[id].js] Pattern ID:', id);

  if (req.method !== 'GET') {
    console.log('[patterns/[id].js] ERROR: Method not allowed:', req.method);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!id) {
    console.log('[patterns/[id].js] ERROR: Missing pattern ID');
    return res.status(400).json({ error: 'Pattern ID is required' });
  }

  try {
    // Initialize Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    console.log('[patterns/[id].js] Fetching pattern with ID:', id);

    // For now, return a mock pattern since we don't have a patterns table yet
    // This will prevent the error and allow the page to load
    console.log('[patterns/[id].js] Returning mock pattern (table not implemented yet)');
    
    const mockPattern = {
      id: id,
      name: 'Sample Pattern',
      documentTypeId: 'DOC001',
      components: [
        {
          type: 'discipline-code',
          config: {},
          order: 0
        },
        {
          type: 'separator',
          config: { type: 'hyphen' },
          order: 1
        },
        {
          type: 'auto-increment',
          config: { padding: 4, startFrom: 1 },
          order: 2
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('[patterns/[id].js] Returning mock pattern:', mockPattern);
    console.log('=== [patterns/[id].js] API Request SUCCESS ===');

    return res.status(200).json({
      data: mockPattern
    });

  } catch (error) {
    console.error('[patterns/[id].js] ERROR: Exception caught:', error);
    console.error('[patterns/[id].js] Error message:', error.message);
    console.error('[patterns/[id].js] Error stack:', error.stack);
    console.log('=== [patterns/[id].js] API Request FAILED ===');
    
    return res.status(500).json({ 
      error: 'Failed to fetch pattern',
      details: error.message 
    });
  }
}

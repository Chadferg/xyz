import express from 'express';
import { getSupabaseClient } from '../utils/supabaseClient.js';

const router = express.Router();

// Test endpoint to check Supabase connection
router.get('/test-supabase', async (req, res) => {
  try {
    console.log('[TestRoutes] Testing Supabase connection...');
    
    // Get the Supabase client
    const supabase = getSupabaseClient();
    
    // Check if it's the mock client
    if (supabase.__bypassed) {
      return res.json({
        success: true,
        message: 'Using mock Supabase client',
        isMock: true
      });
    }
    
    // Test a simple query
    console.log('[TestRoutes] Performing test query...');
    const { data, error } = await supabase
      .from('sectors')
      .select('sector_id')
      .limit(1);

    if (error) {
      console.error('[TestRoutes] Test query failed:', error);
      return res.status(500).json({
        success: false,
        error: 'Supabase query failed',
        details: error.message,
        code: error.code
      });
    }

    res.json({
      success: true,
      message: 'Supabase connection successful',
      data: data,
      isMock: false
    });
  } catch (error) {
    console.error('[TestRoutes] Unexpected error:', error);
    res.status(500).json({
      success: false,
      error: 'Unexpected error',
      details: error.message
    });
  }
});

export default router;

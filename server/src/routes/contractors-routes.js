import express from 'express';
import supabase from '../config/supabase.js';

const router = express.Router();

/**
 * GET /api/contractors
 * Return list of all active contractors
 */
router.get('/', async (req, res) => {
  console.log('🔍 [CONTRACTORS] GET /api/contractors called');
  
  try {
    // Fetch contractors from database
    const { data: contractors, error } = await supabase
      .from('contractors')
      .select('id, name, email, contractor_type, sector')
      .eq('is_active', true)
      .order('name');
    
    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    console.log(`✅ [CONTRACTORS] Successfully fetched ${contractors?.length || 0} contractors`);
    
    res.json({
      success: true,
      contractors: contractors || [],
      total: contractors?.length || 0
    });
    
  } catch (error) {
    console.error('❌ [CONTRACTORS] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * GET /api/contractors/:id
 * Return specific contractor details
 */
router.get('/:id', async (req, res) => {
  console.log('🔍 [CONTRACTORS] GET /api/contractors/:id called');
  console.log('🔍 [CONTRACTORS] Contractor ID:', req.params.id);
  
  try {
    const { id } = req.params;
    
    // Fetch contractor from database
    const { data: contractor, error } = await supabase
      .from('contractors')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    if (!contractor) {
      return res.status(404).json({
        success: false,
        message: 'Contractor not found'
      });
    }
    
    console.log(`✅ [CONTRACTORS] Successfully fetched contractor: ${contractor.name}`);
    
    res.json({
      success: true,
      contractor: contractor
    });
    
  } catch (error) {
    console.error('❌ [CONTRACTORS] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

export default router;

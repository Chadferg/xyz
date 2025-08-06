import express from 'express';
import supabase from '../config/supabase.js';

const router = express.Router();

/**
 * GET /api/accordion-sections/collaborations
 * Return list of collaborations for the current organization
 */
router.get('/', async (req, res) => {
  console.log('🔍 [COLLABORATION] GET /api/accordion-sections/collaborations called');
  
  try {
    const organizationId = req.headers['x-organization-id'] || req.query.organization_id;
    
    if (!organizationId) {
      return res.status(400).json({
        success: false,
        message: 'Organization ID required'
      });
    }
    
    // Fetch collaborations where this organization is either primary or collaborating
    const { data: collaborations, error } = await supabase
      .from('organization_collaborations')
      .select(`
        *,
        primary_organization:organizations!organization_collaborations_primary_organization_id_fkey (
          id, name, supabase_url, supabase_anon_key, supabase_service_key
        ),
        collaborating_organization:organizations!organization_collaborations_collaborating_organization_id_fkey (
          id, name, supabase_url, supabase_anon_key, supabase_service_key
        )
      `)
      .or(`primary_organization_id.eq.${organizationId},collaborating_organization_id.eq.${organizationId}`)
      .eq('is_active', true);
    
    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    res.json({
      success: true,
      collaborations: collaborations || []
    });
    
  } catch (error) {
    console.error('❌ [COLLABORATION] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * GET /api/accordion-sections/collaborations/:id
 * Return specific collaboration details
 */
router.get('/:id', async (req, res) => {
  console.log('🔍 [COLLABORATION] GET /api/accordion-sections/collaborations/:id called');
  console.log('🔍 [COLLABORATION] Collaboration ID:', req.params.id);
  
  try {
    const { id } = req.params;
    
    // Fetch collaboration with organization details
    const { data: collaboration, error } = await supabase
      .from('organization_collaborations')
      .select(`
        *,
        primary_organization:organizations!organization_collaborations_primary_organization_id_fkey (
          id, name, supabase_url, supabase_anon_key, supabase_service_key
        ),
        collaborating_organization:organizations!organization_collaborations_collaborating_organization_id_fkey (
          id, name, supabase_url, supabase_anon_key, supabase_service_key
        )
      `)
      .eq('id', id)
      .single();
    
    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: 'Collaboration not found'
      });
    }
    
    res.json({
      success: true,
      collaboration: collaboration
    });
    
  } catch (error) {
    console.error('❌ [COLLABORATION] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * POST /api/accordion-sections/collaborations
 * Create a new collaboration
 */
router.post('/', async (req, res) => {
  console.log('🔍 [COLLABORATION] POST /api/accordion-sections/collaborations called');
  console.log('🔍 [COLLABORATION] Request body:', req.body);
  
  try {
    const { primary_organization_id, collaborating_organization_id, shared_sections, agent_sharing_permissions, page_precedence } = req.body;
    
    // Validate required fields
    if (!primary_organization_id || !collaborating_organization_id) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: primary_organization_id and collaborating_organization_id'
      });
    }
    
    // Prevent collaboration with self
    if (primary_organization_id === collaborating_organization_id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot create collaboration with the same organization'
      });
    }
    
    // Check if collaboration already exists
    const { data: existing, error: checkError } = await supabase
      .from('organization_collaborations')
      .select('id')
      .or(`primary_organization_id.eq.${primary_organization_id},collaborating_organization_id.eq.${primary_organization_id}`)
      .or(`primary_organization_id.eq.${collaborating_organization_id},collaborating_organization_id.eq.${collaborating_organization_id}`);
    
    if (checkError) {
      throw new Error(`Database error: ${checkError.message}`);
    }
    
    if (existing && existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Collaboration already exists between these organizations'
      });
    }
    
    // Fetch primary organization database config for caching
    const { data: primaryOrg, error: orgError } = await supabase
      .from('organizations')
      .select('supabase_url, supabase_anon_key, supabase_service_key')
      .eq('id', primary_organization_id)
      .single();
    
    if (orgError) {
      console.warn('⚠️ [COLLABORATION] Could not fetch primary org config:', orgError.message);
    }
    
    // Create collaboration
    const { data: collaboration, error } = await supabase
      .from('organization_collaborations')
      .insert({
        primary_organization_id,
        collaborating_organization_id,
        shared_sections: shared_sections || [],
        agent_sharing_permissions: agent_sharing_permissions || [],
        page_precedence: page_precedence || 'host',
        primary_org_supabase_config: primaryOrg ? {
          url: primaryOrg.supabase_url,
          anon_key: primaryOrg.supabase_anon_key,
          service_key: primaryOrg.supabase_service_key
        } : null,
        context_mapping: {
          'default': 'primary_org_db'
        }
      })
      .select()
      .single();
    
    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    res.status(201).json({
      success: true,
      message: 'Collaboration created successfully',
      collaboration: collaboration
    });
    
  } catch (error) {
    console.error('❌ [COLLABORATION] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * PUT /api/accordion-sections/collaborations/:id
 * Update collaboration
 */
router.put('/:id', async (req, res) => {
  console.log('🔍 [COLLABORATION] PUT /api/accordion-sections/collaborations/:id called');
  console.log('🔍 [COLLABORATION] Collaboration ID:', req.params.id);
  console.log('🔍 [COLLABORATION] Request body:', req.body);
  
  try {
    const { id } = req.params;
    const { shared_sections, agent_sharing_permissions, is_active, page_precedence } = req.body;
    
    // Build update object
    const updateData = {};
    if (shared_sections !== undefined) updateData.shared_sections = shared_sections;
    if (agent_sharing_permissions !== undefined) updateData.agent_sharing_permissions = agent_sharing_permissions;
    if (is_active !== undefined) updateData.is_active = is_active;
    if (page_precedence !== undefined) updateData.page_precedence = page_precedence;
    
    // If shared_sections or agent_sharing_permissions are being updated, 
    // also update the context mapping
    if (shared_sections !== undefined || agent_sharing_permissions !== undefined) {
      updateData.context_mapping = {
        'default': 'primary_org_db',
        ...(shared_sections ? { 'shared_sections': shared_sections } : {}),
        ...(agent_sharing_permissions ? { 'shared_agents': agent_sharing_permissions } : {})
      };
    }
    
    // Update collaboration
    const { data: collaboration, error } = await supabase
      .from('organization_collaborations')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: 'Collaboration not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Collaboration updated successfully',
      collaboration: collaboration
    });
    
  } catch (error) {
    console.error('❌ [COLLABORATION] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * DELETE /api/accordion-sections/collaborations/:id
 * Delete collaboration
 */
router.delete('/:id', async (req, res) => {
  console.log('🔍 [COLLABORATION] DELETE /api/accordion-sections/collaborations/:id called');
  console.log('🔍 [COLLABORATION] Collaboration ID:', req.params.id);
  
  try {
    const { id } = req.params;
    
    // Delete collaboration
    const { error } = await supabase
      .from('organization_collaborations')
      .delete()
      .eq('id', id);
    
    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    res.json({
      success: true,
      message: 'Collaboration deleted successfully'
    });
    
  } catch (error) {
    console.error('❌ [COLLABORATION] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

export default router;

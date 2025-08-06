import express from 'express';
import { createClient } from '@supabase/supabase-js';
const router = express.Router();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Grant document access to users
 * POST /api/document-access/grant
 */
router.post('/grant', async (req, res) => {
  try {
    const {
      documentId,
      documentType,
      documentSource,
      userAccess,
      uploadedBy,
      companyId,
      projectId,
      contractId,
      metadata
    } = req.body;

    console.log('[DocumentAccess] Granting access for document:', documentId);

    // First, create document metadata entry
    const { data: metadataEntry, error: metadataError } = await supabase
      .from('document_metadata')
      .insert([{
        document_id: documentId,
        document_source: documentSource,
        title: metadata?.title || 'Untitled Document',
        description: metadata?.description || '',
        file_type: documentType,
        file_size: metadata?.fileSize || 0,
        uploaded_by: uploadedBy,
        company_id: companyId,
        project_id: projectId,
        contract_id: contractId,
        department: metadata?.department || 'general',
        classification: metadata?.classification || 'internal',
        tags: metadata?.tags || []
      }])
      .select()
      .single();

    if (metadataError) {
      console.error('[DocumentAccess] Error creating metadata:', metadataError);
      return res.status(500).json({
        success: false,
        error: 'Failed to create document metadata',
        details: metadataError.message
      });
    }

    console.log('[DocumentAccess] Created metadata entry:', metadataEntry.id);

    // Grant access to selected users if specified
    if (userAccess && userAccess.selectedUsers && userAccess.selectedUsers.length > 0) {
      const accessEntries = userAccess.selectedUsers.map(userId => ({
        document_id: documentId,
        document_type: documentType,
        document_source: documentSource,
        user_id: userId,
        granted_by: uploadedBy,
        access_level: userAccess.accessLevel || 'read'
      }));

      const { data: accessData, error: accessError } = await supabase
        .from('document_access')
        .insert(accessEntries)
        .select();

      if (accessError) {
        console.error('[DocumentAccess] Error granting user access:', accessError);
        return res.status(500).json({
          success: false,
          error: 'Failed to grant user access',
          details: accessError.message
        });
      }

      console.log(`[DocumentAccess] Granted access to ${accessData.length} users`);
    }

    // Grant department-level access if specified
    if (metadata?.department && metadata.department !== 'general') {
      const { data: deptAccessData, error: deptAccessError } = await supabase
        .from('document_department_access')
        .insert([{
          document_id: documentId,
          document_type: documentType,
          document_source: documentSource,
          department: metadata.department,
          access_level: 'read',
          granted_by: uploadedBy
        }])
        .select();

      if (deptAccessError) {
        console.error('[DocumentAccess] Error granting department access:', deptAccessError);
        // Don't fail the request for department access errors
      } else {
        console.log('[DocumentAccess] Granted department access:', metadata.department);
      }
    }

    res.json({
      success: true,
      message: 'Document access granted successfully',
      documentId,
      metadataId: metadataEntry.id
    });

  } catch (error) {
    console.error('[DocumentAccess] Error in grant endpoint:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

/**
 * Check if user has access to a document
 * GET /api/document-access/check/:documentId/:userId
 */
router.get('/check/:documentId/:userId', async (req, res) => {
  try {
    const { documentId, userId } = req.params;
    const { documentSource = 'flowise' } = req.query;

    console.log(`[DocumentAccess] Checking access for user ${userId} to document ${documentId}`);

    // Use the Supabase function to check access
    const { data: hasAccess, error } = await supabase
      .rpc('user_has_document_access', {
        p_user_id: userId,
        p_document_id: documentId,
        p_document_source: documentSource
      });

    if (error) {
      console.error('[DocumentAccess] Error checking access:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to check document access',
        details: error.message
      });
    }

    res.json({
      success: true,
      hasAccess: hasAccess || false,
      documentId,
      userId
    });

  } catch (error) {
    console.error('[DocumentAccess] Error in check endpoint:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

/**
 * Get all accessible documents for a user
 * GET /api/document-access/user/:userId
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { documentSource } = req.query;

    console.log(`[DocumentAccess] Getting accessible documents for user ${userId}`);

    // Use the Supabase function to get accessible documents
    const { data: accessibleDocs, error } = await supabase
      .rpc('get_user_accessible_documents', {
        p_user_id: userId,
        p_document_source: documentSource || null
      });

    if (error) {
      console.error('[DocumentAccess] Error getting accessible documents:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get accessible documents',
        details: error.message
      });
    }

    res.json({
      success: true,
      documents: accessibleDocs || [],
      userId,
      count: accessibleDocs ? accessibleDocs.length : 0
    });

  } catch (error) {
    console.error('[DocumentAccess] Error in user endpoint:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

/**
 * Update document access permissions
 * PUT /api/document-access/update
 */
router.put('/update', async (req, res) => {
  try {
    const {
      documentId,
      documentSource,
      userAccess,
      departmentAccess,
      roleAccess,
      updatedBy
    } = req.body;

    console.log('[DocumentAccess] Updating access for document:', documentId);

    // Remove existing access permissions
    await supabase
      .from('document_access')
      .delete()
      .eq('document_id', documentId)
      .eq('document_source', documentSource);

    await supabase
      .from('document_department_access')
      .delete()
      .eq('document_id', documentId)
      .eq('document_source', documentSource);

    await supabase
      .from('document_role_access')
      .delete()
      .eq('document_id', documentId)
      .eq('document_source', documentSource);

    // Add new user access permissions
    if (userAccess && userAccess.length > 0) {
      const userAccessEntries = userAccess.map(access => ({
        document_id: documentId,
        document_source: documentSource,
        user_id: access.userId,
        access_level: access.accessLevel || 'read',
        granted_by: updatedBy
      }));

      const { error: userAccessError } = await supabase
        .from('document_access')
        .insert(userAccessEntries);

      if (userAccessError) {
        console.error('[DocumentAccess] Error updating user access:', userAccessError);
        return res.status(500).json({
          success: false,
          error: 'Failed to update user access',
          details: userAccessError.message
        });
      }
    }

    // Add new department access permissions
    if (departmentAccess && departmentAccess.length > 0) {
      const deptAccessEntries = departmentAccess.map(access => ({
        document_id: documentId,
        document_source: documentSource,
        department: access.department,
        access_level: access.accessLevel || 'read',
        granted_by: updatedBy
      }));

      const { error: deptAccessError } = await supabase
        .from('document_department_access')
        .insert(deptAccessEntries);

      if (deptAccessError) {
        console.error('[DocumentAccess] Error updating department access:', deptAccessError);
        return res.status(500).json({
          success: false,
          error: 'Failed to update department access',
          details: deptAccessError.message
        });
      }
    }

    // Add new role access permissions
    if (roleAccess && roleAccess.length > 0) {
      const roleAccessEntries = roleAccess.map(access => ({
        document_id: documentId,
        document_source: documentSource,
        role: access.role,
        access_level: access.accessLevel || 'read',
        granted_by: updatedBy
      }));

      const { error: roleAccessError } = await supabase
        .from('document_role_access')
        .insert(roleAccessEntries);

      if (roleAccessError) {
        console.error('[DocumentAccess] Error updating role access:', roleAccessError);
        return res.status(500).json({
          success: false,
          error: 'Failed to update role access',
          details: roleAccessError.message
        });
      }
    }

    res.json({
      success: true,
      message: 'Document access updated successfully',
      documentId
    });

  } catch (error) {
    console.error('[DocumentAccess] Error in update endpoint:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

/**
 * Remove document access
 * DELETE /api/document-access/remove/:documentId
 */
router.delete('/remove/:documentId', async (req, res) => {
  try {
    const { documentId } = req.params;
    const { documentSource = 'flowise' } = req.query;

    console.log(`[DocumentAccess] Removing access for document ${documentId}`);

    // Remove all access permissions for the document
    const [accessResult, deptResult, roleResult, metadataResult] = await Promise.all([
      supabase
        .from('document_access')
        .delete()
        .eq('document_id', documentId)
        .eq('document_source', documentSource),
      
      supabase
        .from('document_department_access')
        .delete()
        .eq('document_id', documentId)
        .eq('document_source', documentSource),
      
      supabase
        .from('document_role_access')
        .delete()
        .eq('document_id', documentId)
        .eq('document_source', documentSource),
      
      supabase
        .from('document_metadata')
        .delete()
        .eq('document_id', documentId)
        .eq('document_source', documentSource)
    ]);

    // Check for errors
    const errors = [accessResult.error, deptResult.error, roleResult.error, metadataResult.error]
      .filter(error => error !== null);

    if (errors.length > 0) {
      console.error('[DocumentAccess] Errors removing access:', errors);
      return res.status(500).json({
        success: false,
        error: 'Failed to remove document access',
        details: errors.map(e => e.message).join(', ')
      });
    }

    res.json({
      success: true,
      message: 'Document access removed successfully',
      documentId
    });

  } catch (error) {
    console.error('[DocumentAccess] Error in remove endpoint:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

export default router;

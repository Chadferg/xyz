/**
 * Document Management API
 * Provides endpoints for document lifecycle management including
 * update, delete, reprocess, and vector synchronization operations
 */

import { createClient } from '@supabase/supabase-js';
import langchainRecordManager from '../../services/langchainRecordManager.js';

export default async function handler(req, res) {
  const { method } = req;

  try {
    // Initialize Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    switch (method) {
      case 'GET':
        return await handleGet(req, res, supabase);
      case 'PUT':
        return await handleUpdate(req, res, supabase);
      case 'DELETE':
        return await handleDelete(req, res, supabase);
      case 'POST':
        return await handlePost(req, res, supabase);
      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Document management API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
}

/**
 * GET /api/documents/manage
 * Get document statistics and status
 */
async function handleGet(req, res, supabase) {
  const { documentId, action } = req.query;

  if (!documentId) {
    return res.status(400).json({ error: 'Document ID is required' });
  }

  try {
    switch (action) {
      case 'stats':
        const stats = await langchainRecordManager.getDocumentStats(documentId);
        return res.status(200).json({ success: true, stats });

      case 'sync-status':
        await langchainRecordManager.synchronizeVectorStore(documentId);
        const syncStats = await langchainRecordManager.getDocumentStats(documentId);
        return res.status(200).json({ 
          success: true, 
          message: 'Vector store synchronized',
          stats: syncStats 
        });

      default:
        // Get basic document info
        const { data: document, error } = await supabase
          .from('a_00900_doccontrol_documents')
          .select(`
            *,
            embeddings:a_00900_doccontrol_document_embeddings(count),
            jobs:a_00900_doccontrol_langchain_jobs(*)
          `)
          .eq('id', documentId)
          .single();

        if (error) {
          return res.status(404).json({ error: 'Document not found' });
        }

        return res.status(200).json({ success: true, document });
    }
  } catch (error) {
    console.error('Error in GET handler:', error);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * PUT /api/documents/manage
 * Update document and optionally reprocess
 */
async function handleUpdate(req, res, supabase) {
  const { documentId, updates, reprocessEmbeddings = false } = req.body;

  if (!documentId) {
    return res.status(400).json({ error: 'Document ID is required' });
  }

  if (!updates || typeof updates !== 'object') {
    return res.status(400).json({ error: 'Updates object is required' });
  }

  try {
    const updatedDocument = await langchainRecordManager.updateDocument(
      documentId, 
      updates, 
      reprocessEmbeddings
    );

    return res.status(200).json({
      success: true,
      message: reprocessEmbeddings 
        ? 'Document updated and marked for reprocessing'
        : 'Document updated successfully',
      document: updatedDocument
    });
  } catch (error) {
    console.error('Error updating document:', error);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * DELETE /api/documents/manage
 * Delete document and associated vectors
 */
async function handleDelete(req, res, supabase) {
  const { documentId, deleteFromStorage = false } = req.body;

  if (!documentId) {
    return res.status(400).json({ error: 'Document ID is required' });
  }

  try {
    await langchainRecordManager.deleteDocument(documentId, { deleteFromStorage });

    return res.status(200).json({
      success: true,
      message: 'Document deleted successfully',
      documentId
    });
  } catch (error) {
    console.error('Error deleting document:', error);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * POST /api/documents/manage
 * Perform bulk operations and management tasks
 */
async function handlePost(req, res, supabase) {
  const { action, documentIds, options = {} } = req.body;

  if (!action) {
    return res.status(400).json({ error: 'Action is required' });
  }

  try {
    switch (action) {
      case 'bulk-delete':
        if (!documentIds || !Array.isArray(documentIds)) {
          return res.status(400).json({ error: 'Document IDs array is required' });
        }

        const deleteResults = await langchainRecordManager.bulkDelete(documentIds, options);
        return res.status(200).json({
          success: true,
          message: `Bulk delete completed for ${documentIds.length} documents`,
          results: deleteResults
        });

      case 'bulk-reprocess':
        if (!documentIds || !Array.isArray(documentIds)) {
          return res.status(400).json({ error: 'Document IDs array is required' });
        }

        const reprocessResults = await langchainRecordManager.bulkReprocess(documentIds);
        return res.status(200).json({
          success: true,
          message: `Bulk reprocessing initiated for ${documentIds.length} documents`,
          results: reprocessResults
        });

      case 'cleanup-orphaned':
        await langchainRecordManager.cleanupOrphanedRecords();
        return res.status(200).json({
          success: true,
          message: 'Orphaned records cleanup completed'
        });

      case 'reprocess':
        const { documentId } = req.body;
        if (!documentId) {
          return res.status(400).json({ error: 'Document ID is required for reprocessing' });
        }

        await langchainRecordManager.markForReprocessing(documentId);
        return res.status(200).json({
          success: true,
          message: 'Document marked for reprocessing',
          documentId
        });

      case 'delete-embeddings':
        const { documentId: docId } = req.body;
        if (!docId) {
          return res.status(400).json({ error: 'Document ID is required' });
        }

        await langchainRecordManager.deleteEmbeddings(docId);
        return res.status(200).json({
          success: true,
          message: 'Document embeddings deleted',
          documentId: docId
        });

      case 'sync-vector-store':
        const { documentId: syncDocId } = req.body;
        if (!syncDocId) {
          return res.status(400).json({ error: 'Document ID is required' });
        }

        await langchainRecordManager.synchronizeVectorStore(syncDocId);
        return res.status(200).json({
          success: true,
          message: 'Vector store synchronized',
          documentId: syncDocId
        });

      default:
        return res.status(400).json({ error: `Unknown action: ${action}` });
    }
  } catch (error) {
    console.error(`Error performing action ${action}:`, error);
    return res.status(500).json({ error: error.message });
  }
}

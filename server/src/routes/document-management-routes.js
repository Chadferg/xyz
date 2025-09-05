import express from "express";
import {
  upsertToFlowise,
  uploadToBucket,
  getDocumentStores,
  getFlowiseDocumentStores,
  getDocumentsByStore,
  getAllDocuments,
  processDocument,
  uploadMiddleware,
} from "../controllers/document-management-controller.js";

// Enhanced controllers for advanced features
import {
  advancedDocumentSearch,
  getDocumentStatistics,
  bulkUpdateDocuments,
  bulkDeleteDocuments,
  exportDocuments,
  validateDocumentFilters,
  getDashboardMetrics,
  getOrganizationStatistics,
  getUserActivityMetrics,
  getProcessingStatusDistribution,
  getSizeAndTypeAnalysis
} from "../controllers/advanced-document-management.js";

// Enhanced version control with approval workflows
// Temporarily disabled for deployment fix - re-enable after resolving express-validator issue
// const enhancedVersionControlController = await import("../controllers/enhanced-version-control.js").then(m => m.default || m);

const router = express.Router();

// ============================================================================
// EXISTING API ROUTES (Enhanced)
// ============================================================================

// Route to upsert document to Flowise Document Store
// POST /api/documents/upsert-to-flowise
router.post("/documents/upsert-to-flowise", uploadMiddleware, upsertToFlowise);

// Route to upload document to Supabase bucket
// POST /api/documents/upload-to-bucket
router.post("/documents/upload-to-bucket", uploadMiddleware, uploadToBucket);

// Route to get all active document stores (local + Flowise)
// GET /api/documents/stores
router.get("/documents/stores", getDocumentStores);

// Route to get Flowise document stores directly
// GET /api/documents/flowise-stores
router.get("/documents/flowise-stores", getFlowiseDocumentStores);

// Route to get all documents from doccontrol table
// GET /api/documents/all
router.get("/documents/all", getAllDocuments);

// Route to get documents by store ID
// GET /api/documents/stores/:storeId/documents
router.get("/documents/stores/:storeId/documents", getDocumentsByStore);

// Route to process document using alternative pipeline
// POST /api/documents/process
router.post("/documents/process", uploadMiddleware, processDocument);

// ============================================================================
// ADVANCED FILTERING & SEARCH APIs
// ============================================================================

// Advanced document search with complex filter combinations
// POST /api/documents/advanced-search
router.post("/documents/advanced-search", advancedDocumentSearch);

// Validate filter combinations for UI feedback
// POST /api/documents/validate-filters
router.post("/documents/validate-filters", validateDocumentFilters);

// Search with Record Manager integration (leverages vector search)
// POST /api/documents/record-manager-search
router.post("/documents/record-manager-search", async (req, res) => {
  try {
    // This will use the enhanced search functions we just deployed
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .rpc('hybrid_search_record_manager_documents', {
        query_text: req.body.query,
        similarity_threshold: req.body.threshold || 0.7,
        limit_count: req.body.limit || 100,
        user_id_param: req.body.userId
      });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('[Record Manager Search]', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================================
// STATISTICS & DASHBOARD METRICS APIs
// ============================================================================

// Comprehensive dashboard metrics (replaces frontend calculations)
// GET /api/documents/dashboard/metrics
router.get("/documents/dashboard/metrics", getDashboardMetrics);

// Document statistics by organization
// GET /api/documents/statistics/organization/:orgId
router.get("/documents/statistics/organization/:orgId", getOrganizationStatistics);

// User activity metrics for dashboard
// GET /api/documents/statistics/user-activity/:userId
router.get("/documents/statistics/user-activity/:userId", getUserActivityMetrics);

// Processing status distribution (for charts)
// GET /api/documents/statistics/processing-status
router.get("/documents/statistics/processing-status", getProcessingStatusDistribution);

// Size and type analysis for storage insights
// GET /api/documents/statistics/size-type-analysis
router.get("/documents/statistics/size-type-analysis", getSizeAndTypeAnalysis);

// Records Manager integration metrics
// GET /api/documents/statistics/record-manager
router.get("/documents/statistics/record-manager", async (req, res) => {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.rpc('get_record_manager_table_config');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('[Record Manager Stats]', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================================
// BULK OPERATIONS APIs
// ============================================================================

// Bulk update documents (status, confidentiality, tags, etc.)
// PUT /api/documents/bulk-update
router.put("/documents/bulk-update", bulkUpdateDocuments);

// Bulk delete documents (with cascade to embeddings and jobs)
// DELETE /api/documents/bulk-delete
router.delete("/documents/bulk-delete", bulkDeleteDocuments);

// Bulk export documents (ZIP with metadata)
// POST /api/documents/bulk-export
router.post("/documents/bulk-export", exportDocuments);

// Bulk process documents (trigger Record Manager jobs)
// POST /api/documents/bulk-process
router.post("/documents/bulk-process", async (req, res) => {
  try {
    const { documentIds, action } = req.body;
    const supabase = getSupabaseClient();

    let result;
    switch (action) {
      case 'vectorize':
        // Create jobs for vector processing
        result = await Promise.all(documentIds.map(docId =>
          supabase.from('a_00900_doccontrol_langchain_jobs').insert({
            document_id: docId,
            job_type: 'embedding_generation',
            status: 'pending'
          })
        ));
        break;

      case 'analyze':
        // Create jobs for AI analysis
        result = await Promise.all(documentIds.map(docId =>
          supabase.from('a_00900_doccontrol_langchain_jobs').insert({
            document_id: docId,
            job_type: 'document_analysis',
            status: 'pending'
          })
        ));
        break;

      case 'reprocess':
        // Reset and reprocess
        result = await Promise.all(documentIds.map(docId =>
          supabase.from('a_00900_doccontrol_langchain_jobs').insert({
            document_id: docId,
            job_type: 'complete_reprocessing',
            status: 'pending'
          })
        ));
        break;

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    res.json({
      success: true,
      processed: documentIds.length,
      action,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Bulk Process]', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================================
// RECORD MANAGER INTEGRATION APIs
// ============================================================================

// Get document with full Record Manager metadata
// GET /api/documents/record-manager/:documentId
router.get("/documents/record-manager/:documentId", async (req, res) => {
  try {
    const { documentId } = req.params;
    const supabase = getSupabaseClient();

    // Get document with all related metadata
    const { data: docData, error: docError } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('*')
      .eq('id', documentId)
      .single();

    if (docError) throw docError;

    // Get embeddings count
    const { count: embeddingCount } = await supabase
      .from('a_00900_doccontrol_document_embeddings')
      .select('*', { count: 'exact', head: true })
      .eq('document_id', documentId);

    // Get processing jobs
    const { data: jobs } = await supabase
      .from('a_00900_doccontrol_langchain_jobs')
      .select('*')
      .eq('document_id', documentId)
      .order('created_at', { ascending: false });

    // Get user LangChain settings (if exists)
    let userSettings = null;
    if (req.query.userId) {
      const { data: settings } = await supabase
        .from('a_0900_user_langchain_settings')
        .select('*')
        .eq('user_id', req.query.userId)
        .single();
      userSettings = settings;
    }

    res.json({
      document: docData,
      metadata: {
        embedding_count: embeddingCount || 0,
        jobs_count: jobs?.length || 0,
        jobs: jobs || [],
        user_settings: userSettings
      }
    });
  } catch (error) {
    console.error('[Record Manager Document]', error);
    res.status(500).json({ error: error.message });
  }
});

// Bulk Record Manager operations
// POST /api/documents/record-manager/bulk-jobs
router.post("/documents/record-manager/bulk-jobs", async (req, res) => {
  try {
    const { operation, documentIds, config } = req.body;
    const supabase = getSupabaseClient();

    const results = [];

    for (const documentId of documentIds) {
      switch (operation) {
        case 'create_job':
          const { data: jobResult, error: jobError } = await supabase
            .from('a_00900_doccontrol_langchain_jobs')
            .insert({
              document_id: documentId,
              job_type: config.jobType || 'embedding_generation',
              job_config: config,
              status: 'pending'
            })
            .select()
            .single();

          if (jobError) {
            results.push({ documentId, success: false, error: jobError.message });
          } else {
            results.push({ documentId, success: true, job: jobResult });
          }
          break;

        case 'cancel_jobs':
          const { error: cancelError } = await supabase
            .from('a_00900_doccontrol_langchain_jobs')
            .update({ status: 'cancelled' })
            .eq('document_id', documentId)
            .eq('status', 'pending');

          results.push({
            documentId,
            success: !cancelError,
            error: cancelError?.message
          });
          break;

        default:
          results.push({
            documentId,
            success: false,
            error: `Unknown operation: ${operation}`
          });
      }
    }

    res.json({
      operation,
      total: documentIds.length,
      successful: results.filter(r => r.success).length,
      results
    });
  } catch (error) {
    console.error('[Bulk Record Manager Jobs]', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================================
// UTILITY APIS FOR FRONTEND INTEGRATION
// ============================================================================

// Get filter suggestions based on existing data
// GET /api/documents/filter-suggestions
router.get("/documents/filter-suggestions", async (req, res) => {
  try {
    const supabase = getSupabaseClient();

    const [
      { data: tags },
      { data: statuses },
      { data: types },
      { data: creators }
    ] = await Promise.all([
      supabase.from('a_00900_doccontrol_documents')
        .select('tags')
        .not('tags', 'is', null)
        .limit(1000),

      supabase.from('a_00900_doccontrol_documents')
        .select('status')
        .not('status', 'is', null),

      supabase.from('a_00900_doccontrol_documents')
        .select('langchain_loader_type')
        .not('langchain_loader_type', 'is', null),

      supabase.from('a_00900_doccontrol_documents')
        .select('created_by')
        .not('created_by', 'is', null)
        .limit(500)
    ]);

    // Process tags (array aggregation)
    const uniqueTags = [...new Set(
      tags?.flatMap(d => d.tags || []) || []
    )].filter(t => t).sort();

    // Process other fields
    const uniqueStatuses = [...new Set(statuses?.map(d => d.status) || [])]
      .filter(s => s).sort();

    const uniqueTypes = [...new Set(types?.map(d => d.langchain_loader_type) || [])]
      .filter(t => t).sort().slice(0, 10);

    res.json({
      tags: uniqueTags,
      statuses: uniqueStatuses,
      loaderTypes: uniqueTypes,
      filters: {
        confidentialityLevels: ['public', 'internal', 'confidential', 'restricted'],
        processingStatuses: ['draft', 'pending', 'processing', 'completed', 'failed'],
        dateRanges: ['today', 'week', 'month', 'quarter', 'year']
      }
    });
  } catch (error) {
    console.error('[Filter Suggestions]', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================================================
// ROUTING SYSTEM APIs (PATH GENERATION & AUTO-ROUTING)
// ============================================================================

// Route management endpoints
// GET  /api/routing/routes           // Get all routing rules
// POST /api/routing/routes           // Create new routing rule
// GET  /api/routing/routes/:id       // Get specific routing rule
// PUT  /api/routing/routes/:id       // Update routing rule
// DELETE /api/routing/routes/:id     // Delete routing rule
// POST /api/routing/routes/:id/test  // Test routing rule

// Discipline-document path management endpoints
// GET  /api/discipline-document-paths                     // Get all path mappings
// POST /api/discipline-document-paths                     // Create new path mapping
// GET  /api/discipline-document-paths/discipline/:discId  // Get paths by discipline
// GET  /api/discipline-document-paths/documents/:docId    // Get paths by document type
// PUT  /api/discipline-document-paths/:id                 // Update path mapping
// DELETE /api/discipline-document-paths/:id               // Delete path mapping

// Path generation and validation endpoints
// POST /api/pathing/generate                              // Generate path dynamically
// POST /api/pathing/validate                               // Validate path configuration
// POST /api/pathing/preview                               // Preview path generation result

// ============================================================================
// DOCUMENT NUMBERING SYSTEM APIs
// ============================================================================

// Document number management endpoints
// GET  /api/document-numbers                             // Get number configurations
// POST /api/document-numbers                              // Create number configuration
// GET  /api/document-numbers/:id                          // Get specific configuration
// PUT  /api/document-numbers/:id                          // Update configuration
// DELETE /api/document-numbers/:id                        // Delete configuration
// POST /api/document-numbers/:id/generate                 // Generate next number

// Number pattern management endpoints
// GET  /api/document-numbers/patterns                     // Get saved patterns
// POST /api/document-numbers/patterns                     // Save new pattern
// GET  /api/document-numbers/patterns/:id                 // Get pattern details
// PUT  /api/document-numbers/patterns/:id                 // Update pattern
// DELETE /api/document-numbers/patterns/:id               // Delete pattern

// Number validation and preview endpoints
// POST /api/document-numbers/validate-pattern             // Validate pattern configuration
// POST /api/document-numbers/preview                       // Preview number generation

// ============================================================================
// ENHANCED VERSION CONTROL APIs (Approval Workflows + Governance)
// ============================================================================

// Create version with approval workflow (if major version)
// POST /api/version-control/:documentId/versions
// router.post("/version-control/:documentId/versions", async (req, res) => {
//   await enhancedVersionControlController.createVersionWithApproval(req, res);
// });

// Approve version (Document Control role required)
// POST /api/version-control/:versionId/approve
// router.post("/version-control/:versionId/approve", async (req, res) => {
//   await enhancedVersionControlController.approveVersion(req, res);
// });

// Generate visual diff for version comparison (integrates with compare engine)
// POST /api/version-control/:versionId/generate-diff
// router.post("/version-control/:versionId/generate-diff", async (req, res) => {
//   await enhancedVersionControlController.generateVisualDiff(req, res);
// });

// Enhanced version history with governance metadata and pagination
// GET /api/version-control/:documentId/history
// router.get("/version-control/:documentId/history", async (req, res) => {
//   await enhancedVersionControlController.getVersionHistory(req, res);
// });

// Execute retention policy cleanup (admin function)
// POST /api/version-control/retention/cleanup
// router.post("/version-control/retention/cleanup", async (req, res) => {
//   await enhancedVersionControlController.executeRetentionCleanup(req, res);
// });

// ============================================================================
// LEGACY VERSION CONTROL APIs (KEEP FOR BACKWARDS COMPATIBILITY)
// ============================================================================

// Legacy routes to maintain existing functionality (add as needed)

export default router;

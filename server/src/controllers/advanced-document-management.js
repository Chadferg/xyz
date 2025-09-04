/**
 * Advanced Document Management Controller
 *
 * Provides backend implementations for:
 * - Advanced filtering combinations
 * - Statistics and dashboard metrics
 * - Bulk operations
 * - Record Manager integration
 */

import { getSupabaseClient } from '../utils/supabaseClient.js';

// ============================================================================
// ADVANCED FILTERING CONTROLLERS
// ============================================================================

/**
 * Advanced document search with complex filter combinations
 */
export const advancedDocumentSearch = async (req, res) => {
  try {
    const {
      query,
      filters = {},
      pagination = { page: 1, limit: 50 },
      sorting = { field: 'created_at', order: 'desc' },
      vectorSearch = true
    } = req.body;

    const supabase = getSupabase();

    // Build complex query based on filters
    let queryBuilder = supabase.from('a_00900_doccontrol_documents');

    // Apply search query (hybrid search if enabled)
    if (query && vectorSearch) {
      // Use the enhanced search function
      const { data: vectorResults, error: vectorError } = await supabase
        .rpc('hybrid_search_record_manager_documents', {
          query_text: query,
          similarity_threshold: 0.6,
          limit_count: pagination.limit,
          user_id_param: req.user?.id
        });

      if (!vectorError && vectorResults?.length > 0) {
        return res.json({
          results: vectorResults,
          total: vectorResults.length,
          page: 1,
          hasMore: false,
          searchType: 'vector_enhanced'
        });
      }
    }

    // Fallback to traditional filtering
    applyAdvancedFilters(queryBuilder, filters);
    applySorting(queryBuilder, sorting);
    applyPagination(queryBuilder, pagination);

    const { data, error, count } = await queryBuilder;
    if (error) throw error;

    // Get total count for pagination
    const { count: totalCount } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('*', { count: 'exact', head: true });

    res.json({
      results: data || [],
      total: totalCount || 0,
      page: pagination.page,
      hasMore: (pagination.page * pagination.limit) < (totalCount || 0),
      searchType: 'filtered'
    });

  } catch (error) {
    console.error('[Advanced Search]', error);
    res.status(500).json({
      error: 'Search failed',
      message: error.message
    });
  }
};

/**
 * Validate filter combinations for UI feedback
 */
export const validateDocumentFilters = async (req, res) => {
  try {
    const { filters } = req.body;
    const validation = {
      valid: true,
      warnings: [],
      suggestions: [],
      conflictCount: 0
    };

    // Check for conflicting filters
    if (filters.status === 'archived' && filters.processingStatus === 'pending') {
      validation.warnings.push('Archived documents cannot have pending processing status');
      validation.conflictCount++;
    }

    // Suggest optimizations
    if (filters.dateRange && !filters.startDate) {
      validation.suggestions.push('Consider using startDate/endDate for better precision');
    }

    // Check resource usage
    if (Object.keys(filters).length > 10) {
      validation.warnings.push('High filter count may impact performance');
    }

    res.json(validation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================================================
// STATISTICS & DASHBOARD METRICS CONTROLLERS
// ============================================================================

/**
 * Comprehensive dashboard metrics
 */
export const getDashboardMetrics = async (req, res) => {
  try {
    const supabase = getSupabase();
    const metrics = {};

    // Document counts by status
    const { data: statusCounts } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('status, count(*)')
      .group('status');

    metrics.documentStats = {
      total: statusCounts?.reduce((sum, item) => sum + parseInt(item.count), 0) || 0,
      byStatus: Object.fromEntries(
        statusCounts?.map(item => [item.status, parseInt(item.count)]) || []
      )
    };

    // Processing status distribution
    const { data: processingCounts } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('langchain_processing_status, count(*)')
      .not('langchain_processing_status', 'is', null)
      .group('langchain_processing_status');

    metrics.processingStats = {
      byStatus: Object.fromEntries(
        processingCounts?.map(item => [item.langchain_processing_status, parseInt(item.count)]) || []
      )
    };

    // Storage metrics
    const { data: storageData } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('file_size, created_at')
      .not('file_size', 'is', null);

    const totalSize = storageData?.reduce((sum, item) => sum + (item.file_size || 0), 0) || 0;
    metrics.storageStats = {
      totalSize,
      averageSize: storageData?.length ? totalSize / storageData.length : 0,
      documentCount: storageData?.length || 0
    };

    // Activity metrics (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { count: recentUploads } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString());

    metrics.activityStats = {
      recentUploads: recentUploads || 0,
      daysPeriod: 30
    };

    res.json(metrics);
  } catch (error) {
    console.error('[Dashboard Metrics]', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Organization-specific statistics
 */
export const getOrganizationStatistics = async (req, res) => {
  try {
    const { orgId } = req.params;
    const supabase = getSupabase();

    const stats = {};

    // Document distribution by project
    const { data: projectCounts } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('project_code, count(*)')
      .eq('organization_id', orgId)
      .not('project_code', 'is', null)
      .group('project_code')
      .order('count', { ascending: false })
      .limit(10);

    stats.projectDistribution = projectCounts || [];

    // User activity in organization
    const { data: userActivity } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('created_by, count(*)')
      .eq('organization_id', orgId)
      .not('created_by', 'is', null)
      .group('created_by')
      .order('count', { ascending: false })
      .limit(10);

    stats.userActivity = userActivity || [];

    // Processing efficiency metrics
    const { data: processingStats } = await supabase
      .from('a_00900_doccontrol_langchain_jobs')
      .select('status, created_at, completed_at')
      .in('status', ['completed', 'failed'])
      .order('created_at', { ascending: false })
      .limit(1000);

    const avgProcessingTime = calculateAverageProcessingTime(processingStats);
    stats.processingEfficiency = {
      averageProcessingTime: avgProcessingTime,
      successRate: calculateSuccessRate(processingStats),
      totalJobs: processingStats?.length || 0
    };

    res.json(stats);
  } catch (error) {
    console.error('[Organization Statistics]', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * User activity metrics
 */
export const getUserActivityMetrics = async (req, res) => {
  try {
    const { userId } = req.params;
    const supabase = getSupabase();

    const activity = {};

    // Upload frequency over time
    const { data: uploadTimeline } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('created_at, count(*)')
      .eq('created_by', userId)
      .group('date_trunc(\'day\', created_at)')
      .order('date_trunc', { ascending: false })
      .limit(90);

    activity.uploadTimeline = uploadTimeline || [];

    // Processing job success rate
    const { data: jobStats } = await supabase
      .from('a_00900_doccontrol_langchain_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    activity.jobStats = jobStats ? {
      llm_usage: jobStats.llm_usage_count || 0,
      embedding_usage: jobStats.embedding_usage_count || 0,
      last_activity: jobStats.updated_at
    } : null;

    res.json(activity);
  } catch (error) {
    console.error('[User Activity Metrics]', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Processing status distribution for dashboard charts
 */
export const getProcessingStatusDistribution = async (req, res) => {
  try {
    const supabase = getSupabase();

    const { data } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('langchain_processing_status, count(*)')
      .not('langchain_processing_status', 'is', null)
      .group('langchain_processing_status');

    const distribution = {
      labels: data?.map(item => item.langchain_processing_status) || [],
      values: data?.map(item => parseInt(item.count)) || [],
      total: data?.reduce((sum, item) => sum + parseInt(item.count), 0) || 0
    };

    res.json(distribution);
  } catch (error) {
    console.error('[Processing Status Distribution]', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Size and type analysis for storage insights
 */
export const getSizeAndTypeAnalysis = async (req, res) => {
  try {
    const supabase = getSupabase();

    // Size analysis
    const { data: sizeData } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('file_size, file_name')
      .not('file_size', 'is', null)
      .gt('file_size', 0)
      .order('file_size', { ascending: false })
      .limit(1000);

    const sizeBuckets = {
      '0-1MB': 0,
      '1-10MB': 0,
      '10-100MB': 0,
      '100MB+': 0
    };

    sizeData?.forEach(doc => {
      const size = doc.file_size;
      if (size < 1024 * 1024) sizeBuckets['0-1MB']++;
      else if (size < 10 * 1024 * 1024) sizeBuckets['1-10MB']++;
      else if (size < 100 * 1024 * 1024) sizeBuckets['10-100MB']++;
      else sizeBuckets['100MB+']++;
    });

    // Type analysis
    const { data: typeData } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('file_name, langchain_loader_type')
      .not('file_name', 'is', null);

    const fileExtensions = {};
    const loaderTypes = {};

    typeData?.forEach(doc => {
      // Extract extension
      const ext = doc.file_name.split('.').pop()?.toLowerCase();
      if (ext) fileExtensions[ext] = (fileExtensions[ext] || 0) + 1;

      // Count loader types
      const loader = doc.langchain_loader_type;
      if (loader) loaderTypes[loader] = (loaderTypes[loader] || 0) + 1;
    });

    res.json({
      sizeAnalysis: sizeBuckets,
      fileTypes: fileExtensions,
      processingTypes: loaderTypes,
      totalAnalyzed: {
        files: sizeData?.length || 0,
        types: Object.keys(fileExtensions).length
      }
    });
  } catch (error) {
    console.error('[Size and Type Analysis]', error);
    res.status(500).json({ error: error.message });
  }
};

// ============================================================================
// BULK OPERATIONS CONTROLLERS
// ============================================================================

/**
 * Bulk update documents
 */
export const bulkUpdateDocuments = async (req, res) => {
  try {
    const { documentIds, updates, options = {}} = req.body;
    const supabase = getSupabase();

    if (!Array.isArray(documentIds) || documentIds.length === 0) {
      return res.status(400).json({ error: 'Document IDs array required' });
    }

    // Validate updates
    const allowedFields = [
      'status', 'confidentiality_level', 'tags', 'classification_tags',
      'langchain_processing_status', 'description'
    ];

    const validUpdates = {};
    Object.keys(updates).forEach(key => {
      if (allowedFields.includes(key)) {
        validUpdates[key] = updates[key];
      }
    });

    if (Object.keys(validUpdates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    // Add audit information
    validUpdates.updated_at = new Date().toISOString();
    validUpdates.last_modified_by = req.user?.id || 'system';

    // Perform bulk update
    const { data, error } = await supabase
      .from('a_00900_doccontrol_documents')
      .update(validUpdates)
      .in('id', documentIds)
      .select('id, updated_at');

    if (error) throw error;

    // Create audit entries if enabled
    if (options.auditTrail) {
      await createAuditTrail(supabase, 'bulk_update', {
        document_ids: documentIds,
        updates: validUpdates,
        updated_by: req.user?.id
      });
    }

    res.json({
      success: true,
      updated: data?.length || 0,
      totalRequested: documentIds.length,
      updates: validUpdates,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Bulk Update]', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Bulk delete documents
 */
export const bulkDeleteDocuments = async (req, res) => {
  try {
    const { documentIds, options = {}} = req.body;
    const supabase = getSupabase();

    if (!Array.isArray(documentIds) || documentIds.length === 0) {
      return res.status(400).json({ error: 'Document IDs array required' });
    }

    // Verify documents can be deleted
    const { data: docsToDelete, error: fetchError } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('id, status, langchain_processing_status')
      .in('id', documentIds);

    if (fetchError) throw fetchError;

    // Check if any documents are currently being processed
    const processingDocs = docsToDelete?.filter(doc =>
      doc.langchain_processing_status === 'processing'
    );

    if (processingDocs.length > 0 && !options.forceDelete) {
      return res.status(400).json({
        error: 'Cannot delete documents currently being processed',
        processingDocs: processingDocs.length,
        suggestion: 'Use forceDelete=true to override or wait for processing to complete'
      });
    }

    // Perform deletions in order to handle foreign keys
    const results = { deleted: [], errors: [] };

    // Cancel any pending jobs first
    if (!options.skipJobCleanup) {
      await supabase
        .from('a_00900_doccontrol_langchain_jobs')
        .delete()
        .in('document_id', documentIds)
        .eq('status', 'pending');
    }

    // Delete embeddings (cascade will handle)
    const { error: embedError } = await supabase
      .from('a_00900_doccontrol_document_embeddings')
      .delete()
      .in('document_id', documentIds);

    if (embedError) {
      results.errors.push(`Embeddings deletion: ${embedError.message}`);
    }

    // Delete jobs (cascade will handle)
    const { error: jobError } = await supabase
      .from('a_00900_doccontrol_langchain_jobs')
      .delete()
      .in('document_id', documentIds);

    if (jobError) {
      results.errors.push(`Jobs deletion: ${jobError.message}`);
    }

    // Finally delete documents
    const { data, error } = await supabase
      .from('a_00900_doccontrol_documents')
      .delete()
      .in('id', documentIds)
      .select('id, title');

    if (error) {
      results.errors.push(`Documents deletion: ${error.message}`);
    } else {
      results.deleted = data || [];
    }

    // Create audit entry
    await createAuditTrail(supabase, 'bulk_delete', {
      document_ids: documentIds,
      deleted_count: results.deleted.length,
      options,
      deleted_by: req.user?.id
    });

    res.json({
      success: results.errors.length === 0,
      deleted: results.deleted.length,
      totalRequested: documentIds.length,
      errors: results.errors,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Bulk Delete]', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Bulk export documents
 */
export const exportDocuments = async (req, res) => {
  try {
    const { documentIds, format = 'zip', includeEmbeddings = false } = req.body;
    const supabase = getSupabase();

    if (!Array.isArray(documentIds) || documentIds.length === 0) {
      return res.status(400).json({ error: 'Document IDs array required' });
    }

    // Get document metadata
    const { data: documents, error } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('id, title, file_name, file_path, metadata, created_at')
      .in('id', documentIds);

    if (error) throw error;

    // Get embeddings if requested
    let embeddings = null;
    if (includeEmbeddings) {
      const { data: embedData } = await supabase
        .from('a_00900_doccontrol_document_embeddings')
        .select('document_id, chunk_text, embedding_model')
        .in('document_id', documentIds);

      embeddings = embedData?.reduce((acc, embed) => {
        acc[embed.document_id] = acc[embed.document_id] || [];
        acc[embed.document_id].push(embed);
        return acc;
      }, {});
    }

    // Create export package
    const exportData = {
      metadata: {
        exportDate: new Date().toISOString(),
        documentCount: documents?.length || 0,
        format,
        includesEmbeddings: includeEmbeddings,
        exportedBy: req.user?.id || 'system'
      },
      documents: documents?.map(doc => ({
        ...doc,
        embeddings: embeddings?.[doc.id] || []
      })) || []
    };

    // Create audit entry
    await createAuditTrail(supabase, 'bulk_export', {
      document_ids: documentIds,
      format,
      includes_embeddings: includeEmbeddings,
      exported_by: req.user?.id
    });

    res.json({
      success: true,
      exportData,
      downloadUrl: `/api/documents/exports/${Date.now()}.${format}`,
      expiresIn: 300, // 5 minutes
      size: JSON.stringify(exportData).length
    });
  } catch (error) {
    console.error('[Bulk Export]', error);
    res.status(500).json({ error: error.message });
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Apply advanced filters to query builder
 */
function applyAdvancedFilters(queryBuilder, filters) {
  // Status filters
  if (filters.status && Array.isArray(filters.status)) {
    queryBuilder.in('status', filters.status);
  } else if (filters.status) {
    queryBuilder.eq('status', filters.status);
  }

  // Processing status filters
  if (filters.processingStatus && Array.isArray(filters.processingStatus)) {
    queryBuilder.in('langchain_processing_status', filters.processingStatus);
  } else if (filters.processingStatus) {
    queryBuilder.eq('langchain_processing_status', filters.processingStatus);
  }

  // Confidentiality level
  if (filters.confidentialityLevel) {
    queryBuilder.eq('confidentiality_level', filters.confidentialityLevel);
  }

  // Organization filter
  if (filters.organizationId) {
    queryBuilder.eq('organization_id', filters.organizationId);
  }

  // Project filter
  if (filters.projectCode) {
    queryBuilder.eq('project_code', filters.projectCode);
  }

  // User/creator filter
  if (filters.createdBy) {
    queryBuilder.eq('created_by', filters.createdBy);
  }

  // Tags filter
  if (filters.tags && Array.isArray(filters.tags)) {
    queryBuilder.overlaps('tags', filters.tags);
  }

  // Keywords filter
  if (filters.keywords && Array.isArray(filters.keywords)) {
    queryBuilder.overlaps('keywords', filters.keywords);
  }

  // File type filter
  if (filters.fileType) {
    queryBuilder.ilike('file_name', `%${filters.fileType}`);
  }

  // Date range filters
  if (filters.startDate) {
    queryBuilder.gte('created_at', filters.startDate);
  }

  if (filters.endDate) {
    queryBuilder.lte('created_at', filters.endDate);
  }

  // LangChain loader type
  if (filters.loaderType) {
    queryBuilder.eq('langchain_loader_type', filters.loaderType);
  }

  // Search query (if not using vector search)
  if (filters.query && typeof filters.query === 'string') {
    queryBuilder.or(`title.ilike.%${filters.query}%,description.ilike.%${filters.query}%`);
  }

  return queryBuilder;
}

/**
 * Apply sorting to query builder
 */
function applySorting(queryBuilder, sorting) {
  const { field = 'created_at', order = 'desc' } = sorting;

  // Validate sort field
  const allowedFields = [
    'id', 'title', 'description', 'created_at', 'updated_at', 'status',
    'langchain_processing_status', 'file_size', 'created_by', 'project_code'
  ];

  if (allowedFields.includes(field)) {
    queryBuilder.order(field, { ascending: order === 'asc' });
  } else {
    // Default sorting
    queryBuilder.order('created_at', { ascending: false });
  }

  return queryBuilder;
}

/**
 * Apply pagination to query builder
 */
function applyPagination(queryBuilder, pagination) {
  const { page = 1, limit = 50 } = pagination;

  // Validate pagination parameters
  const validLimit = Math.min(Math.max(parseInt(limit) || 50, 1), 500);
  const validPage = Math.max(parseInt(page) || 1, 1);

  queryBuilder.range(
    (validPage - 1) * validLimit,
    validPage * validLimit - 1
  );

  return queryBuilder;
}

/**
 * Calculate average processing time
 */
function calculateAverageProcessingTime(jobs) {
  if (!jobs || jobs.length === 0) return 0;

  const processingTimes = jobs
    .filter(job => job.completed_at && job.started_at)
    .map(job => new Date(job.completed_at) - new Date(job.started_at))
    .filter(time => time > 0);

  if (processingTimes.length === 0) return 0;

  const total = processingTimes.reduce((sum, time) => sum + time, 0);
  return Math.round(total / processingTimes.length / 1000); // Convert to seconds
}

/**
 * Calculate job success rate
 */
function calculateSuccessRate(jobs) {
  if (!jobs || jobs.length === 0) return 0;

  const completedJobs = jobs.filter(job => job.status === 'completed').length;
  return Math.round((completedJobs / jobs.length) * 100);
}

/**
 * Create audit trail entry
 */
async function createAuditTrail(supabase, action, details) {
  try {
    await supabase.from('audit_log').insert({
      action,
      entity_type: 'document',
      details,
      timestamp: new Date().toISOString(),
      performed_by: details.performed_by || 'system'
    });
  } catch (error) {
    console.warn('[Audit Trail Creation Failed]', error);
  }
}

// Export placeholder name for the function
export const getDocumentStatistics = getDashboardMetrics;

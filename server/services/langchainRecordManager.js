/**
 * LangChain Record Manager
 * Manages the complete lifecycle of documents and their vector embeddings
 * Handles upload, editing, deletion, and vector store synchronization
 */

import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

class LangChainRecordManager {
  constructor() {
    this.supabase = null;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    this.initialized = true;
    console.log('✅ LangChain Record Manager initialized');
  }

  /**
   * Create a new document record with vector tracking
   * @param {Object} params - Document creation parameters
   */
  async createDocument({ 
    documentId, 
    filePath, 
    metadata, 
    userSettings,
    organizationId,
    projectId 
  }) {
    if (!this.initialized) await this.initialize();

    console.log(`📝 Creating document record: ${documentId}`);

    try {
      // Create document record with vector tracking
      const documentRecord = {
        id: documentId,
        file_path: filePath,
        file_name: metadata.ui?.title || metadata.original_filename,
        original_filename: metadata.original_filename,
        file_extension: this.getFileExtension(metadata.original_filename),
        size: metadata.size_bytes,
        content_type: metadata.content_type,
        
        // Organization/project context
        organization_id: organizationId,
        company_id: metadata.ui?.companyId || organizationId,
        project_id: projectId,
        
        // LangChain specific fields
        langchain_metadata: metadata,
        langchain_loader_type: metadata.langchain?.loader_type,
        langchain_processing_status: 'pending',
        langchain_trace_id: metadata.trace_id,
        langchain_chunk_count: 0,
        langchain_embedding_model: userSettings?.embedding_model,
        langchain_embedding_provider: userSettings?.embedding_provider,
        
        // Vector tracking
        is_embedded: false,
        vector_store_refs: [],
        
        // Lifecycle tracking
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        status: 'draft'
      };

      const { data, error } = await this.supabase
        .from('a_00900_doccontrol_documents')
        .insert([documentRecord])
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to create document record: ${error.message}`);
      }

      // Create initial version record
      await this.createVersionRecord(documentId, 1, filePath, 'Initial upload');

      console.log(`✅ Document record created: ${documentId}`);
      return data;

    } catch (error) {
      console.error(`❌ Error creating document record:`, error);
      throw error;
    }
  }

  /**
   * Update document processing status and metadata
   */
  async updateDocumentStatus(documentId, status, metadata = {}) {
    if (!this.initialized) await this.initialize();

    console.log(`🔄 Updating document status: ${documentId} -> ${status}`);

    try {
      const updateData = {
        langchain_processing_status: status,
        updated_at: new Date().toISOString()
      };

      if (status === 'completed') {
        updateData.langchain_processed_at = new Date().toISOString();
      }

      if (metadata.chunkCount) {
        updateData.langchain_chunk_count = metadata.chunkCount;
      }

      if (metadata.embeddingModel) {
        updateData.langchain_embedding_model = metadata.embeddingModel;
        updateData.langchain_embedding_provider = metadata.embeddingProvider;
      }

      if (metadata.vectorRefs) {
        updateData.vector_store_refs = metadata.vectorRefs;
        updateData.is_embedded = true;
      }

      if (metadata.error) {
        updateData.langchain_metadata = {
          ...updateData.langchain_metadata,
          error: metadata.error,
          failed_at: new Date().toISOString()
        };
      }

      const { error } = await this.supabase
        .from('a_00900_doccontrol_documents')
        .update(updateData)
        .eq('id', documentId);

      if (error) {
        throw new Error(`Failed to update document status: ${error.message}`);
      }

      console.log(`✅ Document status updated: ${documentId}`);

    } catch (error) {
      console.error(`❌ Error updating document status:`, error);
      throw error;
    }
  }

  /**
   * Store vector embeddings with proper tracking
   */
  async storeEmbeddings(documentId, embeddings, metadata = {}) {
    if (!this.initialized) await this.initialize();

    console.log(`🔗 Storing embeddings for document: ${documentId}`);

    try {
      // First, clean up any existing embeddings for this document
      await this.deleteEmbeddings(documentId);

      // Prepare embedding records
      const embeddingRecords = embeddings.map((embedding, index) => ({
        id: uuidv4(),
        document_id: documentId,
        chunk_index: index,
        chunk_text: embedding.text,
        chunk_metadata: {
          ...embedding.metadata,
          chunk_size: embedding.text.length,
          created_at: new Date().toISOString()
        },
        embedding: embedding.vector,
        embedding_model: metadata.model || 'text-embedding-3-small',
        embedding_provider: metadata.provider || 'openai',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));

      // Insert embeddings in batches to avoid timeout
      const batchSize = 100;
      const vectorRefs = [];

      for (let i = 0; i < embeddingRecords.length; i += batchSize) {
        const batch = embeddingRecords.slice(i, i + batchSize);
        
        const { data, error } = await this.supabase
          .from('a_00900_doccontrol_document_embeddings')
          .insert(batch)
          .select('id');

        if (error) {
          throw new Error(`Failed to store embeddings batch: ${error.message}`);
        }

        vectorRefs.push(...data.map(record => record.id));
      }

      // Update document with embedding information
      await this.updateDocumentStatus(documentId, 'completed', {
        chunkCount: embeddings.length,
        embeddingModel: metadata.model,
        embeddingProvider: metadata.provider,
        vectorRefs
      });

      console.log(`✅ Stored ${embeddings.length} embeddings for document: ${documentId}`);
      return vectorRefs;

    } catch (error) {
      console.error(`❌ Error storing embeddings:`, error);
      throw error;
    }
  }

  /**
   * Update document and re-process embeddings
   */
  async updateDocument(documentId, updates, reprocessEmbeddings = false) {
    if (!this.initialized) await this.initialize();

    console.log(`📝 Updating document: ${documentId}`);

    try {
      // Update document record
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString()
      };

      const { data, error } = await this.supabase
        .from('a_00900_doccontrol_documents')
        .update(updateData)
        .eq('id', documentId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update document: ${error.message}`);
      }

      // Create new version record
      const { data: versions } = await this.supabase
        .from('a_00900_doccontrol_document_versions')
        .select('version_number')
        .eq('document_id', documentId)
        .order('version_number', { ascending: false })
        .limit(1);

      const nextVersion = (versions?.[0]?.version_number || 0) + 1;
      await this.createVersionRecord(
        documentId, 
        nextVersion, 
        data.file_path, 
        'Document updated'
      );

      // If reprocessing embeddings, mark for re-processing
      if (reprocessEmbeddings) {
        await this.markForReprocessing(documentId);
      }

      console.log(`✅ Document updated: ${documentId}`);
      return data;

    } catch (error) {
      console.error(`❌ Error updating document:`, error);
      throw error;
    }
  }

  /**
   * Delete document and all associated vectors
   */
  async deleteDocument(documentId, options = {}) {
    if (!this.initialized) await this.initialize();

    console.log(`🗑️ Deleting document: ${documentId}`);

    try {
      // Get document info before deletion
      const { data: document } = await this.supabase
        .from('a_00900_doccontrol_documents')
        .select('file_path, storage_url')
        .eq('id', documentId)
        .single();

      // Delete embeddings first (due to foreign key constraints)
      await this.deleteEmbeddings(documentId);

      // Delete processing jobs
      await this.deleteProcessingJobs(documentId);

      // Delete version records
      await this.deleteVersionRecords(documentId);

      // Delete from storage if requested
      if (options.deleteFromStorage && document?.file_path) {
        await this.deleteFromStorage(document.file_path);
      }

      // Finally delete the document record
      const { error } = await this.supabase
        .from('a_00900_doccontrol_documents')
        .delete()
        .eq('id', documentId);

      if (error) {
        throw new Error(`Failed to delete document: ${error.message}`);
      }

      console.log(`✅ Document deleted: ${documentId}`);

    } catch (error) {
      console.error(`❌ Error deleting document:`, error);
      throw error;
    }
  }

  /**
   * Delete embeddings for a document
   */
  async deleteEmbeddings(documentId) {
    console.log(`🔗 Deleting embeddings for document: ${documentId}`);

    const { error } = await this.supabase
      .from('a_00900_doccontrol_document_embeddings')
      .delete()
      .eq('document_id', documentId);

    if (error) {
      throw new Error(`Failed to delete embeddings: ${error.message}`);
    }

    // Update document to reflect no embeddings
    await this.supabase
      .from('a_00900_doccontrol_documents')
      .update({
        is_embedded: false,
        vector_store_refs: [],
        langchain_chunk_count: 0,
        updated_at: new Date().toISOString()
      })
      .eq('id', documentId);
  }

  /**
   * Mark document for reprocessing
   */
  async markForReprocessing(documentId) {
    console.log(`🔄 Marking document for reprocessing: ${documentId}`);

    // Delete existing embeddings
    await this.deleteEmbeddings(documentId);

    // Update status to pending
    await this.updateDocumentStatus(documentId, 'pending');

    // Create reprocessing job
    await this.createProcessingJob(documentId, 'reprocessing', {
      reason: 'Document updated - reprocessing required',
      priority: 3
    });
  }

  /**
   * Synchronize vector store with document changes
   */
  async synchronizeVectorStore(documentId) {
    if (!this.initialized) await this.initialize();

    console.log(`🔄 Synchronizing vector store for document: ${documentId}`);

    try {
      // Get document and embedding info
      const { data: document } = await this.supabase
        .from('a_00900_doccontrol_documents')
        .select(`
          *,
          embeddings:a_00900_doccontrol_document_embeddings(*)
        `)
        .eq('id', documentId)
        .single();

      if (!document) {
        throw new Error(`Document not found: ${documentId}`);
      }

      // Check if embeddings are out of sync
      const documentUpdated = new Date(document.updated_at);
      const embeddingsUpdated = document.embeddings.length > 0 
        ? new Date(Math.max(...document.embeddings.map(e => new Date(e.updated_at))))
        : new Date(0);

      if (documentUpdated > embeddingsUpdated) {
        console.log(`📝 Document newer than embeddings - marking for reprocessing`);
        await this.markForReprocessing(documentId);
      }

      // Verify embedding integrity
      const expectedChunks = document.langchain_chunk_count;
      const actualChunks = document.embeddings.length;

      if (expectedChunks !== actualChunks) {
        console.log(`⚠️ Chunk count mismatch - expected: ${expectedChunks}, actual: ${actualChunks}`);
        await this.markForReprocessing(documentId);
      }

      console.log(`✅ Vector store synchronized for document: ${documentId}`);

    } catch (error) {
      console.error(`❌ Error synchronizing vector store:`, error);
      throw error;
    }
  }

  /**
   * Bulk operations for multiple documents
   */
  async bulkDelete(documentIds, options = {}) {
    console.log(`🗑️ Bulk deleting ${documentIds.length} documents`);

    const results = [];
    for (const documentId of documentIds) {
      try {
        await this.deleteDocument(documentId, options);
        results.push({ documentId, success: true });
      } catch (error) {
        results.push({ documentId, success: false, error: error.message });
      }
    }

    return results;
  }

  async bulkReprocess(documentIds) {
    console.log(`🔄 Bulk reprocessing ${documentIds.length} documents`);

    const results = [];
    for (const documentId of documentIds) {
      try {
        await this.markForReprocessing(documentId);
        results.push({ documentId, success: true });
      } catch (error) {
        results.push({ documentId, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Cleanup orphaned records
   */
  async cleanupOrphanedRecords() {
    console.log(`🧹 Cleaning up orphaned records`);

    try {
      // Find embeddings without documents
      const { data: orphanedEmbeddings } = await this.supabase
        .from('a_00900_doccontrol_document_embeddings')
        .select('document_id')
        .not('document_id', 'in', 
          this.supabase
            .from('a_00900_doccontrol_documents')
            .select('id')
        );

      if (orphanedEmbeddings?.length > 0) {
        const orphanedIds = orphanedEmbeddings.map(e => e.document_id);
        console.log(`🗑️ Deleting ${orphanedIds.length} orphaned embeddings`);
        
        await this.supabase
          .from('a_00900_doccontrol_document_embeddings')
          .delete()
          .in('document_id', orphanedIds);
      }

      // Find processing jobs without documents
      const { data: orphanedJobs } = await this.supabase
        .from('a_00900_doccontrol_langchain_jobs')
        .select('document_id')
        .not('document_id', 'in',
          this.supabase
            .from('a_00900_doccontrol_documents')
            .select('id')
        );

      if (orphanedJobs?.length > 0) {
        const orphanedJobIds = orphanedJobs.map(j => j.document_id);
        console.log(`🗑️ Deleting ${orphanedJobIds.length} orphaned jobs`);
        
        await this.supabase
          .from('a_00900_doccontrol_langchain_jobs')
          .delete()
          .in('document_id', orphanedJobIds);
      }

      console.log(`✅ Cleanup completed`);

    } catch (error) {
      console.error(`❌ Error during cleanup:`, error);
      throw error;
    }
  }

  /**
   * Get document statistics
   */
  async getDocumentStats(documentId) {
    if (!this.initialized) await this.initialize();

    const { data: document } = await this.supabase
      .from('a_00900_doccontrol_documents')
      .select(`
        *,
        embeddings:a_00900_doccontrol_document_embeddings(count),
        jobs:a_00900_doccontrol_langchain_jobs(count),
        versions:a_00900_doccontrol_document_versions(count)
      `)
      .eq('id', documentId)
      .single();

    return {
      documentId,
      status: document?.langchain_processing_status,
      chunkCount: document?.langchain_chunk_count || 0,
      embeddingCount: document?.embeddings?.[0]?.count || 0,
      jobCount: document?.jobs?.[0]?.count || 0,
      versionCount: document?.versions?.[0]?.count || 0,
      isEmbedded: document?.is_embedded || false,
      lastProcessed: document?.langchain_processed_at,
      lastUpdated: document?.updated_at
    };
  }

  /**
   * Helper methods
   */
  async createVersionRecord(documentId, versionNumber, filePath, summary) {
    const versionRecord = {
      document_id: documentId,
      version_number: versionNumber,
      file_path: filePath,
      changes_summary: summary,
      created_at: new Date().toISOString()
    };

    await this.supabase
      .from('a_00900_doccontrol_document_versions')
      .insert([versionRecord]);
  }

  async createProcessingJob(documentId, jobType, config = {}) {
    const jobRecord = {
      document_id: documentId,
      job_type: jobType,
      status: 'pending',
      priority: config.priority || 5,
      job_config: config,
      trace_id: uuidv4(),
      created_at: new Date().toISOString()
    };

    const { data } = await this.supabase
      .from('a_00900_doccontrol_langchain_jobs')
      .insert([jobRecord])
      .select()
      .single();

    return data.id;
  }

  async deleteProcessingJobs(documentId) {
    await this.supabase
      .from('a_00900_doccontrol_langchain_jobs')
      .delete()
      .eq('document_id', documentId);
  }

  async deleteVersionRecords(documentId) {
    await this.supabase
      .from('a_00900_doccontrol_document_versions')
      .delete()
      .eq('document_id', documentId);
  }

  async deleteFromStorage(filePath) {
    const { error } = await this.supabase.storage
      .from('documents')
      .remove([filePath]);

    if (error) {
      console.warn(`Failed to delete from storage: ${error.message}`);
    }
  }

  getFileExtension(filename) {
    return filename ? filename.split('.').pop().toLowerCase() : '';
  }
}

// Export singleton instance
const langchainRecordManager = new LangChainRecordManager();
export default langchainRecordManager;

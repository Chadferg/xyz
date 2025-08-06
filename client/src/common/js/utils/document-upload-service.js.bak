import { v4 as uuidv4 } from 'uuid';
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import { getCurrentUser } from '@common/js/auth/00175-supabase-client.js';
import { generateDocumentNumber } from '../../../services/documentNumberingService.js';

// Use the centralized Supabase client that gets configuration from the server
let supabase = null;

// Initialize Supabase client asynchronously
const initSupabase = async () => {
  if (!supabase) {
    supabase = await getSupabase();
  }
  return supabase;
};

const API_BASE_URL = window.location.origin.includes('localhost') 
  ? 'http://localhost:3060' 
  : window.location.origin;

/**
 * Get all available document categories
 * @returns {Promise<Array>} List of document categories
 */
export async function getDocumentStores() {
  try {
    const supabaseClient = await initSupabase();
    const { data: categories, error } = await supabaseClient
      .from('document_categories')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    
    return categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      page_number: cat.page_number,
      storage_type: cat.storage_type
    }));
  } catch (error) {
    console.error('Error fetching document categories:', error);
    throw error;
  }
}

/**
 * Upload document using hybrid storage approach
 * @param {File} file - The file to upload
 * @param {object} metadata - Document metadata
 * @param {boolean} makeSearchable - Whether to upload to Flowise for AI processing
 * @param {string} pagePrefix - Page prefix for template-based configuration (e.g., "00435")
 * @returns {Promise<object>} Upload result
 */
export async function uploadDocument(file, metadata, makeSearchable = false, pagePrefix = null) {
  if (!file) {
    throw new Error('No file provided for upload.');
  }
  
  if (!metadata || !metadata.title || !metadata.category_id) {
    throw new Error('Document metadata including title and category_id is required.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', metadata.title);
  formData.append('description', metadata.description || '');
  formData.append('category_id', metadata.category_id);
  formData.append('metadata', JSON.stringify(metadata.additionalMetadata || {}));

  // Determine endpoint based on whether template-based upload is requested
  let endpoint;
  if (makeSearchable && pagePrefix) {
    // Use template-based upload for Flowise
    endpoint = `${API_BASE_URL}/api/documents/upsert-with-template`;
    formData.append('page_prefix', pagePrefix);
  } else if (makeSearchable) {
    // Use legacy Flowise upload
    endpoint = `${API_BASE_URL}/api/documents/upsert-to-flowise`;
  } else {
    // Use Supabase bucket upload
    endpoint = `${API_BASE_URL}/api/documents/upload-to-bucket`;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `Upload failed: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error uploading document:', error);
    throw error;
  }
}

/**
 * Upload document with template-based configuration
 * @param {File} file - The file to upload
 * @param {object} metadata - Document metadata
 * @param {string} pagePrefix - Page prefix for template configuration
 * @returns {Promise<object>} Upload result
 */
export async function uploadDocumentWithTemplate(file, metadata, pagePrefix) {
  return uploadDocument(file, metadata, true, pagePrefix);
}

/**
 * Extract page prefix from current URL or page context
 * @param {string} currentPath - Current page path or URL
 * @returns {string|null} Page prefix or null if not found
 */
export function extractPagePrefix(currentPath) {
  // Extract page prefix from URL patterns like /00435-contracts-post-award
  const pathMatch = currentPath.match(/\/(\d{5})-/);
  if (pathMatch) {
    return pathMatch[1];
  }

  // Extract from page component names or IDs
  const componentMatch = currentPath.match(/(\d{5})/);
  if (componentMatch) {
    return componentMatch[1];
  }

  return null;
}

/**
 * Legacy function for backward compatibility
 * Uploads a document to Supabase Storage, saves its metadata to the database,
 * and optionally upserts it to Flowise.
 * @param {File} file - The file to upload.
 * @param {object} metadata - Additional metadata for the document (e.g., title, description, department, status, version).
 * @returns {Promise<{documentId: string, storageUrl: string}>} - The ID and storage URL of the uploaded document.
 */
export async function uploadDocumentAndMetadata(file, metadata) {
  if (!file) {
    throw new Error('No file provided for upload.');
  }
  if (!metadata || !metadata.department) {
    throw new Error('Document metadata including department is required.');
  }

  const documentId = uuidv4(); // Generate a unique ID for the document
  const fileExtension = file.name.split('.').pop();
  const filePath = `${metadata.department}/${documentId}/${file.name}`; // e.g., 'construction/uuid/document.pdf'
  const bucketName = 'documents'; // Use a single bucket named 'documents'

  try {
    // Initialize Supabase client with service role
    const supabaseClient = await getSupabase({ useServiceRole: true });
    
    // 1. Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabaseClient.storage
      .from(bucketName)
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false, // Do not overwrite if file exists
        cacheControl: '3600' // Cache for 1 hour
      });

    if (uploadError) {
      console.error('Detailed upload error:', uploadError);
      throw new Error(`Supabase Storage upload failed: ${uploadError.message}. Please check RLS policies.`);
    }

    const { data: { publicUrl } } = supabaseClient.storage.from(bucketName).getPublicUrl(filePath);

    if (!publicUrl) {
      throw new Error('Failed to get public URL for uploaded file.');
    }

    // 2. Save metadata to Supabase Database with service role
    const { data: dbData, error: dbError } = await supabaseClient
      .from('a_00900_doccontrol_documents')
      .insert({
        created_by: (await supabaseClient.auth.getUser()).data.user?.id || 'system',
        id: documentId,
        title: metadata.title || file.name,
        description: metadata.description,
        department: metadata.department,
        status: metadata.status,
        version: metadata.version,
        file_name: file.name,
        file_extension: fileExtension,
        mime_type: file.type,
        size: file.size,
        storage_url: publicUrl, // Store the public URL
        // Add other fields as necessary, e.g., author, uploaded_by, created_at, etc.
      });

    if (dbError) {
      // If DB insertion fails, consider deleting the file from storage to clean up
      await supabaseClient.storage.from(bucketName).remove([filePath]);
      throw new Error(`Supabase DB insertion failed: ${dbError.message}`);
    }

    // 3. Legacy Flowise integration is now handled by the new API endpoints
    console.log('Document uploaded successfully. Use the new uploadDocument() function for Flowise integration.');

    return { documentId, storageUrl: publicUrl };

  } catch (error) {
    console.error('Error in uploadDocumentAndMetadata:', error);
    throw error;
  }
}

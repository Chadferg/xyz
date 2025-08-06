import { createClient } from '@supabase/supabase-js';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Initialize Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    // Parse the multipart form data
    const form = formidable({
      maxFileSize: 50 * 1024 * 1024, // 50MB limit
      keepExtensions: true,
    });

    const [fields, files] = await form.parse(req);

    // Extract form data
    const companyId = Array.isArray(fields.companyId) ? fields.companyId[0] : fields.companyId;
    const companyName = Array.isArray(fields.companyName) ? fields.companyName[0] : fields.companyName;
    const projectId = Array.isArray(fields.projectId) ? fields.projectId[0] : fields.projectId;
    const projectName = Array.isArray(fields.projectName) ? fields.projectName[0] : fields.projectName;
    const organizationName = Array.isArray(fields.organizationName) ? fields.organizationName[0] : fields.organizationName;
    const title = Array.isArray(fields.title) ? fields.title[0] : fields.title;
    const storeId = Array.isArray(fields.store_id) ? fields.store_id[0] : fields.store_id;
    const pagePrefix = Array.isArray(fields.page_prefix) ? fields.page_prefix[0] : fields.page_prefix;
    const projectPhase = Array.isArray(fields.projectPhase) ? fields.projectPhase[0] : fields.projectPhase;
    const documentType = Array.isArray(fields.documentType) ? fields.documentType[0] : fields.documentType;
    const discipline = Array.isArray(fields.discipline) ? fields.discipline[0] : fields.discipline;
    
    // Parse metadata and userAccess if provided
    let metadata = {};
    let userAccess = null;
    
    try {
      if (fields.metadata) {
        const metadataStr = Array.isArray(fields.metadata) ? fields.metadata[0] : fields.metadata;
        metadata = JSON.parse(metadataStr);
      }
    } catch (e) {
      console.warn('Failed to parse metadata:', e.message);
    }
    
    try {
      if (fields.userAccess) {
        const userAccessStr = Array.isArray(fields.userAccess) ? fields.userAccess[0] : fields.userAccess;
        userAccess = JSON.parse(userAccessStr);
      }
    } catch (e) {
      console.warn('Failed to parse userAccess:', e.message);
    }

    // Validate required fields
    if (!companyId || !projectId || !files.file) {
      return res.status(400).json({ 
        error: 'Missing required fields: companyId, projectId, or file' 
      });
    }

    const file = Array.isArray(files.file) ? files.file[0] : files.file;
    
    // Read file content
    const fileContent = fs.readFileSync(file.filepath);
    const fileName = file.originalFilename || file.newFilename;
    const fileExtension = path.extname(fileName).toLowerCase();
    
    // Generate storage path using new structure:
    // documents/Organisations-All/[organization]/[project]/general/[type]/[filename]
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Validate required path components
    if (!organizationName || !projectName || !documentType || !fileName) {
      throw new Error('Missing required path components');
    }

    // Sanitize path components
    const sanitizedOrg = organizationName.replace(/[^a-zA-Z0-9-_]/g, '');
    const sanitizedProject = projectName.replace(/[^a-zA-Z0-9-_]/g, '');
    const sanitizedType = documentType.replace(/[^a-zA-Z0-9-_]/g, '');
    const sanitizedFilename = fileName.replace(/[^a-zA-Z0-9-_.]/g, '');

    const storagePath = `documents/Organisations-All/${sanitizedOrg}/${sanitizedProject}/general/${sanitizedType}/${timestamp}-${sanitizedFilename}`;
    
    console.log('=== STORAGE PATH STRUCTURE ===');
    console.log('Generated path:', storagePath);
    console.log('Components:', {
      company: sanitizedCompany,
      organization: sanitizedOrg,
      project: sanitizedProject,
      discipline: sanitizedDiscipline,
      phase: sanitizedPhase,
      type: sanitizedType,
      filename: sanitizedFilename
    });
    
    // Validate final path
    if (!storagePath || storagePath.length > 1024) {
      throw new Error('Invalid storage path generated');
    }
    if (!storagePath.match(/^documents\/Organisations-All\/[a-zA-Z0-9-_]+\/[a-zA-Z0-9-_]+\/general\/[a-zA-Z0-9-_]+\/[a-zA-Z0-9-]+-[a-zA-Z0-9-_.]+$/)) {
      throw new Error('Generated path does not match required pattern');
    }
    
    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(storagePath, fileContent, {
        contentType: file.mimetype,
        upsert: false
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      return res.status(500).json({ 
        error: 'Failed to upload file to storage',
        details: uploadError.message 
      });
    }

    // Get the public URL for the uploaded file
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(storagePath);

    // Get organization ID from organization config
    // For now, we'll use the EPCM organization ID that we know exists
    const organizationId = '90cd635a-380f-4586-a3b7-a09103b6df94';

    // Prepare complete document record matching the actual table schema
    const documentRecord = {
      // Core document fields - file_path is required and NOT NULL
      file_path: storagePath,
      file_name: title || fileName,
      file_extension: fileExtension.replace('.', ''),
      discipline: 'contracts',
      page_number: pagePrefix || '00435',
      status: 'draft',
      
      // Organization/company fields
      company_id: companyId,
      organization_id: organizationId,
      
      // Storage configuration
      storage_type: 'supabase_bucket',
      storage_path: storagePath,
      
      // Processing status
      is_embedded: false,
      embedding_details: {},
      
      // Counters
      total_chunks: 0,
      total_characters: 0,
      
      // Additional fields
      title: title || fileName,
      original_filename: fileName,
      size: null, // Could be set to file.size if needed
      storage_url: null, // Could be set to public URL if needed
      category_id: null, // Will be set based on document type if needed
      metadata: metadata || {}
    };

    // Validate required fields before insert
    const requiredFields = ['file_path', 'file_name', 'file_extension'];
    const missingFields = requiredFields.filter(field => !documentRecord[field] || documentRecord[field].trim() === '');
    
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    console.log('=== DOCUMENT RECORD DEBUG ===');
    console.log('Document record to insert:', JSON.stringify(documentRecord, null, 2));
    console.log('file_path value:', documentRecord.file_path);
    console.log('file_path type:', typeof documentRecord.file_path);
    console.log('file_path length:', documentRecord.file_path ? documentRecord.file_path.length : 'N/A');
    console.log('storage_path value:', documentRecord.storage_path);
    console.log('Required fields check passed for:', requiredFields);

    // Insert document record into database
    let { data: docData, error: docError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert([documentRecord])
      .select()
      .single();

    if (docError) {
      console.error('Database insert error:', docError);
      
      // Skip store_id foreign key constraint errors since we're not using document stores
      if (docError.code === '23503' && docError.details?.includes('store_id')) {
        console.warn('Ignoring store_id foreign key constraint error as document stores are not in use');
        // Continue with the response as if the error didn't occur
      } else {
        return res.status(500).json({ 
          error: 'Failed to update document manifest',
          details: docError
        });
      }
      
      return res.status(500).json({ 
        error: 'Failed to update document manifest',
        details: docError
      });
    }

    // Create initial version record
    const versionRecord = {
      document_id: docData.id,
      version_number: 1,
      file_path: storagePath,
      changes_summary: 'Initial upload'
    };

    const { error: versionError } = await supabase
      .from('a_00900_doccontrol_document_versions')
      .insert([versionRecord]);

    if (versionError) {
      console.warn('Failed to create version record:', versionError.message);
      // Don't fail the entire upload for this
    }

    // Store additional metadata in the contracts data table
    const contractsDataRecord = {
      document_id: docData.id,
      // Store additional metadata as JSON in a custom field or use existing fields
      // For now, we'll store essential info in available fields
    };

    // Try to insert contracts-specific data (this table may or may not exist)
    try {
      const { error: dataError } = await supabase
        .from('a_00900_doccontrol_data')
        .insert([contractsDataRecord]);
      
      if (dataError) {
        console.warn('Failed to create contracts data record:', dataError.message);
        // Don't fail the entire upload for this
      }
    } catch (e) {
      console.warn('Contracts data table may not exist:', e.message);
    }

    // Clean up temporary file
    try {
      fs.unlinkSync(file.filepath);
    } catch (e) {
      console.warn('Failed to clean up temp file:', e.message);
    }

    // Return success response
    return res.status(200).json({
      success: true,
      document: {
        id: docData.id,
        file_path: storagePath,
        storage_url: urlData.publicUrl,
        title: title || fileName,
        company_id: companyId,
        organization_id: organizationId
      },
      message: 'File uploaded successfully'
    });

  } catch (error) {
    console.error('Upload handler error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
}

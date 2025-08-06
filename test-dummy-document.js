import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createDummyDocument() {
  try {
    console.log('Creating dummy PDF document for testing...');
    
    // Create a simple PDF content (this is a minimal PDF structure)
    const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj

4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
100 700 Td
(Test Document for Viewing) Tj
ET
endstream
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000274 00000 n 
0000000369 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
456
%%EOF`;

    // Create dummy PDF file
    const dummyPdfPath = path.join(__dirname, 'dummy-test-document.pdf');
    fs.writeFileSync(dummyPdfPath, pdfContent);
    
    // Read the file as buffer
    const fileBuffer = fs.readFileSync(dummyPdfPath);
    
    // Upload to Supabase Storage
    const fileName = `test-document-${Date.now()}.pdf`;
    const filePath = `documents/${fileName}`;
    
    console.log('Uploading to Supabase Storage...');
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, fileBuffer, {
        contentType: 'application/pdf',
        metadata: {
          originalName: 'Test Document.pdf',
          title: 'Test Document for Viewing',
          description: 'A dummy PDF document for testing the view functionality'
        }
      });

    if (uploadError) {
      console.error('Error uploading to Supabase Storage:', uploadError);
      return;
    }

    console.log('Upload successful:', uploadData);

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(filePath);

    console.log('Public URL:', urlData.publicUrl);

    // Create document record in database
    const documentId = uuidv4();
    console.log('Creating document record with ID:', documentId);
    
    const { data: document, error: docError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert({
        id: documentId,
        title: 'Test Document for Viewing',
        file_name: 'Test Document.pdf',
        file_size: fileBuffer.length,
        file_extension: 'pdf',
        mime_type: 'application/pdf',
        store_id: uuidv4(), // Generate a dummy store ID
        storage_type: 'supabase_bucket',
        storage_path: filePath,
        storage_url: urlData.publicUrl,
        is_embedded: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (docError) {
      console.error('Error saving document to database:', docError);
      // Clean up uploaded file
      await supabase.storage.from('documents').remove([filePath]);
      return;
    }

    console.log('✅ Dummy document created successfully!');
    console.log('Document ID:', documentId);
    console.log('Storage URL:', urlData.publicUrl);
    console.log('View URL: http://localhost:3060/api/documents/' + documentId + '/view');
    console.log('Download URL: http://localhost:3060/api/documents/' + documentId + '/download');
    
    // Clean up local file
    fs.unlinkSync(dummyPdfPath);
    
    return {
      documentId,
      storageUrl: urlData.publicUrl,
      viewUrl: `http://localhost:3060/api/documents/${documentId}/view`,
      downloadUrl: `http://localhost:3060/api/documents/${documentId}/download`
    };

  } catch (error) {
    console.error('Error creating dummy document:', error);
  }
}

// Run the function
createDummyDocument().then((result) => {
  if (result) {
    console.log('\n🎉 Test document ready!');
    console.log('You can now test the view functionality by:');
    console.log('1. Opening the All Documents page');
    console.log('2. Finding the "Test Document for Viewing" document');
    console.log('3. Clicking the VIEW button');
    console.log('4. Clicking "View Document" in the modal');
    console.log('\nOr test directly by visiting:');
    console.log(result.viewUrl);
  }
  process.exit(0);
});

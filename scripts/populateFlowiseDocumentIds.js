import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set in .env file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function populateFlowiseDocumentIds() {
  try {
    const csvFilePath = path.resolve(process.cwd(), 'flowise_documents_rows.csv'); // Assuming CSV is in root
    const fileContent = fs.readFileSync(csvFilePath, { encoding: 'utf-8' });

    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true
    });

    console.log(`Found ${records.length} records in flowise_documents_rows.csv`);

    for (const record of records) {
      const {
        id,
        document_store_id,
        flowise_loader_id,
        flowise_file_id,
        total_chunks,
        total_characters,
        status,
        original_filename, // Use original_filename for file_name
        mime_type, // Use mime_type for file_extension
        file_size // Use file_size for size
      } = record;

      // Convert file_size from string to integer (assuming it's in bytes)
      const parsedFileSize = parseInt(file_size, 10);

      const { data, error } = await supabase
        .from('a_00900_doccontrol_documents')
        .update({
          flowise_store_id: document_store_id,
          flowise_loader_id: flowise_loader_id,
          flowise_doc_id: id, // This is the document ID in Flowise
          flowise_file_id: flowise_file_id,
          total_chunks: parseInt(total_chunks, 10),
          total_characters: parseInt(total_characters, 10),
          flowise_status: status,
          file_name: original_filename, // Update file_name from CSV
          file_extension: mime_type.split('/').pop(), // Extract extension from mime_type
          size: parsedFileSize // Update size
        })
        .eq('id', id); // Match by the document ID

      if (error) {
        console.error(`Error updating document ${id}:`, error);
      } else {
        console.log(`Successfully updated document ${id}`);
      }
    }
    console.log('Finished populating Flowise document IDs.');
  } catch (error) {
    console.error('Error populating Flowise document IDs:', error);
    process.exit(1);
  }
}

populateFlowiseDocumentIds();

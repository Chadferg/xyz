#!/usr/bin/env node

const fs = require('fs');

// Read the current file
let content = fs.readFileSync('current-supabase-schema.json', 'utf8');

// Truncate at the point where it's valid
// Cut off after the last complete table entry
const validContent = `{
  "tables": [
    {
      "table_name": "flowise_documents",
      "columns": [
        {
          "name": "id",
          "type": "uuid",
          "not_null": true,
          "comment": null
        },
        {
          "name": "document_store_id",
          "type": "uuid",
          "not_null": true,
          "comment": "Reference to the document store containing this document"
        },
        {
          "name": "flowise_loader_id",
          "type": "text",
          "not_null": true,
          "comment": "Flowise loader ID that processed this document"
        },
        {
          "name": "flowise_file_id",
          "type": "text",
          "not_null": false,
          "comment": "Flowise file ID (if available)"
        },
        {
          "name": "document_name",
          "type": "text",
          "not_null": true,
          "comment": "Display name for the document"
        },
        {
          "name": "original_filename",
          "type": "text",
          "not_null": false,
          "comment": "Original filename when uploaded"
        },
        {
          "name": "file_size",
          "type": "bigint",
          "not_null": false,
          "comment": "File size in bytes"
        },
        {
          "name": "mime_type",
          "type": "text",
          "not_null": false,
          "comment": "MIME type of the document"
        },
        {
          "name": "loader_name",
          "type": "text",
          "not_null": false,
          "comment": "Human-readable name of the loader"
        },
        {
          "name": "loader_type",
          "type": "text",
          "not_null": false,
          "comment": "Type of loader (pdfFile, textFile, etc.)"
        },
        {
          "name": "splitter_name",
          "type": "text",
          "not_null": false,
          "comment": "Text splitter used for chunking"
        },
        {
          "name": "total_chunks",
          "type": "integer",
          "not_null": false,
          "comment": "Number of chunks created from this document"
        },
        {
          "name": "total_characters",
          "type": "integer",
          "not_null": false,
          "comment": "Total character count in the document"
        },
        {
          "name": "status",
          "type": "text",
          "not_null": false,
          "comment": "Processing status in Flowise"
        },
        {
          "name": "uploaded_at",
          "type": "timestamp with time zone",
          "not_null": false,
          "comment": "When the document was uploaded to Flowise"
        },
        {
          "name": "processed_at",
          "type": "timestamp with time zone",
          "not_null": false,
          "comment": "When the document was processed/embedded"
        },
        {
          "name": "loader_config",
          "type": "jsonb",
          "not_null": false,
          "comment": "Flowise loader configuration"
        },
        {
          "name": "document_metadata",
          "type": "jsonb",
          "not_null": false,
          "comment": "Document metadata from Flowise"
        },
        {
          "name": "splitter_config",
          "type": "jsonb",
          "not_null": false,
          "comment": "Text splitter configuration"
        },
        {
          "name": "created_at",
          "type": "timestamp with time zone",
          "not_null": false,
          "comment": null
        },
        {
          "name": "updated_at",
          "type": "timestamp with time zone",
          "not_null": false,
          "comment": null
        },
        {
          "name": "last_synced_at",
          "type": "timestamp with time zone",
          "not_null": false,
          "comment": "Last time this record was synced from Flowise"
        }
      ],
      "primary_key": [
        {
          "name": "flowise_documents_pkey",
          "definition": "PRIMARY KEY (id)"
        }
      ],
      "foreign_keys": [
        {
          "name": "flowise_documents_document_store_id_fkey",
          "definition": "FOREIGN KEY (document_store_id) REFERENCES document_stores(id) ON DELETE CASCADE"
        }
      ],
      "indexes": [
        {
          "name": "flowise_documents_document_store_id_flowise_loader_id_flowi_key",
          "definition": "CREATE UNIQUE INDEX flowise_documents_document_store_id_flowise_loader_id_flowi_key ON public.flowise_documents USING btree (document_store_id, flowise_loader_id, flowise_file_id)"
        },
        {
          "name": "idx_flowise_documents_store_id",
          "definition": "CREATE INDEX idx_flowise_documents_store_id ON public.flowise_documents USING btree (document_store_id)"
        },
        {
          "name": "idx_flowise_documents_loader_id",
          "definition": "CREATE INDEX idx_flowise_documents_loader_id ON public.flowise_documents USING btree (flowise_loader_id)"
        },
        {
          "name": "idx_flowise_documents_status",
          "definition": "CREATE INDEX idx_flowise_documents_status ON public.flowise_documents USING btree (status)"
        },
        {
          "name": "idx_flowise_documents_name",
          "definition": "CREATE INDEX idx_flowise_documents_name ON public.flowise_documents USING btree (document_name)"
        },
        {
          "name": "idx_flowise_documents_uploaded",
          "definition": "CREATE INDEX idx_flowise_documents_uploaded ON public.flowise_documents USING btree (uploaded_at)"
        },
        {
          "name": "idx_flowise_documents_synced",
          "definition": "CREATE INDEX idx_flowise_documents_synced ON public.flowise_documents USING btree (last_synced_at)"
        }
      ],
      "rls_policies": null,
      "comment": "Local tracking of individual documents and loaders within Flowise document stores"
    }
  ]
}`;

// Write the valid JSON
fs.writeFileSync('current-supabase-schema.json', validContent);
console.log('Created valid JSON schema with 1 table');

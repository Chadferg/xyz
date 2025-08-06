-- Migration to add is_embedded column to a_00900_doccontrol_documents table
BEGIN;

ALTER TABLE a_00900_doccontrol_documents
ADD COLUMN is_embedded BOOLEAN DEFAULT FALSE;

COMMIT;

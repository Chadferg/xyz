-- Migration to add is_embedded column to a_0900_doccontrol_documents table
BEGIN;

ALTER TABLE a_0900_doccontrol_documents
ADD COLUMN is_embedded BOOLEAN DEFAULT FALSE;

COMMIT;

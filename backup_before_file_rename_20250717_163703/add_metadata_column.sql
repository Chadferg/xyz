-- Migration to add metadata column to a_0900_doccontrol_documents table
BEGIN;

ALTER TABLE a_0900_doccontrol_documents
ADD COLUMN metadata JSONB;

COMMIT;

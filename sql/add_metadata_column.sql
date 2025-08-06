-- Migration to add metadata column to a_00900_doccontrol_documents table
BEGIN;

ALTER TABLE a_00900_doccontrol_documents
ADD COLUMN metadata JSONB;

COMMIT;

-- Migration to add embedding_details column to a_00900_doccontrol_documents table
BEGIN;

ALTER TABLE a_00900_doccontrol_documents
ADD COLUMN embedding_details JSONB DEFAULT NULL;

COMMIT;

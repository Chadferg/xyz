-- Migration to add embedding_details column to a_0900_doccontrol_documents table
BEGIN;

ALTER TABLE a_0900_doccontrol_documents
ADD COLUMN embedding_details JSONB DEFAULT NULL;

COMMIT;

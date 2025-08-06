-- Migration to add storage_path column to a_0900_doccontrol_documents table
BEGIN;

ALTER TABLE a_0900_doccontrol_documents
ADD COLUMN storage_path TEXT;

COMMIT;

-- Migration to add storage_path column to a_00900_doccontrol_documents table
BEGIN;

ALTER TABLE a_00900_doccontrol_documents
ADD COLUMN storage_path TEXT;

COMMIT;

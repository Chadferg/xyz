ALTER TABLE equipment_documentation
DROP COLUMN IF EXISTS manual_url,
ADD COLUMN storage_service VARCHAR(20) NOT NULL DEFAULT 'sharepoint',
ADD COLUMN storage_url TEXT NOT NULL,
ADD COLUMN document_id VARCHAR(255) NOT NULL;

CREATE TYPE storage_service_type AS ENUM (
  'sharepoint',
  's3',
  'google_drive',
  'azure_blob',
  'legacy_system'
);

ALTER TABLE equipment_documentation 
ALTER COLUMN storage_service TYPE storage_service_type USING storage_service::storage_service_type;
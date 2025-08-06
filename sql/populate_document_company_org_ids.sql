-- Populate company and organization IDs in document control table
-- Using Company One (b0b02729-7b30-4995-9593-bf890adec756)
-- and Organization EPCM (d823e44c-844b-4a2e-9b10-9356d497dc2b)

BEGIN;

UPDATE a_00900_doccontrol_documents 
SET company_id = 'b0b02729-7b30-4995-9593-bf890adec756',
    organization_id = 'd823e44c-844b-4a2e-9b10-9356d497dc2b';

COMMIT;

-- Verify the updates
SELECT COUNT(*) AS updated_rows 
FROM a_00900_doccontrol_documents 
WHERE company_id = 'b0b02729-7b30-4995-9593-bf890adec756'
AND organization_id = 'd823e44c-844b-4a2e-9b10-9356d497dc2b';

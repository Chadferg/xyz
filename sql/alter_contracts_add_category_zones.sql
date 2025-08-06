-- Add category and working_zones columns to the contracts table

ALTER TABLE contracts
ADD COLUMN category TEXT,
ADD COLUMN working_zones TEXT[];

COMMENT ON COLUMN contracts.category IS 'Category associated with the contract, e.g., Contracts information.';
COMMENT ON COLUMN contracts.working_zones IS 'Array of working zones or areas applicable to the contract.';

-- Example Update (Optional - uncomment and modify if needed to populate existing rows):
-- UPDATE contracts
-- SET category = 'Default Category', working_zones = ARRAY['Default Zone']
-- WHERE category IS NULL;

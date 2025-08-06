-- Add contact information fields to the contractors table
-- Adds address, email, phone, and contact_person columns

-- Ensure the table name 'contractors' is correct for your schema.
ALTER TABLE contractors
ADD COLUMN address TEXT NULL,
ADD COLUMN email TEXT NULL,
ADD COLUMN phone TEXT NULL,
ADD COLUMN contact_person TEXT NULL;

-- Optional: Add comments describing the new columns for clarity
COMMENT ON COLUMN contractors.address IS 'Physical address of the contractor.';
COMMENT ON COLUMN contractors.email IS 'Primary contact email address for the contractor.';
COMMENT ON COLUMN contractors.phone IS 'Primary contact phone number for the contractor.';
COMMENT ON COLUMN contractors.contact_person IS 'Name of the primary contact person at the contractor.';

-- Confirmation message (for manual execution)
-- SELECT 'Columns address, email, phone, contact_person added to contractors table.' AS result;

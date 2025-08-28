-- Create Sample Contractors Data
-- This script creates sample contractor records for testing the contractor vetting system

-- Insert sample contractors
INSERT INTO public.contractors (
  name, 
  address, 
  email, 
  phone, 
  contact_person, 
  contractor_type, 
  construction_type, 
  sector
) VALUES 
  ('ABC Construction Ltd', '123 Main Street, Cape Town', 'info@abcconstruction.co.za', '+27 21 123 4567', 'John Smith', 'General Contractor', 'EPCM', 'Construction'),
  ('Global Engineering Solutions', '456 Industrial Road, Johannesburg', 'contracts@ges.co.za', '+27 11 987 6543', 'Sarah Johnson', 'Engineering Contractor', 'EPC', 'Oil & Gas'),
  ('Premier Infrastructure Corp', '789 Highway Avenue, Durban', 'projects@premierinfra.co.za', '+27 31 555 1234', 'Mike Williams', 'Infrastructure Contractor', 'Construction Only', 'Power Generation'),
  ('Metropolitan Builders Group', '321 City Center, Pretoria', 'admin@mbg.co.za', '+27 12 345 6789', 'Lisa Davis', 'Building Contractor', 'Design-Build', 'Mining'),
  ('Apex Construction Services', '654 Business Park, Port Elizabeth', 'hello@apexcs.co.za', '+27 41 123 9876', 'Robert Brown', 'Specialized Contractor', 'EPCM', 'Water & Wastewater')
ON CONFLICT DO NOTHING;

-- Verify the contractors were created
SELECT 'Sample contractors created successfully' as result;

-- Display the created contractors
SELECT id, name, email, contractor_type FROM public.contractors 
WHERE name IN ('ABC Construction Ltd', 'Global Engineering Solutions', 'Premier Infrastructure Corp', 'Metropolitan Builders Group', 'Apex Construction Services')
ORDER BY id;

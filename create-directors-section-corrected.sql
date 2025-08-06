-- Corrected SQL to create the missing Directors section
-- This includes the required option_id column

INSERT INTO accordion_sections (
  section_key, 
  title, 
  display_order, 
  sector, 
  is_active,
  option_id
) 
VALUES (
  'accordion-button-00876', 
  'Directors', 
  876, 
  'epcm', 
  true,
  876  -- Using display_order as option_id
);

-- Verify the insertion
SELECT * FROM accordion_sections WHERE section_key = 'accordion-button-00876';

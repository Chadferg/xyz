-- Create test company with UUID
INSERT INTO companies (id, name, created_at) 
VALUES ('550e8400-e29b-41d4-a716-446655440000', 'Test Company', NOW());

-- Create corresponding document types using integer ID (first 8 chars of UUID as hex)
-- 550e8400 in hex = 1428571424 in decimal
INSERT INTO document_types_by_discipline (discipline_code, discipline_name, company_id, document_type_code, document_type, numbering_pattern, numbering_explanation)
VALUES 
('00435', 'Contracts', 1428571424, 'CONTRACT', 'Contract', '[discipline]-[year]-[type]-[seq]', 'Standard contract numbering format'),
('00435', 'Contracts', 1428571424, 'AMENDMENT', 'Amendment', '[discipline]-[year]-AMEND-[seq]', 'Amendment document numbering format');

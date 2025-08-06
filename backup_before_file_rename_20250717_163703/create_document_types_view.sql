-- Create view that matches client expectations
CREATE OR REPLACE VIEW public.v_document_types_lookup AS
SELECT 
    id,
    document_type_code,
    document_type,
    numbering_pattern,
    numbering_explanation AS description,
    discipline_code,
    discipline_name,
    company_id
FROM document_types_by_discipline;

-- Grant permissions
GRANT SELECT ON public.v_document_types_lookup TO authenticated;
GRANT SELECT ON public.v_document_types_lookup TO anon;

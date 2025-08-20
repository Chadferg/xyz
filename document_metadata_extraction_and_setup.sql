-- =====================================================
-- DOCUMENT METADATA EXTRACTION AND DATABASE SETUP
-- For Flowise Correspondence Analysis Workflow
-- =====================================================

-- Step 1: Setup Document Types (assumes your organization exists)
-- Replace 'Your Organization Name' with actual organization name

INSERT INTO document_types (discipline_code, document_type, organization_id, numbering_pattern) 
SELECT 'CONTR', 'correspondence', o.id, 'LTR-{seq}'
FROM organizations o 
WHERE o.name = 'Organizations - EPCM' -- Actual org name
UNION ALL
SELECT 'CONTR', 'variation', o.id, 'VI-{seq}'
FROM organizations o 
WHERE o.name = 'Organizations - EPCM'
UNION ALL  
SELECT 'CONTR', 'technical', o.id, 'TECH-{seq}'
FROM organizations o 
WHERE o.name = 'Organizations - EPCM'
ON CONFLICT (discipline_code, document_type, organization_id) DO NOTHING;

-- Step 2: Create Document References Table (if not exists)
CREATE TABLE IF NOT EXISTS document_references (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    identifier TEXT UNIQUE NOT NULL,
    document_type_id UUID NOT NULL,
    title TEXT NOT NULL,
    file_path TEXT,
    metadata JSONB DEFAULT '{}',
    vector_doc_ids TEXT[] DEFAULT ARRAY[]::TEXT[], 
    organization_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_doc_refs_type FOREIGN KEY (document_type_id) REFERENCES document_types(id) ON DELETE CASCADE,
    CONSTRAINT fk_doc_refs_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_doc_refs_identifier ON document_references(identifier);
CREATE INDEX IF NOT EXISTS idx_doc_refs_type ON document_references(document_type_id);
CREATE INDEX IF NOT EXISTS idx_doc_refs_org ON document_references(organization_id);

-- Step 3: Insert Extracted Document References
-- Replace 'your-org-id-here' with actual organization UUID

-- CORRESPONDENCE DOCUMENTS
INSERT INTO document_references (identifier, document_type_id, title, metadata, organization_id)
SELECT 
    'BB/DHBEP/C001',
    dt.id,
    'Claim for Under-Measurement of Concrete Works (IPC No. 5)',
    '{
        "sender": "BridgeBuilders Inc.",
        "recipient": "Urban Infrastructure Consultants", 
        "date": "2023-10-26",
        "project": "Durban Highway Bridge Expansion Project",
        "subject": "Claim for Under-Measurement of Concrete Works",
        "key_issues": ["185 m³ concrete discrepancy", "Foundation depths", "Design refinements"],
        "referenced_docs": ["DWG-STR-BD-105 Rev C", "DWG-STR-FD-012 Rev B", "Appendix A"],
        "sow_clauses": ["2.2.4", "6.2"],
        "amount_claimed": "185 m³ C40/50 concrete",
        "document_sequence": 1
    }'::jsonb,
    '90cd635a-380f-4586-a3b7-a09103b6df94'
FROM document_types dt 
WHERE dt.document_type = 'correspondence' AND dt.discipline_code = 'CONTR'
ON CONFLICT (identifier) DO NOTHING;

INSERT INTO document_references (identifier, document_type_id, title, metadata, organization_id)
SELECT 
    'UIC/DHBEP/E001',
    dt.id,
    'Response to Concrete Works Under-Measurement Claim',
    '{
        "sender": "Urban Infrastructure Consultants",
        "recipient": "BridgeBuilders Inc.",
        "date": "2023-11-02", 
        "project": "Durban Highway Bridge Expansion Project",
        "subject": "Response requesting detailed calculations and evidence",
        "key_issues": ["Request for detailed calculations", "Clarification on variation instructions", "Method of measurement"],
        "referenced_docs": ["DWG-STR-BD-105 Rev C", "DWG-STR-FD-012 Rev B", "BoQ", "IPC No. 5"],
        "sow_clauses": ["2.1.2", "2.2.4", "5", "6.3"],
        "response_to": "BB/DHBEP/C001",
        "document_sequence": 2
    }'::jsonb,
    '90cd635a-380f-4586-a3b7-a09103b6df94'
FROM document_types dt 
WHERE dt.document_type = 'correspondence' AND dt.discipline_code = 'CONTR'
ON CONFLICT (identifier) DO NOTHING;

INSERT INTO document_references (identifier, document_type_id, title, metadata, organization_id)
SELECT 
    'BB/DHBEP/C002',
    dt.id,
    'Detailed Response with Supporting Documentation',
    '{
        "sender": "BridgeBuilders Inc.",
        "recipient": "Urban Infrastructure Consultants",
        "date": "2023-11-09",
        "project": "Durban Highway Bridge Expansion Project", 
        "subject": "Detailed claim response with volumetric calculations",
        "key_issues": ["Detailed volumetric calculations", "Deck profile analysis", "QA/QC records"],
        "referenced_docs": ["DWG-STR-FD-012 Rev B", "DWG-STR-BD-105 Rev C", "Appendix B", "Appendix C", "Appendix D"],
        "sow_clauses": ["2.1.1", "2.2.4", "3.1", "5", "6.2"],
        "attachments": ["Appendix B: Detailed Volumetric Calculations", "Appendix C: Deck Profile Analysis", "Appendix D: Pour Logs & QA/QC Records"],
        "response_to": "UIC/DHBEP/E001",
        "document_sequence": 3
    }'::jsonb,
    '90cd635a-380f-4586-a3b7-a09103b6df94'
FROM document_types dt 
WHERE dt.document_type = 'correspondence' AND dt.discipline_code = 'CONTR'
ON CONFLICT (identifier) DO NOTHING;

INSERT INTO document_references (identifier, document_type_id, title, metadata, organization_id)
SELECT 
    'UIC/DHBEP/E002',
    dt.id,
    'Final Response re VI-003 and Design Refinements',
    '{
        "sender": "Urban Infrastructure Consultants",
        "recipient": "BridgeBuilders Inc.",
        "date": "2023-11-16",
        "project": "Durban Highway Bridge Expansion Project",
        "subject": "Final response regarding VI-003 application and deck design refinements", 
        "key_issues": ["VI-003 application to foundations", "Design refinement vs variation", "Joint records review"],
        "referenced_docs": ["VI-003", "DWG-STR-FD-012 Rev B", "DWG-STR-BD-105 Rev C", "BB/DHBEP/C002"],
        "sow_clauses": ["2.1.1", "2.1.2", "2.2.4", "5", "6.3"],
        "variation_refs": ["VI-003"],
        "response_to": "BB/DHBEP/C002",
        "document_sequence": 4,
        "decision": "Foundation concrete under VI-003, deck refinements not compensable"
    }'::jsonb,
    '90cd635a-380f-4586-a3b7-a09103b6df94'
FROM document_types dt 
WHERE dt.document_type = 'correspondence' AND dt.discipline_code = 'CONTR'
ON CONFLICT (identifier) DO NOTHING;

-- VARIATION DOCUMENTS
INSERT INTO document_references (identifier, document_type_id, title, metadata, organization_id)
SELECT 
    'VI-003',
    dt.id,
    'Deeper Foundation Piles for New Support Structures',
    '{
        "issue_date": "2023-07-15",
        "project": "Durban Highway Bridge Expansion Project",
        "client": "eThekwini Municipality / SANRAL",
        "engineer": "Urban Infrastructure Consultants", 
        "contractor": "BridgeBuilders Inc.",
        "subject": "Deeper Foundation Piles for New Support Structures",
        "reason": "Geotechnical findings - competent founding strata at greater depth",
        "scope": ["Drilling/piling to revised depths", "Additional steel reinforcement", "Additional C40/50 concrete", "Pile cap adjustments"],
        "referenced_docs": ["DWG-STR-FD-008 Rev A", "DWG-STR-FD-012 Rev B", "GeoInvest-DHBEP-Final-June2023"],
        "contract_clauses": ["Clause 13.1", "Clause 51"],
        "sow_clauses": ["2.1.1"],
        "cost_basis": "Existing BoQ rates for additional quantities",
        "measurement": "On-site measurement of additional volumes",
        "time_impact": "To be assessed upon contractor claim"
    }'::jsonb,
    '90cd635a-380f-4586-a3b7-a09103b6df94'
FROM document_types dt 
WHERE dt.document_type = 'variation' AND dt.discipline_code = 'CONTR'
ON CONFLICT (identifier) DO NOTHING;

-- TECHNICAL DOCUMENTS  
INSERT INTO document_references (identifier, document_type_id, title, metadata, organization_id)
SELECT 
    'CCTR-DHBEP-Phase1',
    dt.id,
    'Concrete Cube Test Register - Widened Deck Sections',
    '{
        "document_ref": "CCTR-DHBEP-Phase1",
        "compilation_date": "2023-11-20",
        "project": "Durban Highway Bridge Expansion Project",
        "subject": "Concrete Cube Test Register – Excerpts for Widened Deck Sections",
        "concrete_grade": "C40/50",
        "test_locations": ["Widened Deck - Bay 2, Span 1", "Widened Deck - Bay 3, Span 1", "Widened Deck - Bay 4, Span 2", "Widened Deck - Approach Slab Transition"],
        "compliance_status": "PASS - All 28-day tests exceeded 40 MPa minimum",
        "test_laboratory": "[Name of Accredited Laboratory]",
        "sow_clauses": ["3.1", "5"],
        "sample_ids": ["DC045-A/B/C", "DC051-A/B/C", "DC058-A/B/C", "DC063-A/B/C"],
        "test_period": "2023-09-12 to 2023-10-02",
        "referenced_in": "BB/DHBEP/C003",
        "quality_control": "Demonstrates compliance with specified strengths"
    }'::jsonb,
    '90cd635a-380f-4586-a3b7-a09103b6df94'
FROM document_types dt 
WHERE dt.document_type = 'technical' AND dt.discipline_code = 'CONTR'
ON CONFLICT (identifier) DO NOTHING;

-- Step 4: Referenced Technical Drawings (for cross-referencing)
INSERT INTO document_references (identifier, document_type_id, title, metadata, organization_id)
SELECT 
    'DWG-STR-BD-105-Rev-C',
    dt.id,
    'Bridge Deck Structural Drawing - Revision C',
    '{
        "drawing_number": "DWG-STR-BD-105",
        "revision": "C", 
        "title": "Bridge Widening - Deck Profiles",
        "project": "Durban Highway Bridge Expansion Project",
        "drawing_type": "Structural",
        "element": "Bridge Deck",
        "changes": "Minor adjustments to deck thickness and camber",
        "referenced_in": ["BB/DHBEP/C001", "UIC/DHBEP/E001", "BB/DHBEP/C002", "UIC/DHBEP/E002"],
        "sow_clauses": ["2.1.2", "2.2.4"],
        "design_impact": "Design development within BoQ parameters"
    }'::jsonb,
    '90cd635a-380f-4586-a3b7-a09103b6df94'
FROM document_types dt 
WHERE dt.document_type = 'technical' AND dt.discipline_code = 'CONTR'
ON CONFLICT (identifier) DO NOTHING;

INSERT INTO document_references (identifier, document_type_id, title, metadata, organization_id)
SELECT 
    'DWG-STR-FD-012-Rev-B',
    dt.id,
    'Foundation Design Drawing - Revision B',
    '{
        "drawing_number": "DWG-STR-FD-012",
        "revision": "B",
        "supersedes": "DWG-STR-FD-008 Rev A",
        "title": "Deeper Foundation Piles Design",
        "project": "Durban Highway Bridge Expansion Project", 
        "drawing_type": "Structural - Foundations",
        "element": "Foundation Piles",
        "changes": "Increased pile depths based on geotechnical findings",
        "variation_ref": "VI-003",
        "referenced_in": ["VI-003", "BB/DHBEP/C001", "UIC/DHBEP/E001", "BB/DHBEP/C002", "UIC/DHBEP/E002"],
        "geotechnical_basis": "GeoInvest-DHBEP-Final-June2023"
    }'::jsonb,
    '90cd635a-380f-4586-a3b7-a09103b6df94'
FROM document_types dt 
WHERE dt.document_type = 'technical' AND dt.discipline_code = 'CONTR'
ON CONFLICT (identifier) DO NOTHING;

-- Step 5: Sample Vector Embeddings Data for a_00435_contracts_post_vector
-- This would typically be generated by your embedding model, but here's the structure:

-- Sample insert for the correspondence analysis document (you'd need to generate actual embeddings)
/*
INSERT INTO a_00435_contracts_post_vector (content, metadata, embedding)
VALUES (
    'Durban Highway Bridge Expansion Project – Claim for Under-Measurement of Concrete Works (IPC No. 5). Our internal quantity assessments indicate a significant discrepancy in the measured quantities for structural concrete. Specifically, our records show an additional 185 m³ of C40/50 concrete placed in these elements beyond what has been certified. This discrepancy arises from an under-measurement of the actual in-situ volumes, potentially due to variations in foundation depths encountered and design refinements to deck profiles.',
    '{
        "document_type_primary": "correspondence",
        "discipline": "contracts post-award", 
        "identifier": "BB/DHBEP/C001",
        "sender": "BridgeBuilders Inc.",
        "date": "2023-10-26",
        "project": "Durban Highway Bridge Expansion Project",
        "key_terms": ["concrete under-measurement", "185 m³", "C40/50", "foundation depths", "IPC No. 5"],
        "sow_clauses": ["2.2.4", "6.2"],
        "search_terms": "concrete claim under-measurement foundation deck variations"
    }'::jsonb,
    '[0.1, 0.2, 0.3, ...]'::vector  -- Replace with actual embedding vector
);
*/

-- Step 6: View to check inserted data
CREATE OR REPLACE VIEW document_references_summary AS
SELECT 
    dr.identifier,
    dt.document_type,
    dr.title,
    dr.metadata->>'date' as document_date,
    dr.metadata->>'sender' as sender,
    dr.metadata->>'recipient' as recipient,
    dr.created_at
FROM document_references dr
JOIN document_types dt ON dr.document_type_id = dt.id
WHERE dt.discipline_code = 'CONTR'
ORDER BY COALESCE(dr.metadata->>'date', dr.created_at::text);

-- Query to view the summary
SELECT * FROM document_references_summary;

-- Step 7: Queries for testing specialist retrieval

-- Variation Engineer Test Query
SELECT dr.*, dt.document_type 
FROM document_references dr
JOIN document_types dt ON dr.document_type_id = dt.id
WHERE dr.identifier LIKE '%VI-%' 
   OR dr.metadata->>'variation_refs' IS NOT NULL
   OR dt.document_type = 'variation';

-- Technical Documents Engineer Test Query  
SELECT dr.*, dt.document_type
FROM document_references dr
JOIN document_types dt ON dr.document_type_id = dt.id
WHERE dr.identifier LIKE 'DWG-%' 
   OR dr.identifier LIKE 'CCTR-%'
   OR dt.document_type = 'technical';

-- Correspondence Engineer Test Query
SELECT dr.*, dt.document_type
FROM document_references dr
JOIN document_types dt ON dr.document_type_id = dt.id
WHERE dr.identifier LIKE '%/DHBEP/%'
   OR dt.document_type = 'correspondence';

-- Contracts Clauses Test Query
SELECT dr.identifier, dr.title, 
       jsonb_array_elements_text(dr.metadata->'sow_clauses') as sow_clause
FROM document_references dr
WHERE dr.metadata->'sow_clauses' IS NOT NULL;

-- IMPORTANT NOTES:
-- 1. Replace 'Your Organization Name' with your actual organization name
-- 2. Replace 'your-org-id-here' with your actual organization UUID
-- 3. Generate actual embedding vectors for the vector store
-- 4. Adjust file_path values if you're storing files in Supabase Storage
-- 5. Test the specialist retrieval queries to ensure they return expected results

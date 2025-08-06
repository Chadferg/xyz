-- Analysis of Accordion Relationships - Comparing UI Mappings vs Database
-- This file analyzes the discrepancies between expected accordion structure and current database state

-- CURRENT DATABASE STATE ANALYSIS (from CSV):
-- Pages with parent_page_id set:
-- - Directors (00876) children: 00880, 00882, 00883, 00884, 00889, 00885, 00886, 00888, 00890, 00895
-- - Design (00800) children: 00825, 00835, 00850, 00860, 00870  
-- - Information Technology (02050) children: 00155, 00165
-- - Project Controls (02000) children: 02025, 02035
-- - Contracts (00400) children: 00425, 00435
-- - Developer (00872) children: 00873, 00875

-- EXPECTED RELATIONSHIPS (from UI mappings):
-- Most sections should have links to:
-- - "0200-all-documents.html" (corresponds to page_prefix 00200 - All Documents)
-- - "03010-email-management.html" (corresponds to page_prefix 03010 - Email Management)

-- MISSING RELATIONSHIPS IDENTIFIED:
-- The following parent sections should have Email Management (03010) and Document Control (00900) as children:

-- 1. Administration (00102) - MISSING both 03010 and 00900 as children
-- 2. Commercial (00200) - MISSING both 03010 and 00900 as children  
-- 3. Construction (00300) - MISSING both 03010 and 00900 as children
-- 4. Environmental (01000) - MISSING both 03010 and 00900 as children
-- 5. Ethics (01100) - MISSING both 03010 and 00900 as children
-- 6. Finance (01200) - MISSING both 03010 and 00900 as children
-- 7. Governance (01300) - MISSING both 03010 and 00900 as children
-- 8. Health (01400) - MISSING both 03010 and 00900 as children
-- 9. Human Resources (01500) - MISSING both 03010 and 00900 as children
-- 10. Local Content (01600) - MISSING both 03010 and 00900 as children
-- 11. Logistics (01700) - MISSING both 03010 and 00900 as children
-- 12. Legal (01750) - MISSING both 03010 and 00900 as children
-- 13. Operations (01800) - MISSING both 03010 and 00900 as children
-- 14. Other Parties (01850) - MISSING both 03010 and 00900 as children
-- 15. Procurement (01900) - MISSING both 03010 and 00900 as children
-- 16. Information Technology (02050) - MISSING both 03010 and 00900 as children
-- 17. Inspection (02075) - MISSING both 03010 and 00900 as children
-- 18. Public Relations (02100) - MISSING both 03010 and 00900 as children
-- 19. Quality Assurance (02200) - MISSING both 03010 and 00900 as children
-- 20. Quality Control (02250) - MISSING both 03010 and 00900 as children
-- 21. Safety (02400) - MISSING both 03010 and 00900 as children
-- 22. Security (02500) - MISSING both 03010 and 00900 as children
-- 23. Landscaping (03000) - MISSING both 03010 and 00900 as children

-- SUBSECTION RELATIONSHIPS:
-- Design subsections (00825, 00835, 00850, 00860, 00870) - MISSING both 03010 and 00900 as children
-- Director subsections (00880, 00882, 00883, 00884, 00889, 00885, 00886, 00888, 00890, 00895) - MISSING both 03010 and 00900 as children
-- Contract subsections (00425, 00435) - MISSING both 03010 and 00900 as children
-- Developer subsections (00873, 00875) - MISSING both 03010 and 00900 as children

-- SPECIAL CASES:
-- Document Control (00900) itself should NOT have 00900 as a child (would be circular)
-- Email Management (03010) itself should NOT have 03010 as a child (would be circular)
-- Project Controls (02000) has different structure - includes 02025 and 02035 as children, plus 00200 and 03010

-- SOLUTION:
-- Need to add parent_page_id relationships for 03010 and 00900 to be children of appropriate parent sections
-- Use appropriate display_order values to maintain proper ordering

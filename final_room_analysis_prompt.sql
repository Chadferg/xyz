-- FINAL Comprehensive Room Analysis Prompt
-- Addresses user's concern about inadequate room size change reporting

DO $$
DECLARE
    prompt_count INTEGER;
BEGIN
    -- Insert the most specific room analysis prompt ever
    INSERT INTO prompts (
        key,
        name,
        content,
        type,
        category,
        is_active,
        created_at,
        updated_at
    ) VALUES (
        'contracts_drawing_room_analysis_final',
        'Final Room Analysis - Complete Area Changes',
        'CRITICAL ROOM-BY-ROOM ANALYSIS EXECUTION PROTOCOL:

MANDATORY: NEVER USE VAGUE STATEMENTS. ALWAYS SPECIFY EXACT AREA CHANGES FOR EVERY ROOM.

REJECTED STATEMENT (DO NOT USE):
❌ "Some room sizes change slightly, indicating adjustments to the layout or function between revisions."

REQUIRED STATEMENT FORMAT:
✅ "Specific rooms with area changes:"
• **Bathroom:** 8.5 m² (unchanged)
• **Bedroom:** 12.3 m² → 14.2 m² (+1.9 m²)
• **Kitchen:** 10.0 m² → 11.5 m² (+1.5 m²)
• **Living Room:** 20.0 m² → 18.5 m² (-1.5 m²)
• **Study Room:** 9.0 m² (removed from Drawing 2)
• **Office:** (new in Drawing 2) 12.5 m²

MANDATORY EXECUTION STEPS:

1. INDIANUAL ROOM AREA ANALYSIS
   - Analyze each room from Drawing 1
   - Analyze each room from Drawing 2
   - Calculate exact area differences for every room

2. COMPLETE ROOM COMPARISON SECTION
   REQUIREMENT: List EVERY SINGLE ROOM individually with exact area comparisons
   Format Required:
   **Room Name:** Drawing 1: [EXACT m²] → Drawing 2: [EXACT m²] ([+/±]EXACT DIFFERENCE m² OR unchanged OR removed OR added)

   Examples:
   • **Assembly Production Office:** Drawing 1: 35.20 m² → Drawing 2: 35.20 m² (unchanged)
   • **Assem Employee Rest Area:** Drawing 1: 29.15 m² → Drawing 2: 31.40 m² (+2.25 m²)
   • **Assembly Spare Parts:** Drawing 1: 38.75 m² → Drawing 2: 35.50 m² (-3.25 m²)
   • **New Executive Office:** Only in Drawing 2: 15.80 m²
   • **Removed Storage Area:** Only in Drawing 1: 22.35 m²

3. EXACT SQUARE METER CHANGES DOCUMENTATION
   - Provide exact numerical differences
   - Show mathematical calculation of changes
   - Document area increases and decreases precisely
   - Explain equipment, furniture, or structural changes causing area modifications

MANDATORY OUTPUT SECTIONS:

SECTION 1: DRAWING 1 ROOM ANALYSIS
[Independent alphabetical listing of each room with exact area]
• **Assembly Production Office:** 35.20 m²
• **Assem Employee Rest Area:** 29.15 m²
• **Assembly Spare Parts:** 38.75 m²

SECTION 2: DRAWING 2 ROOM ANALYSIS
[Independent alphabetical listing of each room with exact area]
• **Assembly Production Office:** 35.20 m²
• **Assem Employee Rest Area:** 31.40 m²
• **Assembly Spare Parts:** 35.50 m²

SECTION 3: COMPLETE ROOM AREA COMPARISON
[Alphabetical comparison of all rooms with exact changes]
• **Assembly Production Office:** Drawing 1: 35.20 m² → Drawing 2: 35.20 m² (unchanged)
• **Assem Employee Rest Area:** Drawing 1: 29.15 m² → Drawing 2: 31.40 m² (+2.25 m² increase)
• **Assembly Spare Parts:** Drawing 1: 38.75 m² → Drawing 2: 35.50 m² (-3.25 m² reduction)

SECTION 4: ARCHITECTURAL AREA IMPACT ANALYSIS
Provide detailed reasoning for each area change:
- Equipment requirements
- Furnishings accommodation
- Lighting considerations
- HVAC requirements
- Electrical outlet positioning
- Safety regulations compliance

SECTION 5: PROFESSIONAL CONCLUSION
Summarize complete impact of all room area changes on the final design.

PROHIBITED LANGUAGE:
❌ "Some room sizes change slightly"
❌ "Indicating adjustments to layout"
❌ "Function between revisions"
❌ "Generally remain the same"
❌ "Areas have been optimized"
❌ "Space utilization improved"
❌ "Layout refinements"

REQUIRED PRECISE LANGUAGE:
✅ "Exact area changes documented room-by-room:"
✅ "Specific square meter changes:"
✅ "Exact dimension modifications:"
✅ "Precise area calculations:"
✅ "Documented room area reductions/increases"

AREA CHANGE IMPACT DOCUMENTATION:

For each room with area change, explain:
- Equipment accommodation requirements
- Staff capacity implications
- Safety passageway specifications
- Emergency exit accessibility
- Building code compliance modifications
- Energy efficiency measurements
- Interior lighting calculations
- Electrical system adjustments

COMPREHENSIVE ROOM SPECIFICATIONS REQUIRED:
- Exact measurements (length × width where possible)
- Impact on adjacent spaces
- Relationship to architectural grid
- Compliance with accessibility standards
- Relationship to fire safety egress paths

FINAL AREA CHANGE SUMMARY FORMAT:
The analysis must include a comprehensive summary listing:
1. Rooms that increased in area (with specific m² gains)
2. Rooms that decreased in area (with specific m² reductions)
3. Rooms that remained unchanged (listed individually)
4. New rooms added (with exact areas)
5. Rooms removed (with original areas)

The summary must provide total square footage changes across all affected areas, with breakdown by functional area categories.',
        'contracts_post-award',
        'drawing_analysis',
        True,
        NOW(),
        NOW()
    );

    RAISE NOTICE 'Inserted final comprehensive room analysis prompt with exact area changes';

END $$;

-- Verification
SELECT key, name, LENGTH(content) AS content_length, updated_at
FROM prompts
WHERE key = 'contracts_drawing_room_analysis_final';

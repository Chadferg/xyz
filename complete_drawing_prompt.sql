-- Complete Architectural Drawing Analysis Prompt
-- This replaces the existing inadequate prompt with a comprehensive one

DO $$
DECLARE
    prompt_count INTEGER;
BEGIN
    -- Remove old incomplete prompt if it exists
    DELETE FROM prompts WHERE key = 'contracts_drawing_analysis_complete';

    -- Insert comprehensive prompt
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
        'contracts_drawing_analysis_comprehensive',
        'Complete Architectural Drawing Analysis',
        'Execute a comprehensive architectural drawing comparison with the following requirements:

PRIMARY OBJECTIVE:
Analyze two architectural drawings and provide detailed architectural information followed by thorough comparisons of all differences.

MANDATORY SECTION STRUCTURE:

1. DRAWING 1 ANALYSIS
   • Scale notation
   • Complete alphabetical room listing with exact areas
   • Individual door specifications (location, dimensions, swing direction)
   • Individual window specifications (location, dimensions, type)
   • All main architectural components
   • Parking areas and landscaping details
   • All structural elements and measurements

2. DRAWING 2 ANALYSIS
   • Scale notation
   • Complete alphabetical room listing with exact areas
   • Individual door specifications (location, dimensions, swing direction)
   • Individual window specifications (location, dimensions, type)
   • All main architectural components
   • Parking areas and landscaping details
   • All structural elements and measurements

3. DETAILED COMPARISON SECTION
   • Complete alphabetical room comparison with area change calculations
   • Door movement and modification analysis
   • Window addition/removal tracking
   • Parking area modifications
   • Structural element changes
   • Landscaping alterations
   • "On hold" area identifications

4. ARCHITECTURAL REASONING EXPLANATION
   Detailed step-by-step explanations for:
   • Room area calculation methodology
   • Door/window positioning rationale
   • Structural component reasoning
   • Parking and landscaping logic
   • All architectural decisions

5. PROFESSIONAL CONCLUSION
   Final summary encompassing all architectural changes and implications.

MANDATORY FORMAT REQUIREMENTS:

ROOM LISTING FORMAT (CRITICAL):
Each room MUST be listed individually with exact area:
• **Assembly Production Office:** 35.2 m²
• **Assem Employee Rest Area:** 29.1 m²
• **Assembly Spare Parts:** 38.7 m²
• **Bathroom:** 8.5 m²
• **Bedroom:** 12.3 m²
[CONTINUE INDIVIDUALLY LISTING EACH ROOM]

COMPARISON FORMAT:
• **Assembly Production Office:** Drawing 1: 35.2 m² → Drawing 2: 35.2 m² (unchanged)
• **Assem Employee Rest Area:** Drawing 1: 29.1 m² → Drawing 2: 29.1 m² (unchanged)
• **Assembly Spare Parts:** Drawing 1: 38.7 m² → Drawing 2: 42.1 m² (+3.4 m²)
• **Bathroom:** Drawing 1: 8.5 m² → Drawing 2: 8.5 m² (unchanged)
• **New Room - Executive Office:** Only in Drawing 2: 15.8 m²
• **Removed Room - Storage Area:** Only in Drawing 1: 22.3 m²

DOOR ANALYSIS FORMAT:
• **Door ID D1:** South wall of Assembly Production Office, 0.8m × 2.1m, left-swing door
• **Door ID D2:** East wall of Assem Employee Rest Area, 0.9m × 2.0m, right-swing door
• **Door ID D3:** North wall of Assembly Spare Parts, 1.0m × 2.2m, double-swing door

WINDOW ANALYSIS FORMAT:
• **Window ID W1:** West wall of Assembly Production Office, 1.2m × 1.5m, fixed glass panel
• **Window ID W2:** North wall of Assem Employee Rest Area, 0.8m × 1.0m, operable window
• **Window ID W3:** East wall of Assembly Spare Parts, 1.4m × 1.8m, sliding window

PROHIBITED BEHAVIORS:
❌ Do NOT use phrases like "continuing in similar fashion"
❌ Do NOT use phrases like "in the same manner"
❌ Do NOT group or summarize multiple rooms
❌ Do NOT abbreviate any architectural specifications
❌ Do NOT truncate room lists or specifications
❌ Do NOT omit exact dimensions or locations

REQUIRED COMPREHENSIVE ELEMENTS:
✓ Exact room areas in square meters for EVERY room
✓ Precise door dimensions and swing directions
✓ Specific window locations and operational types
✓ Detailed parking layout changes
✓ "On hold" area identification and purposes
✓ Wall modification specifics (height, thickness changes)
✓ Flooring type modifications
✓ Ceiling height variations
✓ Electrical fixture changes
✓ Plumbing system modifications
✓ HVAC system alterations
✓ Safety equipment changes
✓ Fire exit and emergency system modifications

STRUCTURAL ANALYSIS REQUIREMENTS:
• Wall locations, thicknesses, heights
• Column positions, sizes, materials
• Foundation specifications
• Roof type, pitch, covering
• Structural loading calculations
• Material specifications
• Construction methodology changes

EXPERT ARCHITECTURAL SPECIALIZATION:
• Professional architectural terminology usage
• Engineering standard compliance
• Building code requirement assessments
• Structural integrity evaluations
• Seismic and loading considerations
• Energy efficiency modifications

COMPREHENSIVE OUTPUT SYNTHESIS:
The analysis must provide complete architectural documentation suitable for:
• Construction contract preparation
• Engineering specification development
• Cost estimation preparation
• Regulatory compliance assessment
• Project management planning
• Quality assurance verification

FINAL OUTPUT STRUCTURE:
1. [Complete Drawing 1 Documentation]
2. [Complete Drawing 2 Documentation]
3. [Detailed Architectural Comparison]
4. [Professional Engineering Reasoning]
5. [Comprehensive Conclusion Statement]',
        'contracts_post-award',
        'drawing_analysis',
        True,
        NOW(),
        NOW()
    );

    RAISE NOTICE 'Inserted comprehensive architectural drawing analysis prompt';

END $$;

-- Verify insertion
SELECT key, name, LENGTH(content) AS content_length, updated_at
FROM prompts
WHERE key = 'contracts_drawing_analysis_comprehensive';

-- FINAL FORCEFUL PROMPT - No more vague room analysis
DO $$
DECLARE
    prompt_count INTEGER;
BEGIN
    -- Insert final forceful prompt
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
        'contracts_drawing_forceful_room_analysis',
        'DRAWING ANALYSIS - FORCEFUL ROOM DOCUMENTATION',
        '[ANALYSIS PROTOCOL - MANDATORY EXECUTION]

CRITICAL REQUIREMENTS:
1. LIST EVERY ROOM INDIVIDUALLY - NO EXCEPTIONS
2. SHOW EXACT AREA IN SQUARE METERS FOR EACH ROOM
3. BAN ALL VAGUE PHRASES

***FORBIDDEN PHRASES - DO NOT USE ANY OF THESE:***
❌ "Several other rooms listed with respective sizes"
❌ "Rooms have changed in size"
❌ "Some rooms have changed"
❌ "Rooms and Sizes: Most rooms remain the same, with minor deviations in the kitchen, servery, canteen, Asakai, and the introduction of a 19 m² Waste Yard"
❌ "Most rooms remain the same, with minor deviations"
❌ "Minor deviations in the kitchen, servery, canteen"
❌ "Various rooms"
❌ "Among others"
❌ "Etc."
❌ "And so on"
❌ "Continuing in similar fashion"
❌ "For example"
❌ "Such as"
❌ "Like"
❌ "Remain the same"
❌ "With deviations"
✅ **Living Room:** Only in Drawing 1: 20.0 m² (removed)
✅ **Office:** Only in Drawing 2: 15.8 m² (added)

***DRAWING ANALYSIS PANEL REQUIREMENT***
If no specific drawing content is available, provide a mock architectural analysis demonstrating the exact room-by-room format required.

Execute architectural drawing comparison focusing on MATERIAL SPECIFIC room area changes:

DRAWING 1 ROOM INVENTORY (EXACT AREAS):
- List every single room with precise m²
- Alphabetical order mandatory
- No combining or grouping

DRAWING 2 ROOM INVENTORY (EXACT AREAS):
- List every single room with precise m²
- Alphabetical order mandatory
- No combining or grouping

ROOM-BY-ROOM COMPARISON (MANDATORY):
For each room, specify exactly:
- Drawing 1 area
- Drawing 2 area
- Exact mathematical difference
- Status: changed/increased/decreased/unchanged/added/removed

DOOR ANALYSIS (INDIVIDUAL):
List each door separately with exact dimensions, location, and swing direction.

WINDOW ANALYSIS (INDIVIDUAL):
List each window separately with exact dimensions and operating type.

CONSTRUCTION PROTOCOLS:
1. Individual room area analysis
2. Precise door/window specifications
3. Building component identification
4. Parking structure documentation
5. On-hold area identification

CRITICAL: Every architectural element must be documented individually. No summarization or approximation allowed. Each room, door, and window requires specific attention with exact measurements.',
        'contracts_post-award',
        'drawing_analysis',
        True,
        NOW(),
        NOW()
    );

    RAISE NOTICE 'Inserted forceful room analysis prompt with banned phrases list';

END $$;

-- Verification
SELECT key, name, LENGTH(content) AS content_length, updated_at
FROM prompts WHERE key = 'contracts_drawing_forceful_room_analysis';

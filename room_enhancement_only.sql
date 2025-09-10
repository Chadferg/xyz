-- ENHANCEMENT ONLY: Fix room area change documentation while preserving all architectural sections
-- Run this AFTER running insert_drawing_prompt.sql to add precise room area analysis

DO $$
DECLARE
    existing_content TEXT;
    updated_content TEXT;
BEGIN
    -- First, get the existing comprehensive prompt content
    SELECT content INTO existing_content
    FROM prompts
    WHERE key = 'contracts_drawing_comparison_default';

    IF existing_content IS NULL THEN
        RAISE NOTICE 'Prompt not found - run insert_drawing_prompt.sql first';
        RETURN;
    END IF;

    -- Replace the vague room comparison section with specific requirements
    updated_content := REPLACE(existing_content,
        'Specifying which rooms have changed, listing any newly added rooms and stating what additional elements (if any) have been included in one drawing and not in the other.',
        'For room area changes, provide PRECISE documentation: Create an alphabetical list of ALL rooms from both drawings with EXACT area comparisons. Format: "Room Name: Drawing 1: XX.X m² → Drawing 2: YY.Y m² (±Z.Z m²)" or "unchanged" or "removed" or "added". List EVERY SINGLE room individually with exact square meter differences. PROHIBITED: Vague statements like "Some room sizes change slightly" or "continuing in similar fashion". Each room must be documented separately.');

    -- Update Step 3 to be more specific about room comparisons
    updated_content := REPLACE(updated_content,
        'Identify room changes: specify which rooms have changed, add any new room specifics, and include additional elements.',
        'Room analysis requirement: Provide exhaustive room-by-room comparison with exact areas. Format each room individually: "[Room Name]: Drawing 1: [exact m²] → Drawing 2: [exact m²] ([+/-]exact difference m²)" or "[New Room - Name]: Only in Drawing 2: [exact m²]" or "[Removed Room - Name]: Only in Drawing 1: [exact m²]". List each room separately - no grouping or summarization allowed.');

    -- Add explicit prohibition in the steps section
    updated_content := REPLACE(updated_content,
        'Provide comprehensive room comparison: Create an alphabetical list of ALL rooms from both drawings, clearly indicating area changes (e.g., Bedroom: 15m² → 17m² (+2m²) OR unchanged) and note any new rooms or removed rooms.',
        'ROOM ANALYSIS REQUIREMENT: Provide detailed room-by-room area analysis. List EVERY room individually with exact area changes. PROHIBITED: General statements like "some rooms change". REQUIRED: Individual room format "[Room Name]: Drawing 1: [exact m²] → Drawing 2: [exact m²] ([+/-]exact difference m²)" or "unchanged" or "removed" or "added".');

    -- Add the requirement to the example section
    updated_content := REPLACE(updated_content,
        ' Comprehensive room comparison section with alphabetical listing showing area changes - EXPLICITLY LIST EACH ROOM AND COMPARISON. For example: "Bathroom: unchanged at 8.5m²", "Bedroom: increased from 12m² to 15m² (+3m²)", "Kitchen: unchanged at 10m²", "Living Room: removed from Drawing 2", "New Room - Office: added with area 9m²".',
        ' Detailed room comparison section with complete individual room listings - EXPLICITLY document each room: "Bathroom: Drawing 1: 8.5 m² → Drawing 2: 8.5 m² (unchanged)", "Bedroom: Drawing 1: 12 m² → Drawing 2: 15 m² (+3 m²)", "Kitchen: Drawing 1: 10 m² → Drawing 2: 10 m² (unchanged)", "Living Room: Only in Drawing 1: 20 m² (removed)", "Executive Office: Only in Drawing 2: 9 m² (new addition)". EVERY single room change must be documented individually.');

    -- Update the prompt with the enhanced room section
    UPDATE prompts
    SET content = updated_content,
        updated_at = NOW()
    WHERE key = 'contracts_drawing_comparison_default';

    RAISE NOTICE 'Enhanced room area analysis section - all other architectural sections preserved';

END $$;

-- Verification
SELECT key, LENGTH(content) AS content_length, updated_at
FROM prompts
WHERE key = 'contracts_drawing_comparison_default';

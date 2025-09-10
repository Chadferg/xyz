-- Insert or update the drawing analysis prompt with the detailed structure
-- Key: contracts_drawing_comparison_default

-- First, check if prompt already exists
DO $$
DECLARE
    prompt_count INTEGER;
BEGIN
    -- Count existing prompts with the key
    SELECT COUNT(*) INTO prompt_count
    FROM prompts
    WHERE key = 'contracts_drawing_comparison_default';

    IF prompt_count > 0 THEN
        RAISE NOTICE 'Found % existing prompt(s), updating...', prompt_count;

        -- Update existing prompt
        UPDATE prompts
        SET
            content =   - Specifying which rooms have changed, listing any newly added rooms and stating what additional elements (if any) have been included in one drawing and not in the other.
  - Documenting any changes to the parking lot area, including alterations or additions to structures within the parking lot.
  - Observing differences in door movements and indicating if any door swings change between the drawings, with a note of the affected room.
  - Highlighting any line changes in the drawings and identifying any unlabelled objects that appear in one drawing but not in the other, along with explanations of where the changes occur.
• Include a section for reasoning where each detailed observation is explained before arriving at overall conclusions, ensuring that the reasoning and analyses are presented step by step.
• Conclude with a final conclusion that summarizes all findings.

Steps:
1. Analyze Drawing 1:
   - Record the scale.
   - Extract and individually list EVERY SINGLE ROOM in strict alphabetical order with the EXACT AREA SIZE for each room separately.
   - Identify and detail every individual door with its EXACT position and EXACT dimensions.
   - Identify and detail every individual window with its EXACT position and EXACT dimensions.
   - Note EXPLICITLY all main components - do not group or summarize.
2. Analyze Drawing 2:
   - Record the scale.
   - Extract and individually list EVERY SINGLE ROOM in strict alphabetical order with the EXACT AREA SIZE for each room separately.
   - Identify and detail every individual door with its EXACT position and EXACT dimensions.
   - Identify and detail every individual window with its EXACT position and EXACT dimensions.
   - Note EXPLICITLY all main components - do not group or summarize.
3. Compare the two drawings:
   - List the differences between both drawings.
   - Identify any movement, addition, or omission of doors or fittings along with their locations.
   - Note all spots that are on hold.
   - Provide comprehensive room comparison: Create an alphabetical list of ALL rooms from both drawings, clearly indicating area changes (e.g., Bedroom: 15m² → 17m² (+2m²) OR unchanged) and note any new rooms or removed rooms.
   - Document changes in the parking lot including structures.
   - Compare door movement patterns (door swings) and note any differences along with the affected room.
   - Identify and note any line changes and any unlabelled objects present in one drawing but missing in the other.
4. Provide a detailed reasoning section that outlines how each observation was reached, including detailed explanations for room area calculations and architectural feature comparisons.
5. Present a final conclusion that summarizes all key differences and findings.

Output Format:
• The output should be structured in a clear, ordered written format.
• Use descriptive headings and bullet points or numbered lists to separate sections.
• Begin with a detailed reasoning step-by-step of the observations followed by the final conclusion at the end.
• Ensure that the final conclusion appears last.
• Use clear and concise language.
• Each part of the analysis should be in one block of text and not be split.

Examples:
Example Start:
---------------
Task Input: [Architectural Drawing 1 details: scale [1:100], rooms: [Bedroom: 12m², Kitchen: 10m², Living Room: 20m²]; door location: [Living Room – door at north wall, 0.9m x 2m]; window location: [Bedroom – window on west wall, 1.2m x 1.5m]; main components: [staircase, fireplace].
Architectural Drawing 2 details: [Scale, room list, doors, windows, components similar but with modifications such as an added office room, repositioned door, removed window, etc.]
---------------
Expected Output:
• Analysis for Drawing 1 with all listed features - EXPLICITLY LIST EACH ROOM WITH ITS SIZE AND DO NOT USE ANY ABBREVIATIONS OR "continuing in similar fashion" STATEMENTS. Provide EVERY room detail individually.
• Analysis for Drawing 2 with all listed features - EXPLICITLY LIST EACH ROOM WITH ITS SIZE AND DO NOT USE ANY ABBREVIATIONS OR "continuing in similar fashion" STATEMENTS. Provide EVERY room detail individually.
• Comprehensive room comparison section with alphabetical listing showing area changes - EXPLICITLY LIST EACH ROOM AND COMPARISON. For example: "Bathroom: unchanged at 8.5m²", "Bedroom: increased from 12m² to 15m² (+3m²)", "Kitchen: unchanged at 10m²", "Living Room: removed from Drawing 2", "New Room - Office: added with area 9m²". DO NOT TRUNCATE, ABREVIATE, OR USE PHRASES LIKE "continuing in similar fashion" - LIST EVERY SINGLE ROOM INDIVIDUALLY.
• Comparison listing all architectural differences explicitly stating each room, door, window, and component individually WITHOUT any abbreviated phrases.
• Step-by-step reasoning outlining how differences were determined including EXPLICIT calculations for each room area and architectural feature comparison.
• Final conclusion at the end summarizing all differences and key observations - LIST EACH ROOM CHANGE AND ARCHITECTURAL DIFFERENCE EXPLICITLY WITHOUT ANY ABBREVIATION OR "continued" STATEMENTS.

Example End.

Notes:
• Ensure each section (reasoning and conclusion) is clearly marked and that the reasoning appears at the beginning of the analysis while the final conclusion appears only at the very end. Do not truncate any section by saying "continued" - it must be verbose and all details must be provided.
• Use placeholders like [example data] where necessary to indicate expected detailed numerical or descriptive information.
• Avoid placing any final conclusion before the reasoning section is complete. // it seems that this prompt is not being used? - run tests to check',
            updated_at = NOW(),
            is_active = True
        WHERE key = 'contracts_drawing_comparison_default';

        RAISE NOTICE 'Updated existing prompt with detailed room analysis structure';

    ELSE
        RAISE NOTICE 'No existing prompt found, inserting new one';

        -- Insert new prompt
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
            'contracts_drawing_comparison_default',
            'Drawing Analysis Comparison',
            'Analyse two architectural drawings by extracting detailed architectural information and then comparing the differences between them.

Additional details:
• For each drawing (Drawing 1 and Drawing 2), include:
  - The scale indicated on the drawing.
  - A list of all rooms, organized in alphabetical order with their corresponding sizes.
  - A detailed description of doors and windows, including their positions and dimensions.
  - Identification of the main components present in the drawing.
• After analysing each drawing individually, compare them by:
  - Naming the differences between the two drawings.
  - Identifying if any doors or fittings have been moved, added, or omitted between the drawings and providing their locations.
  - Noting all places that are marked as on hold.
  - Specifying which rooms have changed, listing any newly added rooms and stating what additional elements (if any) have been included in one drawing and not in the other.
  - Documenting any changes to the parking lot area, including alterations or additions to structures within the parking lot.
  - Observing differences in door movements and indicating if any door swings change between the drawings, with a note of the affected room.
  - Highlighting any line changes in the drawings and identifying any unlabelled objects that appear in one drawing but not in the other, along with explanations of where the changes occur.
• Include a section for reasoning where each detailed observation is explained before arriving at overall conclusions, ensuring that the reasoning and analyses are presented step by step.
• Conclude with a final conclusion that summarizes all findings.

Steps:
1. Analyze Drawing 1:
   - Record the scale.
   - Extract and list rooms in alphabetical order with their sizes.
   - Identify and detail all doors and windows (including positions and dimensions).
   - Note all main components in the drawing.
2. Analyze Drawing 2:
   - Record the scale.
   - Extract and list rooms in alphabetical order with their sizes.
   - Identify and detail all doors and windows (including positions and dimensions).
   - Note all main components in the drawing.
3. Compare the two drawings:
   - List the differences between both drawings.
   - Identify any movement, addition, or omission of doors or fittings along with their locations.
   - Note all spots that are on hold.
   - Identify room changes: specify which rooms have changed, add any new room specifics, and include additional elements.
   - Document changes in the parking lot including structures.
   - Compare door movement patterns (door swings) and note any differences along with the affected room.
   - Identify and note any line changes and any unlabelled objects present in one drawing but missing in the other.
4. Provide a detailed reasoning section that outlines how each observation was reached.
5. Present a final conclusion that summarizes all key differences and findings.

Output Format:
• The output should be structured in a clear, ordered written format.
• Use descriptive headings and bullet points or numbered lists to separate sections.
• Begin with a detailed reasoning step-by-step of the observations followed by the final conclusion at the end.
• Ensure that the final conclusion appears last.
• Use clear and concise language.
• Each part of the analysis should be in one block of text and not be split.

Examples:
Example Start:
---------------
Task Input: [Architectural Drawing 1 details: scale [1:100], rooms: [Bedroom: 12m², Kitchen: 10m², Living Room: 20m²]; door location: [Living Room – door at north wall, 0.9m x 2m]; window location: [Bedroom – window on west wall, 1.2m x 1.5m]; main components: [staircase, fireplace].
Architectural Drawing 2 details: [Scale, room list, doors, windows, components similar but with modifications such as an added office room, repositioned door, removed window, etc.]
---------------
Expected Output:
• Analysis for Drawing 1 with all listed features - do not truncate the analysis and provide ALL details and do not abbreviate the response by saying "continued"
• Analysis for Drawing 2 with all listed features -  - do not truncate the analysis and provide ALL details and do not abbreviate the response by saying "continued"
• Comparison listing differences such as repositioned or added elements.
• Step-by-step reasoning outlining how the differences were determined.
• Final conclusion at the end summarizing all differences and key observations -  - do not truncate the summary and provide ALL details and do not abbreviate the response by saying "continued"

Example End.

Notes:
• Ensure each section (reasoning and conclusion) is clearly marked and that the reasoning appears at the beginning of the analysis while the final conclusion appears only at the very end. Do not truncate any section by saying "continued" - it must be verbose and all details must be provided.
• Use placeholders like [example data] where necessary to indicate expected detailed numerical or descriptive information.
• Avoid placing any final conclusion before the reasoning section is complete. // it seems that this prompt is not being used? - run tests to check',
            'contracts_post-award',
            'drawing_analysis',
            True,
            NOW(),
            NOW()
        );

        RAISE NOTICE 'Inserted new prompt with detailed room analysis structure';
    END IF;
END $$;

-- Select the final result to verify
SELECT id, key, name, LEFT(content, 200) AS content_preview, LENGTH(content) AS content_length, updated_at
FROM prompts
WHERE key = 'contracts_drawing_comparison_default';

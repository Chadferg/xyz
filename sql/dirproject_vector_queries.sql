-- Select query for a_00895_dirproject_vector table
-- Filters by workspace and agent state within the metadata jsonb column
SELECT
    id,
    metadata,
    content
FROM
    a_00895_dirproject_vector
WHERE
    metadata->>'workspace' = 'your_workspace_name' -- Replace with the actual workspace name
    AND metadata->>'agent_state' = 'your_agent_state'; -- Replace with the actual agent state

-- Example of an INSERT statement (part of an upsert)
-- This demonstrates how to insert data with relevant metadata for workspace and agent state
INSERT INTO a_00895_dirproject_vector (embedding, metadata, content)
VALUES (
    '[...]', -- Replace with the actual vector embedding
    '{"workspace": "your_workspace_name", "agent_state": "your_agent_state", "other_data": "..."}', -- Replace with actual metadata
    'Your content here' -- Replace with the actual content
);

-- Example of an UPSERT statement (INSERT ... ON CONFLICT)
-- This demonstrates how to insert data or update if a conflict occurs (e.g., on a unique constraint like 'id' if you were providing it)
-- Note: This example assumes a unique constraint exists that you would be conflicting on.
-- If you are relying on the default gen_random_uuid(), a simple INSERT is sufficient for adding new data.
/*
INSERT INTO a_00895_dirproject_vector (id, embedding, metadata, content)
VALUES (
    'a_specific_uuid', -- Provide a specific UUID if you want to upsert on ID
    '[...]', -- Replace with the actual vector embedding
    '{"workspace": "your_workspace_name", "agent_state": "your_agent_state", "other_data": "..."}', -- Replace with actual metadata
    'Your content here' -- Replace with the actual content
)
ON CONFLICT (id) -- Replace 'id' with the actual unique constraint column(s)
DO UPDATE SET
    embedding = EXCLUDED.embedding,
    metadata = EXCLUDED.metadata,
    content = EXCLUDED.content;
*/

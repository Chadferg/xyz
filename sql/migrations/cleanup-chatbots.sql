-- Chatbot Cleanup Script
-- This will reduce chatbots from 148 to 16 essential instances
-- 
-- BACKUP FIRST: CREATE TABLE chatbots_backup AS SELECT * FROM chatbots;

-- Step 1: Create backup table (handle existing backup)
DROP TABLE IF EXISTS chatbots_backup;
CREATE TABLE chatbots_backup AS SELECT * FROM chatbots;

-- Step 2: Verify current count
SELECT 'Before cleanup' as status, COUNT(*) as total_chatbots FROM chatbots;

-- Step 3: Show what will be retained (for verification)
SELECT 'WILL BE RETAINED' as action, page, state, flow_id 
FROM chatbots 
WHERE 
  -- Keep Contracts Post-Award Legacy (Compare, Compliance)
  (page = '00435' AND state IN ('compare', 'compliance'))
  OR
  -- Keep Contracts Post-Award essential functions
  (page = '0435-contracts-post-award' AND state IN ('analyze', 'modal-corresp-reply-upsert', 'modal-docx-upsert', 'qa', 'summarize', 'upsert'))
  OR
  -- Keep Document Control functions
  (page = '00900-document-control' AND state IN ('analyze', 'compare', 'compliance', 'qa', 'summarize', 'translate'))
  OR
  -- Keep Safety specialized agents
  (page = '2400-safety' AND state IN ('agent_risk_assessment', 'agent_minutes_compilation'))
ORDER BY page, state;

-- Step 4: Show what will be deleted (for verification)
SELECT 'WILL BE DELETED' as action, page, state, flow_id 
FROM chatbots 
WHERE NOT (
  -- Keep Contracts Post-Award Legacy (Compare, Compliance)
  (page = '00435' AND state IN ('compare', 'compliance'))
  OR
  -- Keep Contracts Post-Award essential functions
  (page = '0435-contracts-post-award' AND state IN ('analyze', 'modal-corresp-reply-upsert', 'modal-docx-upsert', 'qa', 'summarize', 'upsert'))
  OR
  -- Keep Document Control functions
  (page = '00900-document-control' AND state IN ('analyze', 'compare', 'compliance', 'qa', 'summarize', 'translate'))
  OR
  -- Keep Safety specialized agents
  (page = '2400-safety' AND state IN ('agent_risk_assessment', 'agent_minutes_compilation'))
)
ORDER BY page, state;

-- Step 5: Move legacy chatbots to main Contracts Post-Award page
UPDATE chatbots 
SET page = '0435-contracts-post-award' 
WHERE page = '00435' AND state IN ('compare', 'compliance');

-- Step 6: Execute the cleanup
DELETE FROM chatbots 
WHERE NOT (
  -- Keep Contracts Post-Award essential functions (including moved legacy ones)
  (page = '0435-contracts-post-award' AND state IN ('analyze', 'modal-corresp-reply-upsert', 'modal-docx-upsert', 'qa', 'summarize', 'upsert', 'compare', 'compliance'))
  OR
  -- Keep Document Control functions
  (page = '00900-document-control' AND state IN ('analyze', 'compare', 'compliance', 'qa', 'summarize', 'translate'))
  OR
  -- Keep Safety specialized agents
  (page = '2400-safety' AND state IN ('agent_risk_assessment', 'agent_minutes_compilation'))
);


-- Step 6: Verify final count (UNCOMMENT AFTER CLEANUP)
/*
SELECT 'After cleanup' as status, COUNT(*) as total_chatbots FROM chatbots;

-- Step 7: Show final retained chatbots (UNCOMMENT AFTER CLEANUP)
SELECT 'FINAL RETAINED' as status, page, state, flow_id 
FROM chatbots 
ORDER BY page, state;
*/

-- To restore if needed: INSERT INTO chatbots SELECT * FROM chatbots_backup;

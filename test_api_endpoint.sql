-- Since database is correct, the issue must be API/application level

-- VERIFIED: Database has correct Construction Industry Specialist prompt
-- Next step: Test if the API is actually serving this data

-- RECOMMENDED ACTION: Test the actual API endpoint that serves the prompt
-- curl -X GET http://localhost:3060/api/prompts/key/contracts_correspondence_agent
-- Should return the Construction Industry Specialist content above

-- RESTART SEQUENCE TO CLEAR CACHE:
-- 1. Stop the servers (Ctrl+C in terminals)
-- 2. Restart with: ./build_and_serve.sh
-- 3. Test agent again

-- If still hanging, then the issue might be in the agent code itself
-- Let me check if the agent is even REACHING the prompt lookup...

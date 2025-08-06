-- This script adds missing chatbot states for pages based on the provided image.
-- Assumption: For pages with 2 entries, the missing state is 'agent'.
-- Assumption: For the page with 1 entry (1100-mechanical), the missing states are 'upsert' and 'agent'.
INSERT INTO chatbots (page, state, flow_id) VALUES ('0425-contracts-pre-award', 'agent', '018e522b-964a-46a0-b457-0ae43f4984d4');
INSERT INTO chatbots (page, state, flow_id) VALUES ('0850-civil-engineering', 'agent', '018e522b-964a-46a0-b457-0ae43f4984d4');
INSERT INTO chatbots (page, state, flow_id) VALUES ('1600-finance', 'agent', '018e522b-964a-46a0-b457-0ae43f4984d4');
INSERT INTO chatbots (page, state, flow_id) VALUES ('1700-governance', 'agent', '018e522b-964a-46a0-b457-0ae43f4984d4');
INSERT INTO chatbots (page, state, flow_id) VALUES ('1800-health', 'agent', '018e522b-964a-46a0-b457-0ae43f4984d4');
INSERT INTO chatbots (page, state, flow_id) VALUES ('2000-human-resources', 'agent', '018e522b-964a-46a0-b457-0ae43f4984d4');
INSERT INTO chatbots (page, state, flow_id) VALUES ('2600-quality-assurance', 'agent', '018e522b-964a-46a0-b457-0ae43f4984d4');
INSERT INTO chatbots (page, state, flow_id) VALUES ('2800-security', 'agent', '018e522b-964a-46a0-b457-0ae43f4984d4');
INSERT INTO chatbots (page, state, flow_id) VALUES ('2900-quality-control', 'agent', '018e522b-964a-46a0-b457-0ae43f4984d4');

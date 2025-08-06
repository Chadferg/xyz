-- Delete all chatbot configurations with the state 'agents' (plural)
DELETE FROM chatbots
WHERE state = 'agents';

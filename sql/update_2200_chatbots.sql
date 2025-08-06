-- SQL statements to update chatbot configurations for page 2200-quality-assurance

INSERT INTO chatbots (page, state, flow_id)
VALUES ('2200-quality-assurance', 'workspace', '717f9199-03a7-4fb5-983d-3f77869017f4')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id, updated_at = NOW();

INSERT INTO chatbots (page, state, flow_id)
VALUES ('2200-quality-assurance', 'upsert', '682de134-6cb9-45a2-aa43-b1e1b2b60ce0')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id, updated_at = NOW();

INSERT INTO chatbots (page, state, flow_id)
VALUES ('2200-quality-assurance', 'agents', '4faa17de-8041-45f0-9815-91b6ddfdcb2')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id, updated_at = NOW();

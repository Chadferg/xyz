-- SQL statements to update chatbot configurations for page 0900-document-control

INSERT INTO chatbots (page, state, flow_id)
VALUES ('0900-document-control', 'workspace', '93a8e99e-fab8-4d19-855e-ed754f5709c9')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id, updated_at = NOW();

INSERT INTO chatbots (page, state, flow_id)
VALUES ('0900-document-control', 'upsert', '010b931f-deaa-44a5-85dd-88b99c846dfc')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id, updated_at = NOW();

INSERT INTO chatbots (page, state, flow_id)
VALUES ('0900-document-control', 'agents', 'b7e3bb6c-9d84-4fe8-b8fb-cab6384d9c88')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id, updated_at = NOW();

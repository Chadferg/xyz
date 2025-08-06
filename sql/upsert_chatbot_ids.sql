-- SQL script to update or add chatbot IDs in the 'chatbots' table.
-- Corrected table structure: chatbots(page VARCHAR, state VARCHAR, flow_id TEXT)
-- Unique constraint assumed on (page, state).

INSERT INTO chatbots (page, state, flow_id)
VALUES ('0877', 'agent', 'D47bae65-3514-4bf6-9447-0ef7724ef8ab')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('0877', 'upsert', '4e6b247f-eff6-49b4-b7dd-9ba38d3a2832')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('0877', 'workspace', 'Ed94ead9-326b-44da-894a-58a0d811db57')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('0895', 'workspace', 'E0fa0c0b-704b-412f-8817-71c81efc25a4')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('0895', 'upsert', '6c125b43-5546-4b5d-9198-87095d5692a9')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('0895', 'agent', '67ea9c7b-27d1-4d1f-9b60-27c2a96a7999')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1300', 'agent', 'A0f13edb-bddf-4bfb-b89d-0ca4f5ad2918')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1300', 'upsert', '345069ae-9e27-4d0c-b4f3-113297b643e8')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1300', 'workspace', '21d89eab-a989-44ca-93d8-44ba2749ae58')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1500', 'agent', 'Ae32a91c-2a76-4a77-ab99-6b508082a6bc')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1500', 'upsert', 'A43f7264-2b90-43c5-91b8-2a151351c30a')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1500', 'workspace', 'A43f7264-2b90-43c5-91b8-2a151351c30a')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1600', 'agent', '8f596e6a-3c25-4d9f-8a7d-7b8f1ff01b58')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1600', 'upsert', '0c13d8ab-ae19-48ed-a787-d1c93ac65cf0')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1600', 'workspace', '6210392a-bbb3-475e-b1e6-9b01985e2081')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1700', 'agent', '1caa30d8-c8af-474b-babb-9c86e676539c')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1700', 'upsert', 'Be2cac43-2b3c-49d3-afa1-1ec464d1ad5d')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1700', 'workspace', '01c9251c-f969-4de9-832b-15c8239eab7a')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1800', 'agent', 'Ae99a8ff-e659-4cff-b370-37aa261b3e06')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1800', 'upsert', 'C488a73e-e2fb-413f-b43b-0765c268c867')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('1800', 'workspace', '9e317670-855c-4ae9-9a6d-58f26ee50edf')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('2025', 'agent', 'A794e2b4-fcf7-41af-a8b0-31ff556e7036')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('2025', 'upsert', '50c2b61a-a4fd-4683-b17e-8f5b54511337')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('2025', 'workspace', '4ace862e-b2b8-4a24-bbba-904fc5653509')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('2400', 'agent', '0fafbdb4-9203-4207-93f0-a043bbc929c6')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('2400', 'upsert', '7c7bc6f7-1f35-4cdf-9d41-d4df7b4093ec')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

INSERT INTO chatbots (page, state, flow_id)
VALUES ('2400', 'workspace', '95df19a4-af68-437b-a153-0e5102a35e6c')
ON CONFLICT (page, state)
DO UPDATE SET flow_id = EXCLUDED.flow_id;

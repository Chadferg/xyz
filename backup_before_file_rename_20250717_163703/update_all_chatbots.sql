-- SQL statements to update/delete chatbot configurations based on document headings
-- Deletes entries with state 'agents' (plural), Upserts entries for 'agent' (singular)

-- Page: 2200-quality-assurance
INSERT INTO chatbots (page, state, flow_id) VALUES ('2200-quality-assurance', 'workspace', '717f9199-03e7-4fb5-983d-3773639017f4') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2200-quality-assurance', 'upsert', '682de134-8cb9-45e2-aa43-b1e1b2b50ce0') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
DELETE FROM chatbots WHERE page = '2200-quality-assurance' AND state = 'agents'; -- Delete based on plural heading

-- Page: 0900-document-control
INSERT INTO chatbots (page, state, flow_id) VALUES ('0900-document-control', 'workspace', '93a8e99e-fab8-4d19-855e-ed754f5709c9') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0900-document-control', 'upsert', '010b931f-deaa-44a5-85dd-88b99c846dfc') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
DELETE FROM chatbots WHERE page = '0900-document-control' AND state = 'agents'; -- Delete based on plural heading

-- Page: 0300-construction
INSERT INTO chatbots (page, state, flow_id) VALUES ('0300-construction', 'workspace', '93998c40-dddb-4130-8981-68399e810e6f') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0300-construction', 'upsert', '53a613b9-17ca-4031-8ef7-8b2967841c6d') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
DELETE FROM chatbots WHERE page = '0300-construction' AND state = 'agents'; -- Delete based on plural heading

-- Page: 1000-environmental
INSERT INTO chatbots (page, state, flow_id) VALUES ('1000-environmental', 'workspace', '5282c84f-bb95-4baf-96df-91cf70325d0f') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1000-environmental', 'upsert', 'aa71d2f5-2666-44aa-afec-d71c9cd06b19') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
DELETE FROM chatbots WHERE page = '1000-environmental' AND state = 'agents'; -- Delete based on plural heading

-- Page: 1800-operations
INSERT INTO chatbots (page, state, flow_id) VALUES ('1800-operations', 'workspace', '9e317670-855c-4ae9-9a6d-58f26ee50edf') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1800-operations', 'upsert', 'c488a73e-e2fb-413f-b43b-0765c268c867') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
DELETE FROM chatbots WHERE page = '1800-operations' AND state = 'agents'; -- Delete based on plural heading

-- Page: 0860-electrical-engineering
INSERT INTO chatbots (page, state, flow_id) VALUES ('0860-electrical-engineering', 'workspace', '1aa93391-e074-47a9-8667-c94dffd60d6a') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0860-electrical-engineering', 'upsert', 'cd255ad0-d3c0-4003-96f0-0b04f7168848') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
DELETE FROM chatbots WHERE page = '0860-electrical-engineering' AND state = 'agents'; -- Delete based on plural heading

-- Page: 2250-quality-control
INSERT INTO chatbots (page, state, flow_id) VALUES ('2250-quality-control', 'workspace', '46716e3d-0ddf-4664-8dd1-283094b824c2') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2250-quality-control', 'upsert', 'b4ff2293-2375-45bb-a9db-2d42f848c4dd') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
DELETE FROM chatbots WHERE page = '2250-quality-control' AND state = 'agents'; -- Delete based on plural heading

-- Page: 0102-administration
INSERT INTO chatbots (page, state, flow_id) VALUES ('0102-administration', 'workspace', '355a12ae-a154-4a80-91aa-05198fa749f7') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0102-administration', 'upsert', '7350a637-d47a-42ae-825c-43dfcf8e702c') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
DELETE FROM chatbots WHERE page = '0102-administration' AND state = 'agents'; -- Delete based on plural heading

-- Page: 2035-scheduling
INSERT INTO chatbots (page, state, flow_id) VALUES ('2035-scheduling', 'workspace', '03e4df73-5681-4e25-a1cb-c45081a8e21b') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2035-scheduling', 'upsert', 'e69cf1d2-96ed-47ae-9982-180cba9207fb') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2035-scheduling', 'agent', '539d4071-2bbc-46c9-94f2-359042ad27ca') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 2075-inspection
INSERT INTO chatbots (page, state, flow_id) VALUES ('2075-inspection', 'workspace', 'b0f235f1-428c-486d-a151-a9c082fc580a') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2075-inspection', 'upsert', 'd1b3e491-7866-4a50-85cc-30a34fa9420c') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2075-inspection', 'agent', '9587f44c-b16a-47e7-b34e-61212fdd67d1') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0425-contracts-pre-award
INSERT INTO chatbots (page, state, flow_id) VALUES ('0425-contracts-pre-award', 'workspace', '4b3d3b53-a8fc-4d89-992d-44e86c3f35b2') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0425-contracts-pre-award', 'upsert', 'c5a2c854-e12e-489c-b0e3-56163a521652') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0425-contracts-pre-award', 'agent', '25420652-6fb8-47e8-b756-7d62c4f7effa') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0200-commercial
INSERT INTO chatbots (page, state, flow_id) VALUES ('0200-commercial', 'workspace', 'd573de9d-1d80-4bc0-bd87-8e334663fa6b') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0200-commercial', 'upsert', '45ac3db2-5be5-4940-b331-204431ff9d81') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0200-commercial', 'agent', 'de88e080-8f7c-45d8-9ecd-dfe5272ec7d7') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0825-architectural
INSERT INTO chatbots (page, state, flow_id) VALUES ('0825-architectural', 'workspace', '70a401ea-736d-4752-9c09-3cecbe7875a7') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0825-architectural', 'upsert', '8c7822bc-93dc-41ba-97ba-31db1741cf48') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0825-architectural', 'agent', '37b25cb3-9efa-47e6-913b-62818d6271f8') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0835-chemical-engineering
INSERT INTO chatbots (page, state, flow_id) VALUES ('0835-chemical-engineering', 'workspace', '6fdc427d-a413-4495-b738-89abbcc33d86') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0835-chemical-engineering', 'upsert', '89822758-2dd2-4bff-8a8d-9620f16e85ac') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0835-chemical-engineering', 'agent', '45c8b143-af8c-43a7-a41d-f6327b1656ef') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0850-civil-engineering
INSERT INTO chatbots (page, state, flow_id) VALUES ('0850-civil-engineering', 'workspace', 'e9872fbe-db71-4cc3-9d21-786a28b43156') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0850-civil-engineering', 'upsert', 'dad5b549-e02b-4409-bd2e-cf3f9177c4c8') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0850-civil-engineering', 'agent', 'dafbb150-b8a7-4dc0-9328-e2dc409e8bee') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0870-mechanical-engineering
INSERT INTO chatbots (page, state, flow_id) VALUES ('0870-mechanical-engineering', 'workspace', '39be7e2e-a4b5-4077-8b62-b70fd1618654') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0870-mechanical-engineering', 'upsert', '3b622a67-eae5-4631-86df-decdf4ef9f7c') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0870-mechanical-engineering', 'agent', 'd4f422f5-7324-495b-bf10-ed1e98e62a4a') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0872-developer
INSERT INTO chatbots (page, state, flow_id) VALUES ('0872-developer', 'workspace', '273b825d-3292-4d69-9289-64a694d380a2') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0872-developer', 'upsert', '3d7fdf97-5434-4758-84ec-b61bdcdab52e') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0872-developer', 'agent', '2a2ee572-fb08-4165-8fe6-9bc46758bf05') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0875-sales
INSERT INTO chatbots (page, state, flow_id) VALUES ('0875-sales', 'workspace', '04c3b90e-8681-4016-a0c2-bd6ead2b50b1') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0875-sales', 'upsert', '3781c139-ddac-4eb2-ac14-f64787b27f4e') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0875-sales', 'agent', 'a107976e-5da1-455d-b054-5119b92ec46f') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0880-board-of-directors
INSERT INTO chatbots (page, state, flow_id) VALUES ('0880-board-of-directors', 'workspace', '92a6c45c-5acf-4d40-807a-69412247cec2') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0880-board-of-directors', 'upsert', '2f82c70e-653b-4cc3-99ea-232be9df3075') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0880-board-of-directors', 'agent', '4c09e5a3-a45e-483d-a119-5907a25b6f75') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0882-director-construction
INSERT INTO chatbots (page, state, flow_id) VALUES ('0882-director-construction', 'workspace', 'fe26551e-38b6-44e7-a92e-597c54dc6ef8') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0882-director-construction', 'upsert', '8c93c568-e8ce-4e9f-ade3-57c811d2907d') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0882-director-construction', 'agent', 'f0be8646-21e6-4a2f-9ea0-9dc662032e18') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0883-director-contracts
INSERT INTO chatbots (page, state, flow_id) VALUES ('0883-director-contracts', 'workspace', '12068322-1dd5-4d97-b295-c555da5d7cb2') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0883-director-contracts', 'upsert', '461782c3-6874-48c3-b465-d0b1614fa6ca') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0883-director-contracts', 'agent', '10e3c2a0-cd22-423f-9bb1-adfe34acff5f') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0884-1-director-finance
INSERT INTO chatbots (page, state, flow_id) VALUES ('0884-1-director-finance', 'workspace', 'fc3d4da2-a3e3-4055-9b69-e6c89d6a80eb') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0884-1-director-finance', 'upsert', '9dda251a-c199-4c0e-9805-03caee4a5e4d') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0884-1-director-finance', 'agent', 'cdefbfb1-9b47-40be-b8f1-fa8291d6abd7') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0884-director-engineering
INSERT INTO chatbots (page, state, flow_id) VALUES ('0884-director-engineering', 'workspace', '5d8667de-1aaf-4f1a-8542-f8fe6a74a09b') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0884-director-engineering', 'upsert', '5f1882c7-cf65-4555-a3e6-43fd55b5d243') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0884-director-engineering', 'agent', '4b6b7adf-919f-4b17-ba34-a7c970e43979') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0885-director-hse
INSERT INTO chatbots (page, state, flow_id) VALUES ('0885-director-hse', 'workspace', '3625794c-1011-4b26-855e-c218c8a2bea5') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0885-director-hse', 'upsert', '5cf94996-57e6-4935-bae3-566d1877a250') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
DELETE FROM chatbots WHERE page = '0885-director-hse' AND state = 'agents'; -- Delete based on plural heading

-- Page: 0886-director-logistics
INSERT INTO chatbots (page, state, flow_id) VALUES ('0886-director-logistics', 'workspace', 'd53cf9ce-21a9-48b4-8364-8208530ac01e') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0886-director-logistics', 'upsert', '2d506da5-6a85-4621-a9c9-58d9075d991f') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0886-director-logistics', 'agent', '142bfa0c-1f41-4c04-9f76-3fe79c7812ed') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0888-director-procurement
INSERT INTO chatbots (page, state, flow_id) VALUES ('0888-director-procurement', 'workspace', '82d1b5dc-8496-46c3-b43c-6a4602c9357f') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0888-director-procurement', 'upsert', '6ff5252b-fbdc-44ca-b007-af6387317165') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0888-director-procurement', 'agent', 'ffdb21d3-a40e-4a6c-8410-fca8b341a1dd') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 0890-director-projects
INSERT INTO chatbots (page, state, flow_id) VALUES ('0890-director-projects', 'workspace', 'efa22e6f-c514-4ba0-8175-d1f0200d8a94') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0890-director-projects', 'upsert', '1d5722c9-4402-4f83-abc6-62530e82d3fc') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('0890-director-projects', 'agent', '5f32aec3-59ce-4e60-983a-5f09faf4e3e9') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 1100-ethics
INSERT INTO chatbots (page, state, flow_id) VALUES ('1100-ethics', 'workspace', 'd702955a-a16e-4f1e-9988-73891397985e') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1100-ethics', 'upsert', 'fbd7d54b-43c5-4d7b-aeb4-1a98f8e73c8e') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1100-ethics', 'agent', 'f261d4c3-f494-4852-8b87-100312d73dbc') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 1200-finance
INSERT INTO chatbots (page, state, flow_id) VALUES ('1200-finance', 'workspace', 'e9360218-100d-4e8f-92ca-2e3a791dd7c7') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1200-finance', 'upsert', 'dfdf8884-3a80-430a-8982-46dbafed2185') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1200-finance', 'agent', '09daeeea-746b-4326-80a2-af16f40110d8') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 1400-health
INSERT INTO chatbots (page, state, flow_id) VALUES ('1400-health', 'workspace', '0318e277-91ac-4e7a-a8bf-c874185a9439') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1400-health', 'upsert', 'fdae1f6a-a579-4cd3-b532-394dbcc9bb29') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1400-health', 'agent', '8578e5ea-034c-40a2-9940-bf8d812d14bb') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 1500-human-resources
INSERT INTO chatbots (page, state, flow_id) VALUES ('1500-human-resources', 'workspace', '731d0ee9-62ee-4766-95f5-886eaec523b0') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1500-human-resources', 'upsert', 'a43f7264-2b90-43c5-91b8-2a151351c30a') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1500-human-resources', 'agent', 'ae32a91c-2a76-4a77-ab99-6b508082a6bc') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 1600-local-content
INSERT INTO chatbots (page, state, flow_id) VALUES ('1600-local-content', 'workspace', '6210392a-bbb3-475e-b1e6-9b01985e2081') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1600-local-content', 'upsert', '0c13d8ab-ae19-48ed-a787-d1c93ac65cf0') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1600-local-content', 'agent', '8f596e6a-3c25-4d9f-8a7d-7b8f1ff01b58') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 1750-legal
INSERT INTO chatbots (page, state, flow_id) VALUES ('1750-legal', 'workspace', 'db49e21a-6867-414d-ad9b-66c96b0c4274') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1750-legal', 'upsert', 'a653646d-edbb-471a-86a5-4fec0e4cd7a8') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1750-legal', 'agent', '514b2e0f-c914-4815-ab3b-6d3102288cf1') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 1700-logistics
INSERT INTO chatbots (page, state, flow_id) VALUES ('1700-logistics', 'workspace', '01c9251c-f969-4de9-832b-15c8239eab7a') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1700-logistics', 'upsert', 'be2cac43-2b3c-49d3-afa1-1ec464d1ad5d') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1700-logistics', 'agent', '1caa30d8-c8af-474b-babb-9c86e676539c') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 1850-other-parties
INSERT INTO chatbots (page, state, flow_id) VALUES ('1850-other-parties', 'workspace', '98cdd3e6-cc01-41aa-930d-c661ec8dc775') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1850-other-parties', 'upsert', 'c996b650-d79e-47c2-a983-a5fc587de35c') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1850-other-parties', 'agent', '8dfcedb3-0ff0-420e-a6ee-182f70219051') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 1900-procurement
INSERT INTO chatbots (page, state, flow_id) VALUES ('1900-procurement', 'workspace', '65e25391-6427-46e3-bfc3-7a5b4b4a87f5') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1900-procurement', 'upsert', '5fd9dd19-36b9-4ed9-ba18-945ddaa35b90') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('1900-procurement', 'agent', '3ee0761c-95ae-4448-8c14-1a921971b60a') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 2050-information-technology
INSERT INTO chatbots (page, state, flow_id) VALUES ('2050-information-technology', 'workspace', 'e9b8aae0-a5d0-48a6-9a74-0ea1614ca6ce') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2050-information-technology', 'upsert', '8c7c6bdc-fb05-41f2-aa25-52143fc19e77') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2050-information-technology', 'agent', '665ffbff-992f-4df2-9470-a61f1f8312c6') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 2100-public-relations
INSERT INTO chatbots (page, state, flow_id) VALUES ('2100-public-relations', 'workspace', '4d437ddb-bd07-4394-b45b-0bbcf7118231') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2100-public-relations', 'upsert', 'b53944e5-b50d-4308-bd52-408c2d4fefe6') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2100-public-relations', 'agent', 'e3620e04-15fb-45dd-a660-c8d9da4af2b6') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 2500-security
INSERT INTO chatbots (page, state, flow_id) VALUES ('2500-security', 'workspace', 'f7e420cc-2111-4a8c-af01-ce308574938e') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2500-security', 'upsert', '7cc7516f-6b89-401b-8dd8-ca6ef8a98b61') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('2500-security', 'agent', '75d532b2-5459-4f90-bda6-8bd0f6cf84d4') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

-- Page: 3000-landscaping
INSERT INTO chatbots (page, state, flow_id) VALUES ('3000-landscaping', 'workspace', '96693dd8-9d97-4c41-97bb-f36a227e881b') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('3000-landscaping', 'upsert', 'dbc240b4-8785-4eb4-8520-edc02ebff51f') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id;
INSERT INTO chatbots (page, state, flow_id) VALUES ('3000-landscaping', 'agent', '73f500e8-8089-4b6d-a623-4741bbb929a8') ON CONFLICT (page, state) DO UPDATE SET flow_id = EXCLUDED.flow_id; -- Keep based on singular heading

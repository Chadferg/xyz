-- Insert configurations for 0900 Document Control Modals

INSERT INTO modal_configurations (modal_key, display_name, component_path, target_page_prefix, target_state, integration_type, interaction_style, chatbot_id)
VALUES
('A-0900-01-01-modal-document-details', 'Document Details', '@pages/0900-document-control/components/modals/0900-DocumentDetailsModal.js', '0900', 'workspace', 'None', 'None', NULL),
('A-0900-01-02-modal-document-upload', 'Upload Document', '@pages/0900-document-control/components/modals/0900-DocumentUploadModal.js', '0900', 'upsert', 'None', 'Input Form', NULL),
('A-0900-03-01-modal-summarize-doc-input', 'Summarize Document Input', '@pages/0900-document-control/components/modals/0900-SummarizeDocInputModal.js', '0900', 'agents', 'Flowise', 'Input Form', '0900-document-control-agent_document_summary'), -- Links to chatbot config
('A-0900-03-02-modal-qa-doc-input', 'Ask Document Question Input', '@pages/0900-document-control/components/modals/0900-QaDocInputModal.js', '0900', 'agents', 'Flowise', 'Input Form', '0900-document-control-agent_document_qa'); -- Links to chatbot config

-- Insert configurations for 0900 Document Control Chatbots

INSERT INTO chatbots (page, state, flow_id, input_placeholder)
VALUES
('0900-document-control', 'agent_document_summary', '00000000-0000-0000-0000-000000000904', 'Provide document details to summarize...'), -- Specific agent for summarization
('0900-document-control', 'agent_document_qa', '00000000-0000-0000-0000-000000000905', 'Ask your question about the document...'); -- Specific agent for Q&A

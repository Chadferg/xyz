ALTER TABLE a_02025_qs_data
ADD COLUMN company_id UUID,
ADD COLUMN project_id UUID,
ADD COLUMN contract_type TEXT,
ADD COLUMN contractor_id UUID,
ADD COLUMN contract_id UUID,
ADD COLUMN identifier TEXT,
ADD COLUMN allocation_values TEXT[],
ADD COLUMN selected_storage_id TEXT,
ADD COLUMN data_storage_update_mode TEXT,
ADD COLUMN doc_type_value TEXT, -- For UpsertDocxModal
ADD COLUMN doc_type_values TEXT[], -- For UpsertPdfImageModal and UpsertPdfModal
ADD COLUMN text_input TEXT,
ADD COLUMN selected_file TEXT,
ADD COLUMN text_class_value TEXT,

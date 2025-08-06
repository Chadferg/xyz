-- SQL script to remove the three deleted modals from the database
-- This removes UpsertDocxModal, UpsertPdfModal, and UpsertTextModal from modal_configurations

DELETE FROM public.modal_configurations 
WHERE modal_key IN ('UpsertDocxModal', 'UpsertPdfModal', 'UpsertTextModal');

-- Verify the deletion
SELECT 'Deleted modals removed from database. Remaining modal count:' as message, COUNT(*) as remaining_count 
FROM public.modal_configurations 
WHERE is_legacy = false;

-- List remaining 00435 modals to confirm
SELECT modal_key, display_name 
FROM public.modal_configurations 
WHERE target_page_prefix = '0435' 
AND is_legacy = false
ORDER BY modal_key;

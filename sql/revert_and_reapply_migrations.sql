-- SQL script to revert previous migrations and reapply them correctly.
-- WARNING: This script will DROP existing tables and functions. Ensure you have a backup.

-- --- Drop existing tables and functions (both 4-digit and 5-digit versions) ---
DROP TABLE IF EXISTS "a_00102_vector";
DROP TABLE IF EXISTS "a_0102_vector";
DROP TABLE IF EXISTS "a_00102_data";
DROP TABLE IF EXISTS "a_0102_data";
DROP TABLE IF EXISTS "a_00102_documents";
DROP TABLE IF EXISTS "a_0102_documents";
DROP TABLE IF EXISTS "a_00102_document_versions";
DROP TABLE IF EXISTS "a_0102_document_versions";
DROP TABLE IF EXISTS "a_00102_knowledge_base";
DROP TABLE IF EXISTS "a_0102_knowledge_base";
DROP TABLE IF EXISTS "a_00102_knowledge_base_data";
DROP TABLE IF EXISTS "a_0102_knowledge_base_data";
DROP TABLE IF EXISTS "a_00102_pr_media";
DROP TABLE IF EXISTS "a_0102_pr_media";
DROP TABLE IF EXISTS "a_00102_invoice_processing";
DROP TABLE IF EXISTS "a_0102_invoice_processing";
DROP TABLE IF EXISTS "a_00102_logistics_data";
DROP TABLE IF EXISTS "a_0102_logistics_data";
DROP TABLE IF EXISTS "a_00200_vector";
DROP TABLE IF EXISTS "a_0200_vector";
DROP TABLE IF EXISTS "a_00200_data";
DROP TABLE IF EXISTS "a_0200_data";
DROP TABLE IF EXISTS "a_00200_documents";
DROP TABLE IF EXISTS "a_0200_documents";
DROP TABLE IF EXISTS "a_00200_document_versions";
DROP TABLE IF EXISTS "a_0200_document_versions";
DROP TABLE IF EXISTS "a_00200_knowledge_base";
DROP TABLE IF EXISTS "a_0200_knowledge_base";
DROP TABLE IF EXISTS "a_00200_knowledge_base_data";
DROP TABLE IF EXISTS "a_0200_knowledge_base_data";
DROP TABLE IF EXISTS "a_00200_pr_media";
DROP TABLE IF EXISTS "a_0200_pr_media";
DROP TABLE IF EXISTS "a_00200_invoice_processing";
DROP TABLE IF EXISTS "a_0200_invoice_processing";
DROP TABLE IF EXISTS "a_00200_logistics_data";
DROP TABLE IF EXISTS "a_0200_logistics_data";
DROP TABLE IF EXISTS "a_00300_vector";
DROP TABLE IF EXISTS "a_0300_vector";
DROP TABLE IF EXISTS "a_00300_data";
DROP TABLE IF EXISTS "a_0300_data";
DROP TABLE IF EXISTS "a_00300_documents";
DROP TABLE IF EXISTS "a_0300_documents";
DROP TABLE IF EXISTS "a_00300_document_versions";
DROP TABLE IF EXISTS "a_0300_document_versions";
DROP TABLE IF EXISTS "a_00300_knowledge_base";
DROP TABLE IF EXISTS "a_0300_knowledge_base";
DROP TABLE IF EXISTS "a_00300_knowledge_base_data";
DROP TABLE IF EXISTS "a_0300_knowledge_base_data";
DROP TABLE IF EXISTS "a_00300_pr_media";
DROP TABLE IF EXISTS "a_0300_pr_media";
DROP TABLE IF EXISTS "a_00300_invoice_processing";
DROP TABLE IF EXISTS "a_0300_invoice_processing";
DROP TABLE IF EXISTS "a_00300_logistics_data";
DROP TABLE IF EXISTS "a_0300_logistics_data";
DROP TABLE IF EXISTS "a_00435_vector";
DROP TABLE IF EXISTS "a_0435_vector";
DROP TABLE IF EXISTS "a_00435_data";
DROP TABLE IF EXISTS "a_0435_data";
DROP TABLE IF EXISTS "a_00435_documents";
DROP TABLE IF EXISTS "a_0435_documents";
DROP TABLE IF EXISTS "a_00435_document_versions";
DROP TABLE IF EXISTS "a_0435_document_versions";
DROP TABLE IF EXISTS "a_00435_knowledge_base";
DROP TABLE IF EXISTS "a_0435_knowledge_base";
DROP TABLE IF EXISTS "a_00435_knowledge_base_data";
DROP TABLE IF EXISTS "a_0435_knowledge_base_data";
DROP TABLE IF EXISTS "a_00435_pr_media";
DROP TABLE IF EXISTS "a_0435_pr_media";
DROP TABLE IF EXISTS "a_00435_invoice_processing";
DROP TABLE IF EXISTS "a_0435_invoice_processing";
DROP TABLE IF EXISTS "a_00435_logistics_data";
DROP TABLE IF EXISTS "a_0435_logistics_data";
DROP TABLE IF EXISTS "a_00825_vector";
DROP TABLE IF EXISTS "a_0825_vector";
DROP TABLE IF EXISTS "a_00825_data";
DROP TABLE IF EXISTS "a_0825_data";
DROP TABLE IF EXISTS "a_00825_documents";
DROP TABLE IF EXISTS "a_0825_documents";
DROP TABLE IF EXISTS "a_00825_document_versions";
DROP TABLE IF EXISTS "a_0825_document_versions";
DROP TABLE IF EXISTS "a_00825_knowledge_base";
DROP TABLE IF EXISTS "a_0825_knowledge_base";
DROP TABLE IF EXISTS "a_00825_knowledge_base_data";
DROP TABLE IF EXISTS "a_0825_knowledge_base_data";
DROP TABLE IF EXISTS "a_00825_pr_media";
DROP TABLE IF EXISTS "a_0825_pr_media";
DROP TABLE IF EXISTS "a_00825_invoice_processing";
DROP TABLE IF EXISTS "a_0825_invoice_processing";
DROP TABLE IF EXISTS "a_00825_logistics_data";
DROP TABLE IF EXISTS "a_0825_logistics_data";
DROP TABLE IF EXISTS "a_00835_vector";
DROP TABLE IF EXISTS "a_0835_vector";
DROP TABLE IF EXISTS "a_00835_data";
DROP TABLE IF EXISTS "a_0835_data";
DROP TABLE IF EXISTS "a_00835_documents";
DROP TABLE IF EXISTS "a_0835_documents";
DROP TABLE IF EXISTS "a_00835_document_versions";
DROP TABLE IF EXISTS "a_0835_document_versions";
DROP TABLE IF EXISTS "a_00835_knowledge_base";
DROP TABLE IF EXISTS "a_0835_knowledge_base";
DROP TABLE IF EXISTS "a_00835_knowledge_base_data";
DROP TABLE IF EXISTS "a_0835_knowledge_base_data";
DROP TABLE IF EXISTS "a_00835_pr_media";
DROP TABLE IF EXISTS "a_0835_pr_media";
DROP TABLE IF EXISTS "a_00835_invoice_processing";
DROP TABLE IF EXISTS "a_0835_invoice_processing";
DROP TABLE IF EXISTS "a_00835_logistics_data";
DROP TABLE IF EXISTS "a_0835_logistics_data";
DROP TABLE IF EXISTS "a_00877_vector";
DROP TABLE IF EXISTS "a_0877_vector";
DROP TABLE IF EXISTS "a_00877_data";
DROP TABLE IF EXISTS "a_0877_data";
DROP TABLE IF EXISTS "a_00877_documents";
DROP TABLE IF EXISTS "a_0877_documents";
DROP TABLE IF EXISTS "a_00877_document_versions";
DROP TABLE IF EXISTS "a_0877_document_versions";
DROP TABLE IF EXISTS "a_00877_knowledge_base";
DROP TABLE IF EXISTS "a_0877_knowledge_base";
DROP TABLE IF EXISTS "a_00877_knowledge_base_data";
DROP TABLE IF EXISTS "a_0877_knowledge_base_data";
DROP TABLE IF EXISTS "a_00877_pr_media";
DROP TABLE IF EXISTS "a_0877_pr_media";
DROP TABLE IF EXISTS "a_00877_invoice_processing";
DROP TABLE IF EXISTS "a_0877_invoice_processing";
DROP TABLE IF EXISTS "a_00877_logistics_data";
DROP TABLE IF EXISTS "a_0877_logistics_data";
DROP TABLE IF EXISTS "a_00880_vector";
DROP TABLE IF EXISTS "a_0880_vector";
DROP TABLE IF EXISTS "a_00880_data";
DROP TABLE IF EXISTS "a_0880_data";
DROP TABLE IF EXISTS "a_00880_documents";
DROP TABLE IF EXISTS "a_0880_documents";
DROP TABLE IF EXISTS "a_00880_document_versions";
DROP TABLE IF EXISTS "a_0880_document_versions";
DROP TABLE IF EXISTS "a_00880_knowledge_base";
DROP TABLE IF EXISTS "a_0880_knowledge_base";
DROP TABLE IF EXISTS "a_00880_knowledge_base_data";
DROP TABLE IF EXISTS "a_0880_knowledge_base_data";
DROP TABLE IF EXISTS "a_00880_pr_media";
DROP TABLE IF EXISTS "a_0880_pr_media";
DROP TABLE IF EXISTS "a_00880_invoice_processing";
DROP TABLE IF EXISTS "a_0880_invoice_processing";
DROP TABLE IF EXISTS "a_00880_logistics_data";
DROP TABLE IF EXISTS "a_0880_logistics_data";
DROP TABLE IF EXISTS "a_00883_vector";
DROP TABLE IF EXISTS "a_0883_vector";
DROP TABLE IF EXISTS "a_00883_data";
DROP TABLE IF EXISTS "a_0883_data";
DROP TABLE IF EXISTS "a_00883_documents";
DROP TABLE IF EXISTS "a_0883_documents";
DROP TABLE IF EXISTS "a_00883_document_versions";
DROP TABLE IF EXISTS "a_0883_document_versions";
DROP TABLE IF EXISTS "a_00883_knowledge_base";
DROP TABLE IF EXISTS "a_0883_knowledge_base";
DROP TABLE IF EXISTS "a_00883_knowledge_base_data";
DROP TABLE IF EXISTS "a_0883_knowledge_base_data";
DROP TABLE IF EXISTS "a_00883_pr_media";
DROP TABLE IF EXISTS "a_0883_pr_media";
DROP TABLE IF EXISTS "a_00883_invoice_processing";
DROP TABLE IF EXISTS "a_0883_invoice_processing";
DROP TABLE IF EXISTS "a_00883_logistics_data";
DROP TABLE IF EXISTS "a_0883_logistics_data";
DROP TABLE IF EXISTS "a_00884_vector";
DROP TABLE IF EXISTS "a_0884_vector";
DROP TABLE IF EXISTS "a_00884_data";
DROP TABLE IF EXISTS "a_0884_data";
DROP TABLE IF EXISTS "a_00884_documents";
DROP TABLE IF EXISTS "a_0884_documents";
DROP TABLE IF EXISTS "a_00884_document_versions";
DROP TABLE IF EXISTS "a_0884_document_versions";
DROP TABLE IF EXISTS "a_00884_knowledge_base";
DROP TABLE IF EXISTS "a_0884_knowledge_base";
DROP TABLE IF EXISTS "a_00884_knowledge_base_data";
DROP TABLE IF EXISTS "a_0884_knowledge_base_data";
DROP TABLE IF EXISTS "a_00884_pr_media";
DROP TABLE IF EXISTS "a_0884_pr_media";
DROP TABLE IF EXISTS "a_00884_invoice_processing";
DROP TABLE IF EXISTS "a_0884_invoice_processing";
DROP TABLE IF EXISTS "a_00884_logistics_data";
DROP TABLE IF EXISTS "a_0884_logistics_data";
DROP TABLE IF EXISTS "a_0884-1_vector";
DROP TABLE IF EXISTS "a_0884_1_vector";
DROP TABLE IF EXISTS "a_0884-1_data";
DROP TABLE IF EXISTS "a_0884_1_data";
DROP TABLE IF EXISTS "a_0884-1_documents";
DROP TABLE IF EXISTS "a_0884_1_documents";
DROP TABLE IF EXISTS "a_0884-1_document_versions";
DROP TABLE IF EXISTS "a_0884_1_document_versions";
DROP TABLE IF EXISTS "a_0884-1_knowledge_base";
DROP TABLE IF EXISTS "a_0884_1_knowledge_base";
DROP TABLE IF EXISTS "a_0884-1_knowledge_base_data";
DROP TABLE IF EXISTS "a_0884_1_knowledge_base_data";
DROP TABLE IF EXISTS "a_0884-1_pr_media";
DROP TABLE IF EXISTS "a_0884_1_pr_media";
DROP TABLE IF EXISTS "a_0884-1_invoice_processing";
DROP TABLE IF EXISTS "a_0884_1_invoice_processing";
DROP TABLE IF EXISTS "a_0884-1_logistics_data";
DROP TABLE IF EXISTS "a_0884_1_logistics_data";
DROP TABLE IF EXISTS "a_00886_vector";
DROP TABLE IF EXISTS "a_0886_vector";
DROP TABLE IF EXISTS "a_00886_data";
DROP TABLE IF EXISTS "a_0886_data";
DROP TABLE IF EXISTS "a_00886_documents";
DROP TABLE IF EXISTS "a_0886_documents";
DROP TABLE IF EXISTS "a_00886_document_versions";
DROP TABLE IF EXISTS "a_0886_document_versions";
DROP TABLE IF EXISTS "a_00886_knowledge_base";
DROP TABLE IF EXISTS "a_0886_knowledge_base";
DROP TABLE IF EXISTS "a_00886_knowledge_base_data";
DROP TABLE IF EXISTS "a_0886_knowledge_base_data";
DROP TABLE IF EXISTS "a_00886_pr_media";
DROP TABLE IF EXISTS "a_0886_pr_media";
DROP TABLE IF EXISTS "a_00886_invoice_processing";
DROP TABLE IF EXISTS "a_0886_invoice_processing";
DROP TABLE IF EXISTS "a_00886_logistics_data";
DROP TABLE IF EXISTS "a_0886_logistics_data";
DROP TABLE IF EXISTS "a_00888_vector";
DROP TABLE IF EXISTS "a_0888_vector";
DROP TABLE IF EXISTS "a_00888_data";
DROP TABLE IF EXISTS "a_0888_data";
DROP TABLE IF EXISTS "a_00888_documents";
DROP TABLE IF EXISTS "a_0888_documents";
DROP TABLE IF EXISTS "a_00888_document_versions";
DROP TABLE IF EXISTS "a_0888_document_versions";
DROP TABLE IF EXISTS "a_00888_knowledge_base";
DROP TABLE IF EXISTS "a_0888_knowledge_base";
DROP TABLE IF EXISTS "a_00888_knowledge_base_data";
DROP TABLE IF EXISTS "a_0888_knowledge_base_data";
DROP TABLE IF EXISTS "a_00888_pr_media";
DROP TABLE IF EXISTS "a_0888_pr_media";
DROP TABLE IF EXISTS "a_00888_invoice_processing";
DROP TABLE IF EXISTS "a_0888_invoice_processing";
DROP TABLE IF EXISTS "a_00888_logistics_data";
DROP TABLE IF EXISTS "a_0888_logistics_data";
DROP TABLE IF EXISTS "a_00872_vector";
DROP TABLE IF EXISTS "a_0872_vector";
DROP TABLE IF EXISTS "a_00872_data";
DROP TABLE IF EXISTS "a_0872_data";
DROP TABLE IF EXISTS "a_00872_documents";
DROP TABLE IF EXISTS "a_0872_documents";
DROP TABLE IF EXISTS "a_00872_document_versions";
DROP TABLE IF EXISTS "a_0872_document_versions";
DROP TABLE IF EXISTS "a_00872_knowledge_base";
DROP TABLE IF EXISTS "a_0872_knowledge_base";
DROP TABLE IF EXISTS "a_00872_knowledge_base_data";
DROP TABLE IF EXISTS "a_0872_knowledge_base_data";
DROP TABLE IF EXISTS "a_00872_pr_media";
DROP TABLE IF EXISTS "a_0872_pr_media";
DROP TABLE IF EXISTS "a_00872_invoice_processing";
DROP TABLE IF EXISTS "a_0872_invoice_processing";
DROP TABLE IF EXISTS "a_00872_logistics_data";
DROP TABLE IF EXISTS "a_0872_logistics_data";
DROP TABLE IF EXISTS "a_00870_vector";
DROP TABLE IF EXISTS "a_0870_vector";
DROP TABLE IF EXISTS "a_00870_data";
DROP TABLE IF EXISTS "a_0870_data";
DROP TABLE IF EXISTS "a_00870_documents";
DROP TABLE IF EXISTS "a_0870_documents";
DROP TABLE IF EXISTS "a_00870_document_versions";
DROP TABLE IF EXISTS "a_0870_document_versions";
DROP TABLE IF EXISTS "a_00870_knowledge_base";
DROP TABLE IF EXISTS "a_0870_knowledge_base";
DROP TABLE IF EXISTS "a_00870_knowledge_base_data";
DROP TABLE IF EXISTS "a_0870_knowledge_base_data";
DROP TABLE IF EXISTS "a_00870_pr_media";
DROP TABLE IF EXISTS "a_0870_pr_media";
DROP TABLE IF EXISTS "a_00870_invoice_processing";
DROP TABLE IF EXISTS "a_0870_invoice_processing";
DROP TABLE IF EXISTS "a_00870_logistics_data";
DROP TABLE IF EXISTS "a_0870_logistics_data";
DROP TABLE IF EXISTS "a_00900_vector";
DROP TABLE IF EXISTS "a_0900_vector";
DROP TABLE IF EXISTS "a_00900_data";
DROP TABLE IF EXISTS "a_0900_data";
DROP TABLE IF EXISTS "a_00900_documents";
DROP TABLE IF EXISTS "a_0900_documents";
DROP TABLE IF EXISTS "a_00900_document_versions";
DROP TABLE IF EXISTS "a_0900_document_versions";
DROP TABLE IF EXISTS "a_00900_knowledge_base";
DROP TABLE IF EXISTS "a_0900_knowledge_base";
DROP TABLE IF EXISTS "a_00900_knowledge_base_data";
DROP TABLE IF EXISTS "a_0900_knowledge_base_data";
DROP TABLE IF EXISTS "a_00900_pr_media";
DROP TABLE IF EXISTS "a_0900_pr_media";
DROP TABLE IF EXISTS "a_00900_invoice_processing";
DROP TABLE IF EXISTS "a_0900_invoice_processing";
DROP TABLE IF EXISTS "a_00900_logistics_data";
DROP TABLE IF EXISTS "a_0900_logistics_data";
DROP TABLE IF EXISTS "a_01000_vector";
DROP TABLE IF EXISTS "a_1000_vector";
DROP TABLE IF EXISTS "a_01000_data";
DROP TABLE IF EXISTS "a_1000_data";
DROP TABLE IF EXISTS "a_01000_documents";
DROP TABLE IF EXISTS "a_1000_documents";
DROP TABLE IF EXISTS "a_01000_document_versions";
DROP TABLE IF EXISTS "a_1000_document_versions";
DROP TABLE IF EXISTS "a_01000_knowledge_base";
DROP TABLE IF EXISTS "a_1000_knowledge_base";
DROP TABLE IF EXISTS "a_01000_knowledge_base_data";
DROP TABLE IF EXISTS "a_1000_knowledge_base_data";
DROP TABLE IF EXISTS "a_01000_pr_media";
DROP TABLE IF EXISTS "a_1000_pr_media";
DROP TABLE IF EXISTS "a_01000_invoice_processing";
DROP TABLE IF EXISTS "a_1000_invoice_processing";
DROP TABLE IF EXISTS "a_01000_logistics_data";
DROP TABLE IF EXISTS "a_1000_logistics_data";
DROP TABLE IF EXISTS "a_01200_vector";
DROP TABLE IF EXISTS "a_1200_vector";
DROP TABLE IF EXISTS "a_01200_data";
DROP TABLE IF EXISTS "a_1200_data";
DROP TABLE IF EXISTS "a_01200_documents";
DROP TABLE IF EXISTS "a_1200_documents";
DROP TABLE IF EXISTS "a_01200_document_versions";
DROP TABLE IF EXISTS "a_1200_document_versions";
DROP TABLE IF EXISTS "a_01200_knowledge_base";
DROP TABLE IF EXISTS "a_1200_knowledge_base";
DROP TABLE IF EXISTS "a_01200_knowledge_base_data";
DROP TABLE IF EXISTS "a_1200_knowledge_base_data";
DROP TABLE IF EXISTS "a_01200_pr_media";
DROP TABLE IF EXISTS "a_1200_pr_media";
DROP TABLE IF EXISTS "a_01200_invoice_processing";
DROP TABLE IF EXISTS "a_1200_invoice_processing";
DROP TABLE IF EXISTS "a_01200_logistics_data";
DROP TABLE IF EXISTS "a_1200_logistics_data";
DROP TABLE IF EXISTS "a_01300_vector";
DROP TABLE IF EXISTS "a_1300_vector";
DROP TABLE IF EXISTS "a_01300_data";
DROP TABLE IF EXISTS "a_1300_data";
DROP TABLE IF EXISTS "a_01300_documents";
DROP TABLE IF EXISTS "a_1300_documents";
DROP TABLE IF EXISTS "a_01300_document_versions";
DROP TABLE IF EXISTS "a_1300_document_versions";
DROP TABLE IF EXISTS "a_01300_knowledge_base";
DROP TABLE IF EXISTS "a_1300_knowledge_base";
DROP TABLE IF EXISTS "a_01300_knowledge_base_data";
DROP TABLE IF EXISTS "a_1300_knowledge_base_data";
DROP TABLE IF EXISTS "a_01300_pr_media";
DROP TABLE IF EXISTS "a_1300_pr_media";
DROP TABLE IF EXISTS "a_01300_invoice_processing";
DROP TABLE IF EXISTS "a_1300_invoice_processing";
DROP TABLE IF EXISTS "a_01300_logistics_data";
DROP TABLE IF EXISTS "a_1300_logistics_data";
DROP TABLE IF EXISTS "a_01400_vector";
DROP TABLE IF EXISTS "a_1400_vector";
DROP TABLE IF EXISTS "a_01400_data";
DROP TABLE IF EXISTS "a_1400_data";
DROP TABLE IF EXISTS "a_01400_documents";
DROP TABLE IF EXISTS "a_1400_documents";
DROP TABLE IF EXISTS "a_01400_document_versions";
DROP TABLE IF EXISTS "a_1400_document_versions";
DROP TABLE IF EXISTS "a_01400_knowledge_base";
DROP TABLE IF EXISTS "a_1400_knowledge_base";
DROP TABLE IF EXISTS "a_01400_knowledge_base_data";
DROP TABLE IF EXISTS "a_1400_knowledge_base_data";
DROP TABLE IF EXISTS "a_01400_pr_media";
DROP TABLE IF EXISTS "a_1400_pr_media";
DROP TABLE IF EXISTS "a_01400_invoice_processing";
DROP TABLE IF EXISTS "a_1400_invoice_processing";
DROP TABLE IF EXISTS "a_01400_logistics_data";
DROP TABLE IF EXISTS "a_1400_logistics_data";
DROP TABLE IF EXISTS "a_01600_vector";
DROP TABLE IF EXISTS "a_1600_vector";
DROP TABLE IF EXISTS "a_01600_data";
DROP TABLE IF EXISTS "a_1600_data";
DROP TABLE IF EXISTS "a_01600_documents";
DROP TABLE IF EXISTS "a_1600_documents";
DROP TABLE IF EXISTS "a_01600_document_versions";
DROP TABLE IF EXISTS "a_1600_document_versions";
DROP TABLE IF EXISTS "a_01600_knowledge_base";
DROP TABLE IF EXISTS "a_1600_knowledge_base";
DROP TABLE IF EXISTS "a_01600_knowledge_base_data";
DROP TABLE IF EXISTS "a_1600_knowledge_base_data";
DROP TABLE IF EXISTS "a_01600_pr_media";
DROP TABLE IF EXISTS "a_1600_pr_media";
DROP TABLE IF EXISTS "a_01600_invoice_processing";
DROP TABLE IF EXISTS "a_1600_invoice_processing";
DROP TABLE IF EXISTS "a_01600_logistics_data";
DROP TABLE IF EXISTS "a_1600_logistics_data";
DROP TABLE IF EXISTS "a_01700_vector";
DROP TABLE IF EXISTS "a_1700_vector";
DROP TABLE IF EXISTS "a_01700_data";
DROP TABLE IF EXISTS "a_1700_data";
DROP TABLE IF EXISTS "a_01700_documents";
DROP TABLE IF EXISTS "a_1700_documents";
DROP TABLE IF EXISTS "a_01700_document_versions";
DROP TABLE IF EXISTS "a_1700_document_versions";
DROP TABLE IF EXISTS "a_01700_knowledge_base";
DROP TABLE IF EXISTS "a_1700_knowledge_base";
DROP TABLE IF EXISTS "a_01700_knowledge_base_data";
DROP TABLE IF EXISTS "a_1700_knowledge_base_data";
DROP TABLE IF EXISTS "a_01700_pr_media";
DROP TABLE IF EXISTS "a_1700_pr_media";
DROP TABLE IF EXISTS "a_01700_invoice_processing";
DROP TABLE IF EXISTS "a_1700_invoice_processing";
DROP TABLE IF EXISTS "a_01700_logistics_data";
DROP TABLE IF EXISTS "a_01700_logistics_data";
DROP TABLE IF EXISTS "a_01750_vector";
DROP TABLE IF EXISTS "a_1750_vector";
DROP TABLE IF EXISTS "a_01750_data";
DROP TABLE IF EXISTS "a_1750_data";
DROP TABLE IF EXISTS "a_01750_documents";
DROP TABLE IF EXISTS "a_1750_documents";
DROP TABLE IF EXISTS "a_01750_document_versions";
DROP TABLE IF EXISTS "a_1750_document_versions";
DROP TABLE IF EXISTS "a_01750_knowledge_base";
DROP TABLE IF EXISTS "a_1750_knowledge_base";
DROP TABLE IF EXISTS "a_01750_knowledge_base_data";
DROP TABLE IF EXISTS "a_1750_knowledge_base_data";
DROP TABLE IF EXISTS "a_01750_pr_media";
DROP TABLE IF EXISTS "a_1750_pr_media";
DROP TABLE IF EXISTS "a_01750_invoice_processing";
DROP TABLE IF EXISTS "a_1750_invoice_processing";
DROP TABLE IF EXISTS "a_01750_logistics_data";
DROP TABLE IF EXISTS "a_1750_logistics_data";
DROP TABLE IF EXISTS "a_01800_vector";
DROP TABLE IF EXISTS "a_1800_vector";
DROP TABLE IF EXISTS "a_01800_data";
DROP TABLE IF EXISTS "a_1800_data";
DROP TABLE IF EXISTS "a_01800_documents";
DROP TABLE IF EXISTS "a_1800_documents";
DROP TABLE IF EXISTS "a_01800_document_versions";
DROP TABLE IF EXISTS "a_1800_document_versions";
DROP TABLE IF EXISTS "a_01800_knowledge_base";
DROP TABLE IF EXISTS "a_1800_knowledge_base";
DROP TABLE IF EXISTS "a_01800_knowledge_base_data";
DROP TABLE IF EXISTS "a_1800_knowledge_base_data";
DROP TABLE IF EXISTS "a_01800_pr_media";
DROP TABLE IF EXISTS "a_1800_pr_media";
DROP TABLE IF EXISTS "a_01800_invoice_processing";
DROP TABLE IF EXISTS "a_1800_invoice_processing";
DROP TABLE IF EXISTS "a_01800_logistics_data";
DROP TABLE IF EXISTS "a_1800_logistics_data";
DROP TABLE IF EXISTS "a_01850_vector";
DROP TABLE IF EXISTS "a_1850_vector";
DROP TABLE IF EXISTS "a_01850_data";
DROP TABLE IF EXISTS "a_1850_data";
DROP TABLE IF EXISTS "a_01850_documents";
DROP TABLE IF EXISTS "a_1850_documents";
DROP TABLE IF EXISTS "a_01850_document_versions";
DROP TABLE IF EXISTS "a_1850_document_versions";
DROP TABLE IF EXISTS "a_01850_knowledge_base";
DROP TABLE IF EXISTS "a_1850_knowledge_base";
DROP TABLE IF EXISTS "a_01850_knowledge_base_data";
DROP TABLE IF EXISTS "a_1850_knowledge_base_data";
DROP TABLE IF EXISTS "a_01850_pr_media";
DROP TABLE IF EXISTS "a_1850_pr_media";
DROP TABLE IF EXISTS "a_01850_invoice_processing";
DROP TABLE IF EXISTS "a_1850_invoice_processing";
DROP TABLE IF EXISTS "a_01850_logistics_data";
DROP TABLE IF EXISTS "a_1850_logistics_data";
DROP TABLE IF EXISTS "a_01900_vector";
DROP TABLE IF EXISTS "a_1900_vector";
DROP TABLE IF EXISTS "a_01900_data";
DROP TABLE IF EXISTS "a_1900_data";
DROP TABLE IF EXISTS "a_01900_documents";
DROP TABLE IF EXISTS "a_1900_documents";
DROP TABLE IF EXISTS "a_01900_document_versions";
DROP TABLE IF EXISTS "a_1900_document_versions";
DROP TABLE IF EXISTS "a_01900_knowledge_base";
DROP TABLE IF EXISTS "a_1900_knowledge_base";
DROP TABLE IF EXISTS "a_01900_knowledge_base_data";
DROP TABLE IF EXISTS "a_1900_knowledge_base_data";
DROP TABLE IF EXISTS "a_01900_pr_media";
DROP TABLE IF EXISTS "a_1900_pr_media";
DROP TABLE IF EXISTS "a_01900_invoice_processing";
DROP TABLE IF EXISTS "a_1900_invoice_processing";
DROP TABLE IF EXISTS "a_01900_logistics_data";
DROP TABLE IF EXISTS "a_1900_logistics_data";
DROP TABLE IF EXISTS "a_02025_vector";
DROP TABLE IF EXISTS "a_2025_vector";
DROP TABLE IF EXISTS "a_02025_data";
DROP TABLE IF EXISTS "a_2025_data";
DROP TABLE IF EXISTS "a_02025_documents";
DROP TABLE IF EXISTS "a_2025_documents";
DROP TABLE IF EXISTS "a_02025_document_versions";
DROP TABLE IF EXISTS "a_2025_document_versions";
DROP TABLE IF EXISTS "a_02025_knowledge_base";
DROP TABLE IF EXISTS "a_2025_knowledge_base";
DROP TABLE IF EXISTS "a_02025_knowledge_base_data";
DROP TABLE IF EXISTS "a_2025_knowledge_base_data";
DROP TABLE IF EXISTS "a_02025_pr_media";
DROP TABLE IF EXISTS "a_2025_pr_media";
DROP TABLE IF EXISTS "a_02025_invoice_processing";
DROP TABLE IF EXISTS "a_02025_invoice_processing";
DROP TABLE IF EXISTS "a_02025_logistics_data";
DROP TABLE IF EXISTS "a_2025_logistics_data";
DROP TABLE IF EXISTS "a_02035_vector";
DROP TABLE IF EXISTS "a_2035_vector";
DROP TABLE IF EXISTS "a_02035_data";
DROP TABLE IF EXISTS "a_2035_data";
DROP TABLE IF EXISTS "a_02035_documents";
DROP TABLE IF EXISTS "a_2035_documents";
DROP TABLE IF EXISTS "a_02035_document_versions";
DROP TABLE IF EXISTS "a_2035_document_versions";
DROP TABLE IF EXISTS "a_02035_knowledge_base";
DROP TABLE IF EXISTS "a_2035_knowledge_base";
DROP TABLE IF EXISTS "a_02035_knowledge_base_data";
DROP TABLE IF EXISTS "a_2035_knowledge_base_data";
DROP TABLE IF EXISTS "a_02035_pr_media";
DROP TABLE IF EXISTS "a_2035_pr_media";
DROP TABLE IF EXISTS "a_02035_invoice_processing";
DROP TABLE IF EXISTS "a_2035_invoice_processing";
DROP TABLE IF EXISTS "a_02035_logistics_data";
DROP TABLE IF EXISTS "a_2035_logistics_data";
DROP TABLE IF EXISTS "a_02050_vector";
DROP TABLE IF EXISTS "a_2050_vector";
DROP TABLE IF EXISTS "a_02050_data";
DROP TABLE IF EXISTS "a_2050_data";
DROP TABLE IF EXISTS "a_02050_documents";
DROP TABLE IF EXISTS "a_2050_documents";
DROP TABLE IF EXISTS "a_02050_document_versions";
DROP TABLE IF EXISTS "a_2050_document_versions";
DROP TABLE IF EXISTS "a_02050_knowledge_base";
DROP TABLE IF EXISTS "a_2050_knowledge_base";
DROP TABLE IF EXISTS "a_02050_knowledge_base_data";
DROP TABLE IF EXISTS "a_2050_knowledge_base_data";
DROP TABLE IF EXISTS "a_02050_pr_media";
DROP TABLE IF EXISTS "a_2050_pr_media";
DROP TABLE IF EXISTS "a_02050_invoice_processing";
DROP TABLE IF EXISTS "a_2050_invoice_processing";
DROP TABLE IF EXISTS "a_02050_logistics_data";
DROP TABLE IF EXISTS "a_2050_logistics_data";
DROP TABLE IF EXISTS "a_02075_vector";
DROP TABLE IF EXISTS "a_2075_vector";
DROP TABLE IF EXISTS "a_02075_data";
DROP TABLE IF EXISTS "a_2075_data";
DROP TABLE IF EXISTS "a_02075_documents";
DROP TABLE IF EXISTS "a_2075_documents";
DROP TABLE IF EXISTS "a_02075_document_versions";
DROP TABLE IF EXISTS "a_2075_document_versions";
DROP TABLE IF EXISTS "a_02075_knowledge_base";
DROP TABLE IF EXISTS "a_2075_knowledge_base";
DROP TABLE IF EXISTS "a_02075_knowledge_base_data";
DROP TABLE IF EXISTS "a_2075_knowledge_base_data";
DROP TABLE IF EXISTS "a_02075_pr_media";
DROP TABLE IF EXISTS "a_2075_pr_media";
DROP TABLE IF EXISTS "a_02075_invoice_processing";
DROP TABLE IF EXISTS "a_2075_invoice_processing";
DROP TABLE IF EXISTS "a_02075_logistics_data";
DROP TABLE IF EXISTS "a_2075_logistics_data";
DROP TABLE IF EXISTS "a_02100_vector";
DROP TABLE IF EXISTS "a_2100_vector";
DROP TABLE IF EXISTS "a_02100_data";
DROP TABLE IF EXISTS "a_2100_data";
DROP TABLE IF EXISTS "a_02100_documents";
DROP TABLE IF EXISTS "a_2100_documents";
DROP TABLE IF EXISTS "a_02100_document_versions";
DROP TABLE IF EXISTS "a_2100_document_versions";
DROP TABLE IF EXISTS "a_02100_knowledge_base";
DROP TABLE IF EXISTS "a_2100_knowledge_base";
DROP TABLE IF EXISTS "a_02100_knowledge_base_data";
DROP TABLE IF EXISTS "a_2100_knowledge_base_data";
DROP TABLE IF EXISTS "a_02100_pr_media";
DROP TABLE IF EXISTS "a_2100_pr_media";
DROP TABLE IF EXISTS "a_02100_invoice_processing";
DROP TABLE IF EXISTS "a_2100_invoice_processing";
DROP TABLE IF EXISTS "a_02100_logistics_data";
DROP TABLE IF EXISTS "a_2100_logistics_data";
DROP TABLE IF EXISTS "a_02200_vector";
DROP TABLE IF EXISTS "a_2200_vector";
DROP TABLE IF EXISTS "a_02200_data";
DROP TABLE IF EXISTS "a_2200_data";
DROP TABLE IF EXISTS "a_02200_documents";
DROP TABLE IF EXISTS "a_2200_documents";
DROP TABLE IF EXISTS "a_02200_document_versions";
DROP TABLE IF EXISTS "a_2200_document_versions";
DROP TABLE IF EXISTS "a_02200_knowledge_base";
DROP TABLE IF EXISTS "a_2200_knowledge_base";
DROP TABLE IF EXISTS "a_02200_knowledge_base_data";
DROP TABLE IF EXISTS "a_2200_knowledge_base_data";
DROP TABLE IF EXISTS "a_02200_pr_media";
DROP TABLE IF EXISTS "a_2200_pr_media";
DROP TABLE IF EXISTS "a_02200_invoice_processing";
DROP TABLE IF EXISTS "a_2200_invoice_processing";
DROP TABLE IF EXISTS "a_02200_logistics_data";
DROP TABLE IF EXISTS "a_2200_logistics_data";
DROP TABLE IF EXISTS "a_02250_vector";
DROP TABLE IF EXISTS "a_2250_vector";
DROP TABLE IF EXISTS "a_02250_data";
DROP TABLE IF EXISTS "a_2250_data";
DROP TABLE IF EXISTS "a_02250_documents";
DROP TABLE IF EXISTS "a_2250_documents";
DROP TABLE IF EXISTS "a_02250_document_versions";
DROP TABLE IF EXISTS "a_2250_document_versions";
DROP TABLE IF EXISTS "a_02250_knowledge_base";
DROP TABLE IF EXISTS "a_2250_knowledge_base";
DROP TABLE IF EXISTS "a_02250_knowledge_base_data";
DROP TABLE IF EXISTS "a_2250_knowledge_base_data";
DROP TABLE IF EXISTS "a_02250_pr_media";
DROP TABLE IF EXISTS "a_2250_pr_media";
DROP TABLE IF EXISTS "a_02250_invoice_processing";
DROP TABLE IF EXISTS "a_2250_invoice_processing";
DROP TABLE IF EXISTS "a_02250_logistics_data";
DROP TABLE IF EXISTS "a_2250_logistics_data";
DROP TABLE IF EXISTS "a_02400_vector";
DROP TABLE IF EXISTS "a_2400_vector";
DROP TABLE IF EXISTS "a_02400_data";
DROP TABLE IF EXISTS "a_2400_data";
DROP TABLE IF EXISTS "a_02400_documents";
DROP TABLE IF EXISTS "a_2400_documents";
DROP TABLE IF EXISTS "a_02400_document_versions";
DROP TABLE IF EXISTS "a_2400_document_versions";
DROP TABLE IF EXISTS "a_02400_knowledge_base";
DROP TABLE IF EXISTS "a_2400_knowledge_base";
DROP TABLE IF EXISTS "a_02400_knowledge_base_data";
DROP TABLE IF EXISTS "a_2400_knowledge_base_data";
DROP TABLE IF EXISTS "a_02400_pr_media";
DROP TABLE IF EXISTS "a_2400_pr_media";
DROP TABLE IF EXISTS "a_02400_invoice_processing";
DROP TABLE IF EXISTS "a_2400_invoice_processing";
DROP TABLE IF EXISTS "a_02400_logistics_data";
DROP TABLE IF EXISTS "a_2400_logistics_data";
DROP TABLE IF EXISTS "a_02500_vector";
DROP TABLE IF EXISTS "a_2500_vector";
DROP TABLE IF EXISTS "a_02500_data";
DROP TABLE IF EXISTS "a_2500_data";
DROP TABLE IF EXISTS "a_02500_documents";
DROP TABLE IF EXISTS "a_2500_documents";
DROP TABLE IF EXISTS "a_02500_document_versions";
DROP TABLE IF EXISTS "a_2500_document_versions";
DROP TABLE IF EXISTS "a_02500_knowledge_base";
DROP TABLE IF EXISTS "a_2500_knowledge_base";
DROP TABLE IF EXISTS "a_02500_knowledge_base_data";
DROP TABLE IF EXISTS "a_2500_knowledge_base_data";
DROP TABLE IF EXISTS "a_02500_pr_media";
DROP TABLE IF EXISTS "a_2500_pr_media";
DROP TABLE IF EXISTS "a_02500_invoice_processing";
DROP TABLE IF EXISTS "a_2500_invoice_processing";
DROP TABLE IF EXISTS "a_02500_logistics_data";
DROP TABLE IF EXISTS "a_2500_logistics_data";
DROP TABLE IF EXISTS "a_03000_vector";
DROP TABLE IF EXISTS "a_3000_vector";
DROP TABLE IF EXISTS "a_03000_data";
DROP TABLE IF EXISTS "a_3000_data";
DROP TABLE IF EXISTS "a_03000_documents";
DROP TABLE IF EXISTS "a_3000_documents";
DROP TABLE IF EXISTS "a_03000_document_versions";
DROP TABLE IF EXISTS "a_3000_document_versions";
DROP TABLE IF EXISTS "a_03000_knowledge_base";
DROP TABLE IF EXISTS "a_3000_knowledge_base";
DROP TABLE IF EXISTS "a_03000_knowledge_base_data";
DROP TABLE IF EXISTS "a_3000_knowledge_base_data";
DROP TABLE IF EXISTS "a_03000_pr_media";
DROP TABLE IF EXISTS "a_3000_pr_media";
DROP TABLE IF EXISTS "a_03000_invoice_processing";
DROP TABLE IF EXISTS "a_3000_invoice_processing";
DROP TABLE IF EXISTS "a_03000_logistics_data";
DROP TABLE IF EXISTS "a_3000_logistics_data";
DROP FUNCTION IF EXISTS "match_a_00102_vector";
DROP FUNCTION IF EXISTS "match_a_0102_vector";
DROP FUNCTION IF EXISTS "search_a_00102_vector";
DROP FUNCTION IF EXISTS "search_a_0102_vector";
DROP FUNCTION IF EXISTS "match_a_00200_vector";
DROP FUNCTION IF EXISTS "match_a_0200_vector";
DROP FUNCTION IF EXISTS "search_a_00200_vector";
DROP FUNCTION IF EXISTS "search_a_0200_vector";
DROP FUNCTION IF EXISTS "match_a_00300_vector";
DROP FUNCTION IF EXISTS "match_a_0300_vector";
DROP FUNCTION IF EXISTS "search_a_00300_vector";
DROP FUNCTION IF EXISTS "search_a_0300_vector";
DROP FUNCTION IF EXISTS "match_a_00435_vector";
DROP FUNCTION IF EXISTS "match_a_0435_vector";
DROP FUNCTION IF EXISTS "search_a_00435_vector";
DROP FUNCTION IF EXISTS "search_a_0435_vector";
DROP FUNCTION IF EXISTS "match_a_00825_vector";
DROP FUNCTION IF EXISTS "match_a_0825_vector";
DROP FUNCTION IF EXISTS "search_a_00825_vector";
DROP FUNCTION IF EXISTS "search_a_0825_vector";
DROP FUNCTION IF EXISTS "match_a_00835_vector";
DROP FUNCTION IF EXISTS "match_a_0835_vector";
DROP FUNCTION IF EXISTS "search_a_00835_vector";
DROP FUNCTION IF EXISTS "search_a_0835_vector";
DROP FUNCTION IF EXISTS "match_a_00877_vector";
DROP FUNCTION IF EXISTS "match_a_0877_vector";
DROP FUNCTION IF EXISTS "search_a_00877_vector";
DROP FUNCTION IF EXISTS "search_a_0877_vector";
DROP FUNCTION IF EXISTS "match_a_00880_vector";
DROP FUNCTION IF EXISTS "match_a_0880_vector";
DROP FUNCTION IF EXISTS "search_a_00880_vector";
DROP FUNCTION IF EXISTS "search_a_0880_vector";
DROP FUNCTION IF EXISTS "match_a_00883_vector";
DROP FUNCTION IF EXISTS "match_a_0883_vector";
DROP FUNCTION IF EXISTS "search_a_00883_vector";
DROP FUNCTION IF EXISTS "search_a_0883_vector";
DROP FUNCTION IF EXISTS "match_a_00884_vector";
DROP FUNCTION IF EXISTS "match_a_0884_vector";
DROP FUNCTION IF EXISTS "search_a_00884_vector";
DROP FUNCTION IF EXISTS "search_a_0884_vector";
DROP FUNCTION IF EXISTS "match_a_0884-1_vector";
DROP FUNCTION IF EXISTS "match_a_0884_1_vector";
DROP FUNCTION IF EXISTS "search_a_0884-1_vector";
DROP FUNCTION IF EXISTS "search_a_0884_1_vector";
DROP FUNCTION IF EXISTS "match_a_00886_vector";
DROP FUNCTION IF EXISTS "match_a_0886_vector";
DROP FUNCTION IF EXISTS "search_a_00886_vector";
DROP FUNCTION IF EXISTS "search_a_0886_vector";
DROP FUNCTION IF EXISTS "match_a_00888_vector";
DROP FUNCTION IF EXISTS "match_a_0888_vector";
DROP FUNCTION IF EXISTS "search_a_00888_vector";
DROP FUNCTION IF EXISTS "search_a_0888_vector";
DROP FUNCTION IF EXISTS "match_a_00872_vector";
DROP FUNCTION IF EXISTS "match_a_0872_vector";
DROP FUNCTION IF EXISTS "search_a_00872_vector";
DROP FUNCTION IF EXISTS "search_a_0872_vector";
DROP FUNCTION IF EXISTS "match_a_00870_vector";
DROP FUNCTION IF EXISTS "match_a_0870_vector";
DROP FUNCTION IF EXISTS "search_a_00870_vector";
DROP FUNCTION IF EXISTS "search_a_0870_vector";
DROP FUNCTION IF EXISTS "match_a_00900_vector";
DROP FUNCTION IF EXISTS "match_a_0900_vector";
DROP FUNCTION IF EXISTS "search_a_00900_vector";
DROP FUNCTION IF EXISTS "search_a_0900_vector";
DROP FUNCTION IF EXISTS "match_a_01000_vector";
DROP FUNCTION IF EXISTS "match_a_1000_vector";
DROP FUNCTION IF EXISTS "search_a_01000_vector";
DROP FUNCTION IF EXISTS "search_a_1000_vector";
DROP FUNCTION IF EXISTS "match_a_01200_vector";
DROP FUNCTION IF EXISTS "match_a_1200_vector";
DROP FUNCTION IF EXISTS "search_a_01200_vector";
DROP FUNCTION IF EXISTS "search_a_1200_vector";
DROP FUNCTION IF EXISTS "match_a_01300_vector";
DROP FUNCTION IF EXISTS "match_a_1300_vector";
DROP FUNCTION IF EXISTS "search_a_01300_vector";
DROP FUNCTION IF EXISTS "search_a_1300_vector";
DROP FUNCTION IF EXISTS "match_a_01400_vector";
DROP FUNCTION IF EXISTS "match_a_1400_vector";
DROP FUNCTION IF EXISTS "search_a_01400_vector";
DROP FUNCTION IF EXISTS "search_a_1400_vector";
DROP FUNCTION IF EXISTS "match_a_01600_vector";
DROP FUNCTION IF EXISTS "match_a_1600_vector";
DROP FUNCTION IF EXISTS "search_a_01600_vector";
DROP FUNCTION IF EXISTS "search_a_1600_vector";
DROP FUNCTION IF EXISTS "match_a_01700_vector";
DROP FUNCTION IF EXISTS "match_a_1700_vector";
DROP FUNCTION IF EXISTS "search_a_01700_vector";
DROP FUNCTION IF EXISTS "search_a_1700_vector";
DROP FUNCTION IF EXISTS "match_a_01750_vector";
DROP FUNCTION IF EXISTS "match_a_1750_vector";
DROP FUNCTION IF EXISTS "search_a_01750_vector";
DROP FUNCTION IF EXISTS "search_a_1750_vector";
DROP FUNCTION IF EXISTS "match_a_01800_vector";
DROP FUNCTION IF EXISTS "match_a_1800_vector";
DROP FUNCTION IF EXISTS "search_a_01800_vector";
DROP FUNCTION IF EXISTS "search_a_1800_vector";
DROP FUNCTION IF EXISTS "match_a_01850_vector";
DROP FUNCTION IF EXISTS "match_a_1850_vector";
DROP FUNCTION IF EXISTS "search_a_01850_vector";
DROP FUNCTION IF EXISTS "search_a_1850_vector";
DROP FUNCTION IF EXISTS "match_a_01900_vector";
DROP FUNCTION IF EXISTS "match_a_1900_vector";
DROP FUNCTION IF EXISTS "search_a_01900_vector";
DROP FUNCTION IF EXISTS "search_a_1900_vector";
DROP FUNCTION IF EXISTS "match_a_02025_quantsurvey_vector";
DROP FUNCTION IF EXISTS "match_a_2025_quantsurvey_vector";
DROP FUNCTION IF EXISTS "search_a_02025_qs_vector";
DROP FUNCTION IF EXISTS "search_a_02025_qs_vector";
DROP FUNCTION IF EXISTS "match_a_02035_vector";
DROP FUNCTION IF EXISTS "match_a_2035_vector";
DROP FUNCTION IF EXISTS "search_a_02035_vector";
DROP FUNCTION IF EXISTS "search_a_2035_vector";
DROP FUNCTION IF EXISTS "match_a_02050_vector";
DROP FUNCTION IF EXISTS "match_a_2050_vector";
DROP FUNCTION IF EXISTS "search_a_02050_vector";
DROP FUNCTION IF EXISTS "search_a_2050_vector";
DROP FUNCTION IF EXISTS "match_a_02075_vector";
DROP FUNCTION IF EXISTS "match_a_2075_vector";
DROP FUNCTION IF EXISTS "search_a_02075_vector";
DROP FUNCTION IF EXISTS "search_a_2075_vector";
DROP FUNCTION IF EXISTS "match_a_02100_vector";
DROP FUNCTION IF EXISTS "match_a_2100_vector";
DROP FUNCTION IF EXISTS "search_a_02100_vector";
DROP FUNCTION IF EXISTS "search_a_2100_vector";
DROP FUNCTION IF EXISTS "match_a_02200_vector";
DROP FUNCTION IF EXISTS "match_a_2200_vector";
DROP FUNCTION IF EXISTS "search_a_02200_vector";
DROP FUNCTION IF EXISTS "search_a_2200_vector";
DROP FUNCTION IF EXISTS "match_a_02250_vector";
DROP FUNCTION IF EXISTS "match_a_2250_vector";
DROP FUNCTION IF EXISTS "search_a_02250_vector";
DROP FUNCTION IF EXISTS "search_a_2250_vector";
DROP FUNCTION IF EXISTS "match_a_02400_vector";
DROP FUNCTION IF EXISTS "match_a_2400_vector";
DROP FUNCTION IF EXISTS "search_a_02400_vector";
DROP FUNCTION IF EXISTS "search_a_2400_vector";
DROP FUNCTION IF EXISTS "match_a_02500_vector";
DROP FUNCTION IF EXISTS "match_a_2500_vector";
DROP FUNCTION IF EXISTS "search_a_02500_vector";
DROP FUNCTION IF EXISTS "search_a_2500_vector";
DROP FUNCTION IF EXISTS "match_a_03000_vector";
DROP FUNCTION IF EXISTS "match_a_3000_vector";
DROP FUNCTION IF EXISTS "search_a_03000_vector";
DROP FUNCTION IF EXISTS "search_a_3000_vector";
DROP TABLE IF EXISTS "chatbots";
DROP TABLE IF EXISTS "modal_configurations";
DROP TABLE IF EXISTS "companies";
DROP TABLE IF EXISTS "contacts";
DROP TABLE IF EXISTS "contractors";
DROP TABLE IF EXISTS "dropdown_options";
DROP TABLE IF EXISTS "dropdown_selections";
DROP TABLE IF EXISTS "emails";
DROP TABLE IF EXISTS "projects";
DROP TABLE IF EXISTS "role_definitions";
DROP TABLE IF EXISTS "test_vector";
DROP TABLE IF EXISTS "ui_button_settings";
DROP TABLE IF EXISTS "ui_display_settings";
DROP TABLE IF EXISTS "user_accordion_settings";
DROP TABLE IF EXISTS "user_companies";
DROP TABLE IF EXISTS "user_management";
DROP TABLE IF EXISTS "disciplines";
DROP TABLE IF EXISTS "Chad-testing";
DROP TABLE IF EXISTS "record _manager";
DROP TABLE IF EXISTS "email_data_chad_ferguson_constructai_biz";
DROP TABLE IF EXISTS "email_vector_chad_ferguson_constructai_biz";
DROP TABLE IF EXISTS "contracts";
DROP FUNCTION IF EXISTS "clear_contract_type";
DROP FUNCTION IF EXISTS "create_roles_table";
DROP FUNCTION IF EXISTS "create_roles_table_with_constraints";
DROP FUNCTION IF EXISTS "filter_vector_qs";
DROP FUNCTION IF EXISTS "get_company_id_by_name";
DROP FUNCTION IF EXISTS "get_company_name";
DROP FUNCTION IF EXISTS "get_company_settings";
DROP FUNCTION IF EXISTS "get_top_level_pages";
DROP FUNCTION IF EXISTS "get_ui_button_settings";
DROP FUNCTION IF EXISTS "get_ui_display_settings";
DROP FUNCTION IF EXISTS "get_user_default_company";
DROP FUNCTION IF EXISTS "handle_deleted_safety_file";
DROP FUNCTION IF EXISTS "handle_updated_at";
DROP FUNCTION IF EXISTS "has_company_access";
DROP FUNCTION IF EXISTS "initialize_company_settings";
DROP FUNCTION IF EXISTS "initialize_user_display_settings";
DROP FUNCTION IF EXISTS "insert_dropdown_with_translations";
DROP FUNCTION IF EXISTS "is_email_domain_allowed";
DROP FUNCTION IF EXISTS "match_documents";
DROP FUNCTION IF EXISTS "match_documents_with_json_filters";
DROP FUNCTION IF EXISTS "match_inspection_documents";
DROP FUNCTION IF EXISTS "match_inspection_documents_flowise";
DROP FUNCTION IF EXISTS "match_inspection_documents_text";
DROP FUNCTION IF EXISTS "match_inspection_documents_text_flowise";
DROP FUNCTION IF EXISTS "match_qs_vectors";
DROP FUNCTION IF EXISTS "match_safety_documents";
DROP FUNCTION IF EXISTS "search_test_vector";
DROP FUNCTION IF EXISTS "sync_modal_settings";
DROP FUNCTION IF EXISTS "trigger_set_timestamp";
DROP FUNCTION IF EXISTS "update_companies_updated_at";
DROP FUNCTION IF EXISTS "update_company_setting";
DROP FUNCTION IF EXISTS "update_customized_updated_at";
DROP FUNCTION IF EXISTS "update_dropdown_options_updated_at";
DROP FUNCTION IF EXISTS "update_global_settings_updated_at";
DROP FUNCTION IF EXISTS "update_inspection_timestamp";
DROP FUNCTION IF EXISTS "update_safety_vector_timestamp";
DROP FUNCTION IF EXISTS "update_timestamp";
DROP FUNCTION IF EXISTS "update_ui_button_setting";
DROP FUNCTION IF EXISTS "update_ui_display_setting";
DROP FUNCTION IF EXISTS "update_updated_at_column";
DROP FUNCTION IF EXISTS "match_email_chad_ferguson_constructai_biz_vector";
DROP FUNCTION IF EXISTS "match_email_chad_furguson_constructai_biz";
DROP FUNCTION IF EXISTS "match_qs_documents";
DROP FUNCTION IF EXISTS "search_a_00435_contracts_post_vector";
DROP FUNCTION IF EXISTS "search_a_01300_governance_vector";
DROP FUNCTION IF EXISTS "search_vector_tables_functions";

-- --- Re-create original 4-digit tables and functions ---
CREATE BUCKET A_2025_QS;



CREATE TABLE "a_00102_admin_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00200_commercial_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00300_construction_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00435_contracts_post_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00825_architectural_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00835_chemeng_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00850_civileng_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00860_eleceng_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00870_mecheng_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00872_developer_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00875_sales_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00877_sundry_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00880_boarddir_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00882_dirconst_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00883_dircontracts_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00884_1_dirfinance_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00884_direng_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00885_dirhse_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00886_dirlogistics_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00888_dirprocurement_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00890_dirprojects_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_00895_dirproject_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



-- Create the core documents table
CREATE TABLE a_00900_doccontrol_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_extension TEXT,
    uploaded_by UUID REFERENCES auth.users (id), -- Assuming auth.users exists
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    -- current_version_id UUID REFERENCES a_00900_doccontrol_document_versions (id), -- Add FK later if needed due to circular dependency
    discipline TEXT NOT NULL, -- Consider FK to disciplines table
    page_number TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'draft', -- e.g., 'draft', 'under review', 'approved', 'archived'
    metadata_table_id UUID -- Links to the specific discipline's data table (FK managed application-side or via trigger)
);

-- Enable Row Level Security for the documents table
ALTER TABLE a_00900_doccontrol_documents ENABLE ROW LEVEL SECURITY;

-- Policy for selecting documents: Users can see documents if they are admin
-- TODO: Implement discipline-based access control using user_role_assignments or other relevant tables
CREATE POLICY select_documents ON a_00900_doccontrol_documents FOR SELECT USING (
    EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
);

-- Policy for inserting documents: Users can insert documents if they are admin
-- TODO: Implement discipline-based access control for inserts
CREATE POLICY insert_documents ON a_00900_doccontrol_documents FOR INSERT WITH CHECK (
    auth.uid() = uploaded_by
    AND EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
);

-- Policy for updating documents: Users can update their own documents or if they are admin
-- TODO: Implement discipline-based access control for updates
CREATE POLICY update_documents ON a_00900_doccontrol_documents FOR UPDATE USING (
    auth.uid() = uploaded_by
    OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
) WITH CHECK (
    auth.uid() = uploaded_by
    OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
);

-- Policy for deleting documents: Users can delete their own documents or if they are admin
-- TODO: Implement discipline-based access control for deletes
CREATE POLICY delete_documents ON a_00900_doccontrol_documents FOR DELETE USING (
    auth.uid() = uploaded_by
    OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
);


-- Create the document versions table
CREATE TABLE a_00900_doccontrol_document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents (id),
    version_number INTEGER NOT NULL,
    file_path TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    uploaded_by UUID REFERENCES auth.users (id), -- Assuming auth.users exists
    changes_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security for the document versions table
ALTER TABLE a_00900_doccontrol_document_versions ENABLE ROW LEVEL SECURITY;

-- Policy for selecting document versions: Users can see versions of documents they can access (if they are admin)
-- TODO: Implement discipline-based access control for selecting versions
CREATE POLICY select_document_versions ON a_00900_doccontrol_document_versions FOR SELECT USING (
    document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for inserting document versions: Users can insert versions for documents they own or if they are admin
-- TODO: Implement discipline-based access control for inserting versions
CREATE POLICY insert_document_versions ON a_00900_doccontrol_document_versions FOR INSERT WITH CHECK (
    document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for updating document versions: Users can update versions of documents they own or if they are admin
-- TODO: Implement discipline-based access control for updating versions
CREATE POLICY update_document_versions ON a_00900_doccontrol_document_versions FOR UPDATE USING (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
) WITH CHECK (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for deleting document versions: Users can delete versions of documents they own or if they are admin
-- TODO: Implement discipline-based access control for deleting versions
CREATE POLICY delete_document_versions ON a_00900_doccontrol_document_versions FOR DELETE USING (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);


-- Create the discipline-specific metadata table for Document Control (0900)
CREATE TABLE a_00900_doccontrol_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents (id),
    -- Add specific fields for 0900 Document Control documents here
    transmittal_number TEXT,
    revision_code TEXT,
    -- Add other relevant fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security for the 0900 doccontrol data table
ALTER TABLE a_00900_doccontrol_data ENABLE ROW LEVEL SECURITY;

-- Policy for selecting 0900 doccontrol data: Users can see data for documents they can access (if they are admin)
-- TODO: Implement discipline-based access control for selecting 0900 data
CREATE POLICY select_0900_data ON a_00900_doccontrol_data FOR SELECT USING (
    document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for inserting 0900 doccontrol data: Users can insert data for documents they own or if they are admin
-- TODO: Implement discipline-based access control for inserting 0900 data
CREATE POLICY insert_0900_data ON a_00900_doccontrol_data FOR INSERT WITH CHECK (
    document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for updating 0900 doccontrol data: Users can update data for documents they own or if they are admin
-- TODO: Implement discipline-based access control for updating 0900 data
CREATE POLICY update_0900_data ON a_00900_doccontrol_data FOR UPDATE USING (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
) WITH CHECK (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);

-- Policy for deleting 0900 doccontrol data: Users can delete data for documents they own or if they are admin
-- TODO: Implement discipline-based access control for deleting 0900 data
CREATE POLICY delete_0900_data ON a_00900_doccontrol_data FOR DELETE USING (
     document_id IN (SELECT id FROM a_00900_doccontrol_documents WHERE
        auth.uid() = uploaded_by
        OR EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin') -- User is admin
    )
);


-- Create a disciplines lookup table (optional but recommended)
CREATE TABLE disciplines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    page_number TEXT UNIQUE NOT NULL -- e.g., '0102', '0900'
);

-- Enable Row Level Security for the disciplines table
ALTER TABLE disciplines ENABLE ROW LEVEL SECURITY;

-- Policy for disciplines: All authenticated users can read the list of disciplines
CREATE POLICY select_disciplines ON disciplines FOR SELECT USING (auth.role() = 'authenticated');

-- Policy for disciplines: Only admins can insert, update, or delete disciplines
CREATE POLICY manage_disciplines ON disciplines USING (EXISTS (SELECT 1 FROM user_management WHERE user_id = auth.uid() AND role = 'admin'));



CREATE TABLE "a_00900_doccontrol_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01000_environmental_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01100_ethics_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01200_finance_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01300_governance_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01400_health_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01500_hr_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01600_localcontent_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01700_logistics_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01750_legal_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01800_operations_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01850_otherparties_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_01900_procurement_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE a_02025_qs_vector (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_02035_scheduling_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_02050_it_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_02100_publicrel_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_02200_qa_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_02250_qc_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_02500_security_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



CREATE TABLE "a_03000_landscaping_vector" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



-- Create the chatbots table if it does not exist
CREATE TABLE public.chatbots (
    page VARCHAR(255) NOT NULL,
    state VARCHAR(255) NOT NULL,
    flow_id VARCHAR(255) NOT NULL,
    PRIMARY KEY (page, state)
);

-- Optional: Add a comment to the table
COMMENT ON TABLE public.chatbots IS 'Stores configurations for chatbots, mapping pages and states to Flowise flow IDs.';



CREATE TABLE "email_chad.furguson@constructai.biz" (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    embedding vector,
    metadata jsonb,
    content text
);



-- Function to fetch relevant pages (top-level and direct sub-pages) for modal targeting dropdown.
-- Excludes generic links like 'All documents' and 'All team chat'.
-- Returns 'id' as section_id (value) and a formatted name indicating hierarchy for section_name (display).
CREATE OR REPLACE FUNCTION get_top_level_pages() -- Keeping name for now, but function scope changed
RETURNS TABLE(section_id TEXT, section_name TEXT) AS $$
BEGIN
  RETURN QUERY
  WITH relevant_pages AS (
    SELECT
      ao.id,
      ao.name,
      ao.parent_id,
      ao.display_order,
      parent.name AS parent_name,
      parent.display_order AS parent_display_order
    FROM
      public.accordion_options ao
    LEFT JOIN
      public.accordion_options parent ON ao.parent_id = parent.id
    WHERE
      -- Include top-level items OR direct children of top-level items
      (ao.parent_id IS NULL OR ao.parent_id IN (SELECT id FROM public.accordion_options WHERE parent_id IS NULL))
      -- Exclude specific generic link names AND specific structural headers like 'Chatbots'
      AND ao.name NOT IN ('All documents', 'All team chat', 'Chatbots')
      -- Add more exclusions if needed, e.g., based on menu_level or specific IDs/names
      -- AND ao.menu_level <= 1 -- Example: Limit to top and first sub-level if needed
  )
  SELECT
    rp.id::TEXT AS section_id, -- Use the raw ID (as text) for the value
    CASE
      WHEN rp.parent_name IS NOT NULL THEN rp.parent_name || ' -> ' || rp.name -- Format for sub-pages
      ELSE rp.name -- Keep original name for top-level pages
    END::TEXT AS section_name
  FROM
    relevant_pages rp
  ORDER BY
    -- Order by parent's display order (if applicable), then own display order
    COALESCE(rp.parent_display_order, rp.display_order),
    rp.display_order;
END;
$$ LANGUAGE plpgsql;

-- Grant execution permission to the authenticated role
GRANT EXECUTE ON FUNCTION get_top_level_pages() TO authenticated;

-- Optional: Grant to anon role if needed for unauthenticated access (unlikely for this use case)
-- GRANT EXECUTE ON FUNCTION get_top_level_pages() TO anon;

COMMENT ON FUNCTION get_top_level_pages() IS 'Fetches id (as section_id) and formatted name (parent -> child, as section_name) for top-level AND direct sub-pages suitable for modal target dropdown, excluding generic links. Ordered by parent display_order then item display_order.';



ALTER TABLE a_02025_invoice_processing
ADD COLUMN description TEXT;



CREATE OR REPLACE FUNCTION public.match_a_00102_admin_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00102_admin_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00200_commercial_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00200_commercial_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00300_construction_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00300_construction_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00825_architectural_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00825_architectural_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00835_chemeng_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00835_chemeng_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00850_civileng_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00850_civileng_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00860_eleceng_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00860_eleceng_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00870_mecheng_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00870_mecheng_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00872_developer_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00872_developer_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00875_sales_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00875_sales_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00877_sundry_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00877_sundry_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00880_boarddir_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00880_boarddir_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00882_dirconst_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00882_dirconst_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00883_dircontracts_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00883_dircontracts_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00884_1_dirfinance_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00884_1_dirfinance_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00884_direng_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00884_direng_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00885_dirhse_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00885_dirhse_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00886_dirlogistics_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00886_dirlogistics_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00888_dirprocurement_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00888_dirprocurement_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00890_dirprojects_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00890_dirprojects_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00895_dirproject_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00895_dirproject_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_00900_doccontrol_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00900_doccontrol_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01000_environmental_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01000_environmental_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01100_ethics_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01100_ethics_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01200_finance_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01200_finance_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01300_governance_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01300_governance_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01400_health_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01400_health_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01500_hr_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01500_hr_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01600_localcontent_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01600_localcontent_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01700_logistics_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01700_logistics_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01750_legal_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01750_legal_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01800_operations_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01800_operations_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01850_otherparties_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01850_otherparties_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_01900_procurement_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_01900_procurement_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_2025_quantsurvey_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_2025_quantsurvey_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_02035_scheduling_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_02035_scheduling_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_02050_it_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_02050_it_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_2075_inspection_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_2075_inspection_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_02100_publicrel_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_02100_publicrel_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_02200_qa_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_02200_qa_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_02250_qc_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_02250_qc_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_2400_safety_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_2400_safety_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_02500_security_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_02500_security_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_a_03000_landscaping_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_03000_landscaping_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_email_chad_ferguson_constructai_biz_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public."email_chad.ferguson@constructai.biz" v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION public.match_email_chad_furguson_constructai_biz(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public."email_chad.furguson@constructai.biz" v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;



-- Function to search for documents matching a query embedding and optional metadata filter
create or replace function match_qs_documents (
  query_embedding vector(1536), -- Assuming OpenAI embedding dimension, adjust if needed
  match_threshold float,
  filter jsonb default '{}'
) returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    a_02025_qs_vector.id,
    a_02025_qs_vector.content,
    a_02025_qs_vector.metadata,
    1 - (a_02025_qs_vector.embedding <=> query_embedding) as similarity
  from a_02025_qs_vector
  where a_02025_qs_vector.metadata @> filter -- Match documents that contain the filter metadata
    and 1 - (a_02025_qs_vector.embedding <=> query_embedding) > match_threshold
  order by similarity desc;
$$;

-- Example Usage:
-- select * from match_qs_documents(
--   '[0.1, 0.2, ...]', -- Replace with your actual query embedding vector
--   0.7,             -- Replace with your desired similarity threshold
--   '{"source": "report_xyz"}' -- Optional: Replace with your metadata filter
-- );



CREATE OR REPLACE FUNCTION search_a_00435_contracts_post_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00435_contracts_post_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION search_a_01300_governance_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01300_governance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;



CREATE OR REPLACE FUNCTION search_a_00102_admin_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00102_admin_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00300_construction_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00300_construction_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00835_chemeng_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00835_chemeng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00860_eleceng_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00860_eleceng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00870_mecheng_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00870_mecheng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2075_inspection_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_2075_inspection_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_test_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM test_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2400_safety_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_2400_safety_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02025_qs_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_02025_qs_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00200_commercial_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00200_commercial_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00435_contracts_post_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00435_contracts_post_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00825_architectural_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00825_architectural_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00850_civileng_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00850_civileng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00872_developer_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00872_developer_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00875_sales_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00875_sales_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00877_sundry_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00877_sundry_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00880_boarddir_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00880_boarddir_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00882_dirconst_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00882_dirconst_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00883_dircontracts_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00883_dircontracts_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00884_1_dirfinance_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00884_1_dirfinance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00884_direng_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00884_direng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00885_dirhse_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00885_dirhse_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00886_dirlogistics_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00886_dirlogistics_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00888_dirprocurement_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00888_dirprocurement_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00890_dirprojects_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00890_dirprojects_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00900_doccontrol_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00900_doccontrol_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01000_environmental_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01000_environmental_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01100_ethics_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01100_ethics_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01200_finance_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01200_finance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01300_governance_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01300_governance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01400_health_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01400_health_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01500_hr_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01500_hr_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01600_localcontent_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01600_localcontent_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01750_legal_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01750_legal_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01700_logistics_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01700_logistics_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01800_operations_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01800_operations_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01850_otherparties_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01850_otherparties_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01900_procurement_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01900_procurement_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02035_scheduling_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_02035_scheduling_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02050_it_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_02050_it_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02100_publicrel_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_02100_publicrel_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02200_qa_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_02200_qa_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02250_qc_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_02250_qc_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02500_security_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_02500_security_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_03000_landscaping_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_03000_landscaping_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00895_dirproject_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_00895_dirproject_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;



-- Clear existing data
TRUNCATE accordion_options CASCADE;

-- Reset sequence
ALTER SEQUENCE accordion_options_id_seq RESTART WITH 1;

-- Insert top-level items
INSERT INTO accordion_options (name, parent_id, menu_level, display_order) VALUES
('Home', NULL, 0, 100),
('Administration', NULL, 0, 200),
('Commercial', NULL, 0, 300),
('Construction management', NULL, 0, 400),
('Contracts', NULL, 0, 500),
('Design', NULL, 0, 600),
('Directors', NULL, 0, 700),
('Document control', NULL, 0, 800),
('Environmental', NULL, 0, 900),
('Ethics', NULL, 0, 1000),
('Finance', NULL, 0, 1100),
('Governance', NULL, 0, 1200),
('Health', NULL, 0, 1300),
('Human Resources', NULL, 0, 1400),
('Information Technology', NULL, 0, 1500),
('Landscaping', NULL, 0, 1600),
('Local content', NULL, 0, 1700),
('Logistics', NULL, 0, 1800),
('Operations', NULL, 0, 1900),
('Other parties', NULL, 0, 2000),
('Procurement', NULL, 0, 2100),
('Project controls', NULL, 0, 2200),
('Public relations', NULL, 0, 2300),
('Quality Assurance', NULL, 0, 2400),
('Quality Control', NULL, 0, 2500),
('Safety', NULL, 0, 2600),
('Security', NULL, 0, 2700);

-- Insert Contracts sub-items
WITH contracts_id AS (SELECT id FROM accordion_options WHERE name = 'Contracts')
INSERT INTO accordion_options (name, parent_id, menu_level, display_order)
SELECT 'Pre-award', id, 1, 510 FROM contracts_id
UNION ALL
SELECT 'Post-award', id, 1, 520 FROM contracts_id;

-- Insert Design sub-items
WITH design_id AS (SELECT id FROM accordion_options WHERE name = 'Design')
INSERT INTO accordion_options (name, parent_id, menu_level, display_order)
SELECT 'Architectural', id, 1, 610 FROM design_id
UNION ALL
SELECT 'Chemical engineering', id, 1, 620 FROM design_id
UNION ALL
SELECT 'Civil engineering', id, 1, 630 FROM design_id
UNION ALL
SELECT 'Electrical engineering', id, 1, 640 FROM design_id
UNION ALL
SELECT 'Mechanical engineering', id, 1, 650 FROM design_id;

-- Insert Directors sub-items
WITH directors_id AS (SELECT id FROM accordion_options WHERE name = 'Directors')
INSERT INTO accordion_options (name, parent_id, menu_level, display_order)
SELECT 'Board of Directors', id, 1, 710 FROM directors_id
UNION ALL
SELECT 'Director: Construction', id, 1, 720 FROM directors_id
UNION ALL
SELECT 'Director: Contracts', id, 1, 730 FROM directors_id
UNION ALL
SELECT 'Director: Engineering', id, 1, 740 FROM directors_id
UNION ALL
SELECT 'Director: Finance', id, 1, 750 FROM directors_id
UNION ALL
SELECT 'Director: HSE (Health, Safety, and Environment)', id, 1, 760 FROM directors_id
UNION ALL
SELECT 'Director: Logistics', id, 1, 770 FROM directors_id
UNION ALL
SELECT 'Director: Procurement', id, 1, 780 FROM directors_id
UNION ALL
SELECT 'Director: Project', id, 1, 790 FROM directors_id;



-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL UNIQUE,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT company_name_not_empty CHECK (length(trim(name)) > 0)
);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_companies_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS update_companies_timestamp ON companies;

-- Create trigger
CREATE TRIGGER update_companies_timestamp
    BEFORE UPDATE ON companies
    FOR EACH ROW
    EXECUTE FUNCTION update_companies_updated_at();

-- Insert default companies
INSERT INTO companies (name) VALUES
('Company One'),
('Company Two'),
('Company Three')
ON CONFLICT (name) DO NOTHING;

-- Update accordion_options to reference companies
ALTER TABLE accordion_options
DROP CONSTRAINT IF EXISTS fk_accordion_company;

ALTER TABLE accordion_options
DROP COLUMN IF EXISTS company_id;

ALTER TABLE accordion_options
ADD COLUMN company_id INTEGER REFERENCES companies(id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_accordion_company 
ON accordion_options(company_id);

-- Add function to get company name
CREATE OR REPLACE FUNCTION get_company_name(p_company_id INTEGER)
RETURNS VARCHAR LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_company_name VARCHAR;
BEGIN
    IF p_company_id IS NULL THEN
        RAISE EXCEPTION 'Company ID cannot be null';
    END IF;

    SELECT name INTO v_company_name
    FROM companies
    WHERE id = p_company_id;

    IF v_company_name IS NULL THEN
        RAISE EXCEPTION 'Company not found with ID: %', p_company_id;
    END IF;

    RETURN v_company_name;
END;
$$;

-- Update get_ui_display_settings function
CREATE OR REPLACE FUNCTION get_ui_display_settings(
    p_user_id UUID, 
    p_user_type VARCHAR,
    p_company_id INTEGER
)
RETURNS TABLE (
    setting_type setting_type,
    section_id VARCHAR,
    parent_section_id VARCHAR,
    section_name VARCHAR,
    description TEXT,
    visible BOOLEAN,
    button_group VARCHAR,
    company_id INTEGER
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    -- Validate input
    IF p_user_id IS NULL THEN
        RAISE EXCEPTION 'User ID is required';
    END IF;

    IF p_user_type IS NULL OR length(trim(p_user_type)) = 0 THEN
        RAISE EXCEPTION 'User type is required';
    END IF;

    IF p_company_id IS NULL THEN
        RAISE EXCEPTION 'Company ID is required';
    END IF;

    -- Verify company exists and is active
    IF NOT EXISTS (SELECT 1 FROM companies WHERE id = p_company_id AND active = true) THEN
        RAISE EXCEPTION 'Invalid or inactive company ID: %', p_company_id;
    END IF;

    RETURN QUERY
    SELECT 
        ao.setting_type,
        ao.section_id,
        ao.parent_section_id,
        ao.section_name,
        ao.description,
        ao.visible,
        ao.button_group,
        ao.company_id
    FROM accordion_options ao
    WHERE ao.user_id = p_user_id
    AND ao.user_type = p_user_type
    AND ao.company_id = p_company_id
    ORDER BY ao.section_id;
END;
$$;

-- Update update_ui_display_setting function
CREATE OR REPLACE FUNCTION update_ui_display_setting(
    p_user_id UUID,
    p_user_type VARCHAR,
    p_section_id VARCHAR,
    p_visible BOOLEAN,
    p_company_id INTEGER
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    -- Validate input
    IF p_user_id IS NULL THEN
        RAISE EXCEPTION 'User ID is required';
    END IF;

    IF p_user_type IS NULL OR length(trim(p_user_type)) = 0 THEN
        RAISE EXCEPTION 'User type is required';
    END IF;

    IF p_section_id IS NULL OR length(trim(p_section_id)) = 0 THEN
        RAISE EXCEPTION 'Section ID is required';
    END IF;

    IF p_company_id IS NULL THEN
        RAISE EXCEPTION 'Company ID is required';
    END IF;

    -- Verify company exists and is active
    IF NOT EXISTS (SELECT 1 FROM companies WHERE id = p_company_id AND active = true) THEN
        RAISE EXCEPTION 'Invalid or inactive company ID: %', p_company_id;
    END IF;

    UPDATE accordion_options
    SET visible = p_visible
    WHERE user_id = p_user_id
    AND user_type = p_user_type
    AND section_id = p_section_id
    AND company_id = p_company_id;
    
    -- If no row was updated, insert a new one
    IF NOT FOUND THEN
        INSERT INTO accordion_options (
            user_id,
            user_type,
            company_id,
            setting_type,
            section_id,
            section_name,
            visible
        )
        VALUES (
            p_user_id,
            p_user_type,
            p_company_id,
            CASE 
                WHEN p_section_id LIKE '%modal%' THEN 'modal'::setting_type 
                ELSE 'accordion'::setting_type 
            END,
            p_section_id,
            p_section_id, -- Default to section_id as name, can be updated later
            p_visible
        );
    END IF;
END;
$$;

-- Update initialize_user_display_settings function
CREATE OR REPLACE FUNCTION initialize_user_display_settings(
    p_user_id UUID,
    p_user_type VARCHAR,
    p_company_id INTEGER
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_sections JSON[];
    v_section JSON;
BEGIN
    -- Validate input
    IF p_user_id IS NULL THEN
        RAISE EXCEPTION 'User ID is required';
    END IF;

    IF p_user_type IS NULL OR length(trim(p_user_type)) = 0 THEN
        RAISE EXCEPTION 'User type is required';
    END IF;

    IF p_company_id IS NULL THEN
        RAISE EXCEPTION 'Company ID is required';
    END IF;

    -- Verify company exists and is active
    IF NOT EXISTS (SELECT 1 FROM companies WHERE id = p_company_id AND active = true) THEN
        RAISE EXCEPTION 'Invalid or inactive company ID: %', p_company_id;
    END IF;

    -- Define default sections
    v_sections := ARRAY[
        '{"type": "accordion", "id": "accordion-button-0100", "name": "Home", "description": "Home section"}',
        '{"type": "accordion", "id": "accordion-button-0102", "name": "Administration", "description": "Administration section"}',
        '{"type": "accordion", "id": "accordion-button-0200", "name": "Commercial", "description": "Commercial section"}',
        '{"type": "modal", "id": "0200-all-documents", "name": "Documents Modal", "description": "Document management modal", "button_group": "document-buttons"}',
        '{"type": "modal", "id": "0200-all-team-chat", "name": "Team Chat Modal", "description": "Team chat modal", "button_group": "chat-buttons"}'
    ]::JSON[];

    -- Insert default settings
    FOREACH v_section IN ARRAY v_sections
    LOOP
        INSERT INTO accordion_options (
            user_id,
            user_type,
            company_id,
            setting_type,
            section_id,
            section_name,
            description,
            button_group,
            visible
        )
        VALUES (
            p_user_id,
            p_user_type,
            p_company_id,
            (v_section->>'type')::setting_type,
            v_section->>'id',
            v_section->>'name',
            v_section->>'description',
            v_section->>'button_group',
            true
        )
        ON CONFLICT (user_id, user_type, company_id, section_id) DO NOTHING;
    END LOOP;
END;
$$;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view companies" ON companies;
DROP POLICY IF EXISTS "Only admins can insert companies" ON companies;
DROP POLICY IF EXISTS "Only admins can update companies" ON companies;
DROP POLICY IF EXISTS "Only admins can delete companies" ON companies;

-- Add RLS policies for companies table
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view companies"
    ON companies FOR SELECT
    USING (true);

CREATE POLICY "Only admins can insert companies"
    ON companies FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM user_management
        WHERE user_id = auth.uid()
        AND role = 'admin'
    ));

CREATE POLICY "Only admins can update companies"
    ON companies FOR UPDATE
    USING (EXISTS (
        SELECT 1 FROM user_management
        WHERE user_id = auth.uid()
        AND role = 'admin'
    ))
    WITH CHECK (EXISTS (
        SELECT 1 FROM user_management
        WHERE user_id = auth.uid()
        AND role = 'admin'
    ));

CREATE POLICY "Only admins can delete companies"
    ON companies FOR DELETE
    USING (EXISTS (
        SELECT 1 FROM user_management
        WHERE user_id = auth.uid()
        AND role = 'admin'
    ));



-- Keep existing rows for A-2700-02-01-modal-upsert-files
-- Only delete rows for other modals
DELETE FROM dropdown_options 
WHERE modal_id != 'A-2700-02-01-modal-upsert-files';

-- Insert defaults for Upsert Text Modal (A-2700-02-02)
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Text Types
('textType', 'Document', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
('textType', 'Note', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
('textType', 'Report', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
('textType', 'Memo', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
-- Text Identifiers
('textIdentifier', 'Doc - #DOC001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou'),
('textIdentifier', 'Note - #NT001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou'),
('textIdentifier', 'Report - #RPT001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou'),
('textIdentifier', 'Memo - #MEM001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou');

-- Insert defaults for Method Statements Modal (A-2700-03-02)
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Method Statement Types
('methodStatement', 'Demolitions', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Earthworks', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Excavations', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Concrete', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Formwork', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Roadworks', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Steelwork', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Structures', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
-- Method Statement Identifiers
('methodIdentifier', 'Conc - #C001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Demo - #D001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Ewks - #E001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Excav - #X001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Fwrk - #F001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Rdwks - #R001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Steel - #S001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Struct - #ST001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Working', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou');

-- Insert defaults for Risk Assessment Modal (A-2700-03-03)
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Risk Assessment Types
('riskAssessment', 'Construction Site', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
('riskAssessment', 'Equipment', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
('riskAssessment', 'Plant', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
('riskAssessment', 'Tasks', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
-- Risk Assessment Identifiers
('riskIdentifier', 'Site - #ST001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Equip - #EQ001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Plant - #PT001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Tasks - #TSK001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Working', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou');



-- SQL script to create the modal_configurations table

-- Drop table if it exists (optional, for development/resetting)
-- DROP TABLE IF EXISTS public.modal_configurations;

-- Create the modal_configurations table
CREATE TABLE IF NOT EXISTS public.modal_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    modal_key text NOT NULL UNIQUE,
    display_name text NOT NULL,
    component_path text NOT NULL,
    description text,
    target_page_prefix text,
    target_state text, -- Added column for state group (Workspace, Upsert, Agent)
    chatbot_id text,
    integration_type text DEFAULT 'None'::text NOT NULL,
    interaction_style text DEFAULT 'None'::text NOT NULL,
    is_legacy boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Add comments to columns for clarity
COMMENT ON COLUMN public.modal_configurations.id IS 'Unique identifier for the modal configuration';
COMMENT ON COLUMN public.modal_configurations.modal_key IS 'Unique, human-readable key used for registration and triggering (e.g., "RiskAssessmentModal")';
COMMENT ON COLUMN public.modal_configurations.display_name IS 'User-friendly name shown in the UI (e.g., "Risk Assessment")';
COMMENT ON COLUMN public.modal_configurations.component_path IS 'The dynamic import path for the React component file (e.g., "@pages/2400-safety/components/modals/2400-RiskAssessmentModal.js")';
COMMENT ON COLUMN public.modal_configurations.description IS 'Optional text describing the modal''s purpose';
COMMENT ON COLUMN public.modal_configurations.target_page_prefix IS 'The 4-digit page prefix the modal is primarily associated with (e.g., "2400")';
COMMENT ON COLUMN public.modal_configurations.target_state IS 'The state group the modal button belongs to (e.g., "Workspace", "Upsert", "Agent", nullable)';
COMMENT ON COLUMN public.modal_configurations.chatbot_id IS 'The Flowise/Agent ID associated with this modal (nullable)';
COMMENT ON COLUMN public.modal_configurations.integration_type IS 'Type of integration, if any (e.g., "Flowise", "n8n", "None")';
COMMENT ON COLUMN public.modal_configurations.interaction_style IS 'Interaction style for integration modals (e.g., "Input Form", "No Input Form", "None")';
COMMENT ON COLUMN public.modal_configurations.is_legacy IS 'Flag to indicate if this configuration represents a legacy (non-React) modal';
COMMENT ON COLUMN public.modal_configurations.created_at IS 'Timestamp of when the record was created';
COMMENT ON COLUMN public.modal_configurations.updated_at IS 'Timestamp of when the record was last updated';

-- Enable Row Level Security (RLS)
-- Important: Define policies below to grant access
ALTER TABLE public.modal_configurations ENABLE ROW LEVEL SECURITY;

-- Example Basic Policies (ADJUST AS NEEDED based on your auth roles)
-- Allow authenticated users to read all modal configurations
DROP POLICY IF EXISTS "Allow authenticated read access" ON public.modal_configurations; -- Drop if exists
CREATE POLICY "Allow authenticated read access" ON public.modal_configurations
    FOR SELECT USING (auth.role() = 'authenticated');

-- Production Admin Policy (Commented out for Development)
/*
-- Allow specific admin role (e.g., 'admin' or a custom role) to manage configurations
-- Replace 'admin_role_name' with the actual role name you use
-- DROP POLICY IF EXISTS "Allow admin full access" ON public.modal_configurations;
-- CREATE POLICY "Allow admin full access" ON public.modal_configurations
--    FOR ALL USING (public.check_user_role(auth.uid(), 'admin_role_name')) -- Assuming check_user_role function exists
--    WITH CHECK (public.check_user_role(auth.uid(), 'admin_role_name'));
-- OR using simpler role check:
-- DROP POLICY IF EXISTS "Allow admin full access" ON public.modal_configurations;
-- CREATE POLICY "Allow admin full access" ON public.modal_configurations
--     FOR ALL USING (auth.role() = 'admin') -- Use actual admin role name
--     WITH CHECK (auth.role() = 'admin');
*/

-- Development Policy: Allow any authenticated user full access (Active)
DROP POLICY IF EXISTS "Allow admin full access" ON public.modal_configurations; -- Remove old admin policy if exists
DROP POLICY IF EXISTS "Allow authenticated users full access (DEV)" ON public.modal_configurations; -- Drop dev policy if exists
CREATE POLICY "Allow authenticated users full access (DEV)" ON public.modal_configurations
    FOR ALL USING (auth.role() = 'authenticated') -- Grant ALL permissions if user is authenticated
    WITH CHECK (auth.role() = 'authenticated');

-- Grant usage on the schema to anon and authenticated roles (if not already done)
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;

-- Grant select permission for anon and authenticated roles
GRANT SELECT ON TABLE public.modal_configurations TO anon;
GRANT SELECT ON TABLE public.modal_configurations TO authenticated;

-- Grant insert, update, delete permissions for the authenticated role (for development)
GRANT INSERT, UPDATE, DELETE ON TABLE public.modal_configurations TO authenticated;

-- Production Grants (Commented out for Development)
/*
-- Grant insert, update, delete permissions for the admin role
-- GRANT INSERT, UPDATE, DELETE ON TABLE public.modal_configurations TO admin; -- Use actual admin role name
*/


-- Function to automatically update updated_at timestamp (if not using Supabase's built-in functionality)
/*
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_modal_config_updated
  BEFORE UPDATE ON public.modal_configurations
  FOR EACH ROW
  EXECUTE PROCEDURE public.handle_updated_at();
*/

-- Add initial data if needed (Example)
/*
INSERT INTO public.modal_configurations (modal_key, display_name, component_path, target_page_prefix, chatbot_id, integration_type, interaction_style) VALUES
('RiskAssessmentModal', 'Risk Assessment', '@pages/2400-safety/components/modals/2400-RiskAssessmentModal.js', '2400', NULL, 'None', 'None'),
('ContractSetupModal', 'Contract Setup', '@pages/0435-contracts-post-award/components/modals/0435-ContractSetupModal.js', '0435', 'some-chatbot-id', 'Flowise', 'Input Form')
ON CONFLICT (modal_key) DO NOTHING;
*/

-- Add configuration for DrawingComparisonModal
INSERT INTO public.modal_configurations (modal_key, display_name, component_path, target_page_prefix, target_state, integration_type, interaction_style) VALUES
('drawingComparisonModal', 'Drawing Comparison', '@pages/2025-quantity-surveying/components/modals/2025-DrawingComparisonModal.js', '2025', 'Workspace', 'None', 'None')
ON CONFLICT (modal_key) DO NOTHING;

-- Add configuration for InvoiceHandlingModal
INSERT INTO public.modal_configurations (modal_key, display_name, component_path, target_page_prefix, target_state, integration_type, interaction_style) VALUES
('invoiceHandlingModal', 'Invoice Handling', '@pages/2025-quantity-surveying/components/modals/2025-InvoiceHandlingModal.js', '2025', 'Workspace', 'None', 'None')
ON CONFLICT (modal_key) DO NOTHING;

-- Add configurations for Quantity Surveying Upsert Modals
INSERT INTO public.modal_configurations (modal_key, display_name, component_path, target_page_prefix, target_state, integration_type, interaction_style) VALUES
('qsUpsertDocxModal', 'Upsert DOCX (QS)', '@pages/2025-quantity-surveying/components/modals/2025-UpsertDocxModal.js', '2025', 'Upsert', 'None', 'None'),
('qsUpsertPdfImageModal', 'Upsert PDF/Image (QS)', '@pages/2025-quantity-surveying/components/modals/2025-UpsertPdfImageModal.js', '2025', 'Upsert', 'None', 'None'),
('qsUpsertPdfModal', 'Upsert PDF (QS)', '@pages/2025-quantity-surveying/components/modals/2025-UpsertPdfModal.js', '2025', 'Upsert', 'None', 'None'),
('qsUpsertTextModal', 'Upsert Text (QS)', '@pages/2025-quantity-surveying/components/modals/2025-UpsertTextModal.js', '2025', 'Upsert', 'None', 'None')
ON CONFLICT (modal_key) DO NOTHING;


SELECT 'Modal Configurations table created and basic RLS enabled.';



-- Add new columns to dropdown_options table if they don't exist
ALTER TABLE dropdown_options 
ADD COLUMN IF NOT EXISTS company_id INTEGER,
ADD COLUMN IF NOT EXISTS project_id INTEGER,
ADD COLUMN IF NOT EXISTS type_contract VARCHAR(255),
ADD COLUMN IF NOT EXISTS contractor_id INTEGER;

-- Keep existing rows for A-2700-02-01-modal-upsert-files
-- Only delete rows for other modals
DELETE FROM dropdown_options 
WHERE modal_id IN (
    'A-2700-02-02-modal-upsert-text',
    'A-2700-03-01-modal-minutes-compile',
    'A-2700-03-02-modal-method-statements',
    'A-2700-03-03-modal-risk-assess'
);

-- Insert Company name dropdown options for other modals
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Text Upload modal
('company', 'Company One', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Company name', 'Simandou'),
('company', 'Company Two', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Company name', 'Simandou'),
('company', 'Company Three', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Company name', 'Simandou'),

-- Minutes Compile modal
('company', 'Company One', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Company name', 'Simandou'),
('company', 'Company Two', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Company name', 'Simandou'),
('company', 'Company Three', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Company name', 'Simandou'),

-- Method Statements modal
('company', 'Company One', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Company name', 'Simandou'),
('company', 'Company Two', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Company name', 'Simandou'),
('company', 'Company Three', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Company name', 'Simandou'),

-- Risk Assessment modal
('company', 'Company One', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Company name', 'Simandou'),
('company', 'Company Two', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Company name', 'Simandou'),
('company', 'Company Three', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Company name', 'Simandou');

-- Insert Projects dropdown options for other modals
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project, company_id) VALUES
-- Text Upload modal
('projects', 'Project A', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Projects', 'Simandou', 1),
('projects', 'Project B', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Projects', 'Simandou', 2),
('projects', 'Project C', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Projects', 'Simandou', 3),

-- Minutes Compile modal
('projects', 'Project A', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Projects', 'Simandou', 1),
('projects', 'Project B', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Projects', 'Simandou', 2),
('projects', 'Project C', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Projects', 'Simandou', 3),

-- Method Statements modal
('projects', 'Project A', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Projects', 'Simandou', 1),
('projects', 'Project B', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Projects', 'Simandou', 2),
('projects', 'Project C', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Projects', 'Simandou', 3),

-- Risk Assessment modal
('projects', 'Project A', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Projects', 'Simandou', 1),
('projects', 'Project B', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Projects', 'Simandou', 2),
('projects', 'Project C', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Projects', 'Simandou', 3);

-- Insert Type contract dropdown options for other modals
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Text Upload modal
('type_contract', 'Client', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Type contract', 'Simandou'),
('type_contract', 'Consultant', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Type contract', 'Simandou'),
('type_contract', 'Contractor', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Type contract', 'Simandou'),
('type_contract', 'Sub-contractor', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Type contract', 'Simandou'),

-- Minutes Compile modal
('type_contract', 'Client', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Type contract', 'Simandou'),
('type_contract', 'Consultant', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Type contract', 'Simandou'),
('type_contract', 'Contractor', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Type contract', 'Simandou'),
('type_contract', 'Sub-contractor', 'A-2700-03-01-modal-minutes-compile', 'Minutes Compile', 'Type contract', 'Simandou'),

-- Method Statements modal
('type_contract', 'Client', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type contract', 'Simandou'),
('type_contract', 'Consultant', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type contract', 'Simandou'),
('type_contract', 'Contractor', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type contract', 'Simandou'),
('type_contract', 'Sub-contractor', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type contract', 'Simandou'),

-- Risk Assessment modal
('type_contract', 'Client', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Type contract', 'Simandou'),
('type_contract', 'Consultant', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Type contract', 'Simandou'),
('type_contract', 'Contractor', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Type contract', 'Simandou'),
('type_contract', 'Sub-contractor', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Type contract', 'Simandou');

-- Insert defaults for Upsert Text Modal (A-2700-02-02)
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Text Types
('textType', 'Document', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
('textType', 'Note', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
('textType', 'Report', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
('textType', 'Memo', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Type', 'Simandou'),
-- Text Identifiers
('textIdentifier', 'Doc - #DOC001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou'),
('textIdentifier', 'Note - #NT001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou'),
('textIdentifier', 'Report - #RPT001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou'),
('textIdentifier', 'Memo - #MEM001', 'A-2700-02-02-modal-upsert-text', 'Text Upload', 'Text Identifier', 'Simandou');

-- Insert defaults for Method Statements Modal (A-2700-03-02)
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Method Statement Types
('methodStatement', 'Demolitions', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Earthworks', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Excavations', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Concrete', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Formwork', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Roadworks', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Steelwork', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
('methodStatement', 'Structures', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Type of Method Statement', 'Simandou'),
-- Method Statement Identifiers
('methodIdentifier', 'Conc - #C001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Demo - #D001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Ewks - #E001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Excav - #X001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Fwrk - #F001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Rdwks - #R001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Steel - #S001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Struct - #ST001', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou'),
('methodIdentifier', 'Working', 'A-2700-03-02-modal-method-statements', 'Method Statements', 'Method Statement Identifier', 'Simandou');

-- Insert defaults for Risk Assessment Modal (A-2700-03-03)
INSERT INTO dropdown_options (type, value, modal_id, modal_name, field_label, project) VALUES
-- Risk Assessment Types
('riskAssessment', 'Construction Site', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
('riskAssessment', 'Equipment', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
('riskAssessment', 'Plant', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
('riskAssessment', 'Tasks', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Hazard Identification', 'Simandou'),
-- Risk Assessment Identifiers
('riskIdentifier', 'Site - #ST001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Equip - #EQ001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Plant - #PT001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Tasks - #TSK001', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou'),
('riskIdentifier', 'Working', 'A-2700-03-03-modal-risk-assess', 'Risk Assessment', 'Risk Assessment Identifier', 'Simandou');

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_dropdown_company ON dropdown_options(company_id);
CREATE INDEX IF NOT EXISTS idx_dropdown_project ON dropdown_options(project_id);
CREATE INDEX IF NOT EXISTS idx_dropdown_type ON dropdown_options(type);
CREATE INDEX IF NOT EXISTS idx_dropdown_modal ON dropdown_options(modal_id);



-- Drop existing table and recreate
DROP TABLE IF EXISTS role_definitions CASCADE;

-- Create role_definitions table
CREATE TABLE role_definitions (
    id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE,
    permissions JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert base roles with their permissions
INSERT INTO role_definitions (role_name, permissions) VALUES
-- Admin role has all permissions
('admin', '{
    "read": ["all"],
    "write": ["all"],
    "modal": ["all"],
    "button": ["all"]
}'),

-- Page-specific roles with granular permissions
('0300_admin_user', '{
    "read": ["0300"],
    "write": ["0300"],
    "modal": ["0300"],
    "button": ["0300:add", "0300:edit", "0300:delete"]
}'),

('0300_admin_viewer', '{
    "read": ["0300"],
    "modal": ["0300:view"]
}'),

('0400_commercial_user', '{
    "read": ["0400"],
    "write": ["0400"],
    "modal": ["0400"],
    "button": ["0400:add", "0400:edit", "0400:delete"]
}'),

('0400_commercial_viewer', '{
    "read": ["0400"],
    "modal": ["0400:view"]
}'),

('0500_contracts_pre_user', '{
    "read": ["0500"],
    "write": ["0500"],
    "modal": ["0500"],
    "button": ["0500:add", "0500:edit", "0500:delete"]
}'),

('0500_contracts_pre_viewer', '{
    "read": ["0500"],
    "modal": ["0500:view"]
}'),

('0550_contracts_post_user', '{
    "read": ["0550"],
    "write": ["0550"],
    "modal": ["0550"],
    "button": ["0550:add", "0550:edit", "0550:delete"]
}'),

('0550_contracts_post_viewer', '{
    "read": ["0550"],
    "modal": ["0550:view"]
}'),

('0600_construction_user', '{
    "read": ["0600"],
    "write": ["0600"],
    "modal": ["0600"],
    "button": ["0600:add", "0600:edit", "0600:delete"]
}'),

('0600_construction_viewer', '{
    "read": ["0600"],
    "modal": ["0600:view"]
}'),

('0700_architectural_user', '{
    "read": ["0700"],
    "write": ["0700"],
    "modal": ["0700"],
    "button": ["0700:add", "0700:edit", "0700:delete"]
}'),

('0700_architectural_viewer', '{
    "read": ["0700"],
    "modal": ["0700:view"]
}'),

('0800_civils_user', '{
    "read": ["0800"],
    "write": ["0800"],
    "modal": ["0800"],
    "button": ["0800:add", "0800:edit", "0800:delete"]
}'),

('0800_civils_viewer', '{
    "read": ["0800"],
    "modal": ["0800:view"]
}'),

('0900_board_user', '{
    "read": ["0900"],
    "write": ["0900"],
    "modal": ["0900"],
    "button": ["0900:add", "0900:edit", "0900:delete"]
}'),

('0900_board_viewer', '{
    "read": ["0900"],
    "modal": ["0900:view"]
}'),

('1000_electrical_user', '{
    "read": ["1000"],
    "write": ["1000"],
    "modal": ["1000"],
    "button": ["1000:add", "1000:edit", "1000:delete"]
}'),

('1000_electrical_viewer', '{
    "read": ["1000"],
    "modal": ["1000:view"]
}'),

('1100_mechanical_user', '{
    "read": ["1100"],
    "write": ["1100"],
    "modal": ["1100"],
    "button": ["1100:add", "1100:edit", "1100:delete"]
}'),

('1100_mechanical_viewer', '{
    "read": ["1100"],
    "modal": ["1100:view"]
}'),

('1200_director_user', '{
    "read": ["1200"],
    "write": ["1200"],
    "modal": ["1200"],
    "button": ["1200:add", "1200:edit", "1200:delete"]
}'),

('1200_director_viewer', '{
    "read": ["1200"],
    "modal": ["1200:view"]
}'),

('1300_docontrol_user', '{
    "read": ["1300"],
    "write": ["1300"],
    "modal": ["1300"],
    "button": ["1300:add", "1300:edit", "1300:delete"]
}'),

('1300_docontrol_viewer', '{
    "read": ["1300"],
    "modal": ["1300:view"]
}'),

('1400_environmental_user', '{
    "read": ["1400"],
    "write": ["1400"],
    "modal": ["1400"],
    "button": ["1400:add", "1400:edit", "1400:delete"]
}'),

('1400_environmental_viewer', '{
    "read": ["1400"],
    "modal": ["1400:view"]
}'),

('1500_ethics_user', '{
    "read": ["1500"],
    "write": ["1500"],
    "modal": ["1500"],
    "button": ["1500:add", "1500:edit", "1500:delete"]
}'),

('1500_ethics_viewer', '{
    "read": ["1500"],
    "modal": ["1500:view"]
}'),

('1600_finance_user', '{
    "read": ["1600"],
    "write": ["1600"],
    "modal": ["1600"],
    "button": ["1600:add", "1600:edit", "1600:delete"]
}'),

('1600_finance_viewer', '{
    "read": ["1600"],
    "modal": ["1600:view"]
}'),

('1700_governance_user', '{
    "read": ["1700"],
    "write": ["1700"],
    "modal": ["1700"],
    "button": ["1700:add", "1700:edit", "1700:delete"]
}'),

('1700_governance_viewer', '{
    "read": ["1700"],
    "modal": ["1700:view"]
}'),

('1800_health_user', '{
    "read": ["1800"],
    "write": ["1800"],
    "modal": ["1800"],
    "button": ["1800:add", "1800:edit", "1800:delete"]
}'),

('1800_health_viewer', '{
    "read": ["1800"],
    "modal": ["1800:view"]
}'),

('1900_pr_user', '{
    "read": ["1900"],
    "write": ["1900"],
    "modal": ["1900"],
    "button": ["1900:add", "1900:edit", "1900:delete"]
}'),

('1900_pr_viewer', '{
    "read": ["1900"],
    "modal": ["1900:view"]
}'),

('2000_hr_user', '{
    "read": ["2000"],
    "write": ["2000"],
    "modal": ["2000"],
    "button": ["2000:add", "2000:edit", "2000:delete"]
}'),

('2000_hr_viewer', '{
    "read": ["2000"],
    "modal": ["2000:view"]
}'),

('2050_it_user', '{
    "read": ["2050"],
    "write": ["2050"],
    "modal": ["2050"],
    "button": ["2050:add", "2050:edit", "2050:delete"]
}'),

('2050_it_viewer', '{
    "read": ["2050"],
    "modal": ["2050:view"]
}'),

('2100_local_user', '{
    "read": ["2100"],
    "write": ["2100"],
    "modal": ["2100"],
    "button": ["2100:add", "2100:edit", "2100:delete"]
}'),

('2100_local_viewer', '{
    "read": ["2100"],
    "modal": ["2100:view"]
}'),

('2200_logistics_user', '{
    "read": ["2200"],
    "write": ["2200"],
    "modal": ["2200"],
    "button": ["2200:add", "2200:edit", "2200:delete"]
}'),

('2200_logistics_viewer', '{
    "read": ["2200"],
    "modal": ["2200:view"]
}'),

('2300_operations_user', '{
    "read": ["2300"],
    "write": ["2300"],
    "modal": ["2300"],
    "button": ["2300:add", "2300:edit", "2300:delete"]
}'),

('2300_operations_viewer', '{
    "read": ["2300"],
    "modal": ["2300:view"]
}'),

('2400_procurement_user', '{
    "read": ["2400"],
    "write": ["2400"],
    "modal": ["2400"],
    "button": ["2400:add", "2400:edit", "2400:delete"]
}'),

('2400_procurement_viewer', '{
    "read": ["2400"],
    "modal": ["2400:view"]
}'),

('2500_projcontrols_user', '{
    "read": ["2500"],
    "write": ["2500"],
    "modal": ["2500"],
    "button": ["2500:add", "2500:edit", "2500:delete"]
}'),

('2500_projcontrols_viewer', '{
    "read": ["2500"],
    "modal": ["2500:view"]
}'),

('2600_qa_user', '{
    "read": ["2600"],
    "write": ["2600"],
    "modal": ["2600"],
    "button": ["2600:add", "2600:edit", "2600:delete"]
}'),

('2600_qa_viewer', '{
    "read": ["2600"],
    "modal": ["2600:view"]
}'),

('2700_safety_user', '{
    "read": ["2700"],
    "write": ["2700"],
    "modal": ["2700"],
    "button": ["2700:add", "2700:edit", "2700:delete"]
}'),

('2700_safety_viewer', '{
    "read": ["2700"],
    "modal": ["2700:view"]
}'),

('2800_security_user', '{
    "read": ["2800"],
    "write": ["2800"],
    "modal": ["2800"],
    "button": ["2800:add", "2800:edit", "2800:delete"]
}'),

('2800_security_viewer', '{
    "read": ["2800"],
    "modal": ["2800:view"]
}'),

('2900_qc_user', '{
    "read": ["2900"],
    "write": ["2900"],
    "modal": ["2900"],
    "button": ["2900:add", "2900:edit", "2900:delete"]
}'),

('2900_qc_viewer', '{
    "read": ["2900"],
    "modal": ["2900:view"]
}'),

('3000_landscaping_user', '{
    "read": ["3000"],
    "write": ["3000"],
    "modal": ["3000"],
    "button": ["3000:add", "3000:edit", "3000:delete"]
}'),

('3000_landscaping_viewer', '{
    "read": ["3000"],
    "modal": ["3000:view"]
}'),

('4000_other_party_user', '{
    "read": ["4000"],
    "write": ["4000"],
    "modal": ["4000"],
    "button": ["4000:add", "4000:edit", "4000:delete"]
}'),

('4000_other_party_viewer', '{
    "read": ["4000"],
    "modal": ["4000:view"]
}');

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_role_definitions_updated_at
    BEFORE UPDATE ON role_definitions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();



-- Create enum for setting types
CREATE TYPE setting_type AS ENUM ('accordion', 'modal');

-- Create table for accordion and modal display options
CREATE TABLE accordion_options (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    user_type VARCHAR(50) NOT NULL,
    contractor_name VARCHAR(200), -- Added contractor_name field
    setting_type setting_type NOT NULL,
    section_id VARCHAR(100) NOT NULL, -- e.g. 'accordion-button-0100', '0200-all-documents'
    parent_section_id VARCHAR(100), -- For hierarchical sections, NULL for top-level
    section_name VARCHAR(200) NOT NULL, -- e.g. 'Home', 'Administration'
    description TEXT,
    visible BOOLEAN DEFAULT true,
    button_group VARCHAR(100), -- For modals, e.g. 'document-buttons'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Composite unique constraint to prevent duplicate settings
    UNIQUE (user_id, user_type, contractor_name, section_id)
);

-- Create indexes for faster lookups
CREATE INDEX idx_accordion_options_user ON accordion_options(user_id, user_type);
CREATE INDEX idx_accordion_options_contractor ON accordion_options(contractor_name);
CREATE INDEX idx_accordion_options_section ON accordion_options(section_id);
CREATE INDEX idx_accordion_options_parent ON accordion_options(parent_section_id);

-- Create function to update timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update timestamp
CREATE TRIGGER update_accordion_options_timestamp
    BEFORE UPDATE ON accordion_options
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create RLS policies
ALTER TABLE accordion_options ENABLE ROW LEVEL SECURITY;

-- Policy for viewing options
CREATE POLICY "Users can view their own display options"
    ON accordion_options FOR SELECT
    USING (auth.uid() = user_id);

-- Policy for inserting options
CREATE POLICY "Users can insert their own display options"
    ON accordion_options FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy for updating options
CREATE POLICY "Users can update their own display options"
    ON accordion_options FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policy for deleting options
CREATE POLICY "Users can delete their own display options"
    ON accordion_options FOR DELETE
    USING (auth.uid() = user_id);

-- Function to get user's display settings
CREATE OR REPLACE FUNCTION get_ui_display_settings(
    p_user_id UUID, 
    p_user_type VARCHAR,
    p_contractor_name VARCHAR DEFAULT NULL
)
RETURNS TABLE (
    setting_type setting_type,
    section_id VARCHAR,
    parent_section_id VARCHAR,
    section_name VARCHAR,
    description TEXT,
    visible BOOLEAN,
    button_group VARCHAR,
    contractor_name VARCHAR
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ao.setting_type,
        ao.section_id,
        ao.parent_section_id,
        ao.section_name,
        ao.description,
        ao.visible,
        ao.button_group,
        ao.contractor_name
    FROM accordion_options ao
    WHERE ao.user_id = p_user_id
    AND ao.user_type = p_user_type
    AND (p_contractor_name IS NULL OR ao.contractor_name = p_contractor_name)
    ORDER BY ao.section_id;
END;
$$;

-- Function to update display settings
CREATE OR REPLACE FUNCTION update_ui_display_setting(
    p_user_id UUID,
    p_user_type VARCHAR,
    p_section_id VARCHAR,
    p_visible BOOLEAN,
    p_contractor_name VARCHAR DEFAULT NULL
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    UPDATE accordion_options
    SET visible = p_visible
    WHERE user_id = p_user_id
    AND user_type = p_user_type
    AND section_id = p_section_id
    AND (p_contractor_name IS NULL OR contractor_name = p_contractor_name);
    
    -- If no row was updated, insert a new one
    IF NOT FOUND THEN
        INSERT INTO accordion_options (
            user_id,
            user_type,
            contractor_name,
            setting_type,
            section_id,
            section_name,
            visible
        )
        VALUES (
            p_user_id,
            p_user_type,
            p_contractor_name,
            CASE 
                WHEN p_section_id LIKE '%modal%' THEN 'modal'::setting_type 
                ELSE 'accordion'::setting_type 
            END,
            p_section_id,
            p_section_id, -- Default to section_id as name, can be updated later
            p_visible
        );
    END IF;
END;
$$;

-- Function to initialize default settings for a new user
CREATE OR REPLACE FUNCTION initialize_user_display_settings(
    p_user_id UUID,
    p_user_type VARCHAR,
    p_contractor_name VARCHAR DEFAULT NULL
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_sections JSON[];
    v_section JSON;
BEGIN
    -- Define default sections
    v_sections := ARRAY[
        '{"type": "accordion", "id": "accordion-button-0100", "name": "Home", "description": "Home section"}',
        '{"type": "accordion", "id": "accordion-button-0102", "name": "Administration", "description": "Administration section"}',
        '{"type": "accordion", "id": "accordion-button-0200", "name": "Commercial", "description": "Commercial section"}',
        '{"type": "modal", "id": "0200-all-documents", "name": "Documents Modal", "description": "Document management modal", "button_group": "document-buttons"}',
        '{"type": "modal", "id": "0200-all-team-chat", "name": "Team Chat Modal", "description": "Team chat modal", "button_group": "chat-buttons"}'
    ]::JSON[];

    -- Insert default settings
    FOREACH v_section IN ARRAY v_sections
    LOOP
        INSERT INTO accordion_options (
            user_id,
            user_type,
            contractor_name,
            setting_type,
            section_id,
            section_name,
            description,
            button_group,
            visible
        )
        VALUES (
            p_user_id,
            p_user_type,
            p_contractor_name,
            (v_section->>'type')::setting_type,
            v_section->>'id',
            v_section->>'name',
            v_section->>'description',
            v_section->>'button_group',
            true
        )
        ON CONFLICT (user_id, user_type, contractor_name, section_id) DO NOTHING;
    END LOOP;
END;
$$;




-- --- Add 'sector' column to relevant tables ---
-- SQL script to add a 'sector' column to the 'chatbots' and 'modal_configurations' tables

ALTER TABLE "chatbots"
ADD COLUMN "sector" TEXT;

ALTER TABLE "modal_configurations"
ADD COLUMN "sector" TEXT;




-- --- Rename tables and functions to 5-digit prefixes ---
-- SQL script to rename Supabase tables and functions from 4-digit to 5-digit prefixes (0XXXX)

-- SQL script to rename Supabase tables and functions from 4-digit to 5-digit prefixes (0XXXX)

-- Tables
ALTER TABLE IF EXISTS "a_00102_admin_vector_table" RENAME TO "a_00102_admin_vector_table";
ALTER TABLE IF EXISTS "a_00200_commercial_vector_table" RENAME TO "a_00200_commercial_vector_table";
ALTER TABLE IF EXISTS "a_00300_construction_vector_table" RENAME TO "a_00300_construction_vector_table";
ALTER TABLE IF EXISTS "a_00435_contracts-post_vector_table" RENAME TO "a_00435_contracts-post_vector_table";
ALTER TABLE IF EXISTS "a_00825_architectural_vector_table" RENAME TO "a_00825_architectural_vector_table";
ALTER TABLE IF EXISTS "a_00835_chemeng_vector_table" RENAME TO "a_00835_chemeng_vector_table";
ALTER TABLE IF EXISTS "a_00850_civileng_vector_table" RENAME TO "a_00850_civileng_vector_table";
ALTER TABLE IF EXISTS "a_00860_eleceng_vector_table" RENAME TO "a_00860_eleceng_vector_table";
ALTER TABLE IF EXISTS "a_00870_mecheng_vector_table" RENAME TO "a_00870_mecheng_vector_table";
ALTER TABLE IF EXISTS "a_00872_developer_vector_table" RENAME TO "a_00872_developer_vector_table";
ALTER TABLE IF EXISTS "a_00875_sales_vector_table" RENAME TO "a_00875_sales_vector_table";
ALTER TABLE IF EXISTS "a_00877_sundry_vector_table" RENAME TO "a_00877_sundry_vector_table";
ALTER TABLE IF EXISTS "a_00880_boarddir_vector_table" RENAME TO "a_00880_boarddir_vector_table";
ALTER TABLE IF EXISTS "a_00882_dirconst_vector_table" RENAME TO "a_00882_dirconst_vector_table";
ALTER TABLE IF EXISTS "a_00883_dircontracts_vector_table" RENAME TO "a_00883_dircontracts_vector_table";
ALTER TABLE IF EXISTS "a_00884_direng_vector_table" RENAME TO "a_00884_direng_vector_table";
ALTER TABLE IF EXISTS "a_00885_dirhse_vector_table" RENAME TO "a_00885_dirhse_vector_table";
ALTER TABLE IF EXISTS "a_00886_dirlogistics_vector_table" RENAME TO "a_00886_dirlogistics_vector_table";
ALTER TABLE IF EXISTS "a_00888_dirprocurement_vector_table" RENAME TO "a_00888_dirprocurement_vector_table";
ALTER TABLE IF EXISTS "a_00890_dirprojects_vector_table" RENAME TO "a_00890_dirprojects_vector_table";
ALTER TABLE IF EXISTS "a_00895_dirproject_vector_table" RENAME TO "a_00895_dirproject_vector_table";
ALTER TABLE IF EXISTS "a_00900_doccontrol_vector_table" RENAME TO "a_00900_doccontrol_vector_table";
ALTER TABLE IF EXISTS "a_01000_environmental_vector_table" RENAME TO "a_01000_environmental_vector_table";
ALTER TABLE IF EXISTS "a_01100_ethics_vector_table" RENAME TO "a_01100_ethics_vector_table";
ALTER TABLE IF EXISTS "a_01200_finance_vector_table" RENAME TO "a_01200_finance_vector_table";
ALTER TABLE IF EXISTS "a_01300_governance_vector_table" RENAME TO "a_01300_governance_vector_table";
ALTER TABLE IF EXISTS "a_01400_health_vector_table" RENAME TO "a_01400_health_vector_table";
ALTER TABLE IF EXISTS "a_01500_hr_vector_table" RENAME TO "a_01500_hr_vector_table";
ALTER TABLE IF EXISTS "a_01600_localcontent_vector_table" RENAME TO "a_01600_localcontent_vector_table";
ALTER TABLE IF EXISTS "a_01700_logistics_vector_table" RENAME TO "a_01700_logistics_vector_table";
ALTER TABLE IF EXISTS "a_01750_legal_vector_table" RENAME TO "a_01750_legal_vector_table";
ALTER TABLE IF EXISTS "a_01800_operations_vector_table" RENAME TO "a_01800_operations_vector_table";
ALTER TABLE IF EXISTS "a_01850_otherparties_vector_table" RENAME TO "a_01850_otherparties_vector_table";
ALTER TABLE IF EXISTS "a_01900_procurement_vector_table" RENAME TO "a_01900_procurement_vector_table";
ALTER TABLE IF EXISTS "a_02025_qs_vector_table" RENAME TO "a_02025_qs_vector_table";
ALTER TABLE IF EXISTS "a_02035_scheduling_vector_table" RENAME TO "a_02035_scheduling_vector_table";
ALTER TABLE IF EXISTS "a_02050_it_vector_table" RENAME TO "a_02050_it_vector_table";
ALTER TABLE IF EXISTS "a_02100_publicrel_vector_table" RENAME TO "a_02100_publicrel_vector_table";
ALTER TABLE IF EXISTS "a_02200_qa_vector_table" RENAME TO "a_02200_qa_vector_table";
ALTER TABLE IF EXISTS "a_02250_qc_vector_table" RENAME TO "a_02250_qc_vector_table";
ALTER TABLE IF EXISTS "a_02500_security_vector_table" RENAME TO "a_02500_security_vector_table";
ALTER TABLE IF EXISTS "a_03000_landscaping_vector_table" RENAME TO "a_03000_landscaping_vector_table";

-- Functions (assuming they follow a similar naming convention and need renaming)
-- Note: ALTER FUNCTION does not support IF EXISTS. These commands will error if the function does not exist.
ALTER FUNCTION "match_a_00102_admin_vector" RENAME TO "match_a_00102_admin_vector";
ALTER FUNCTION "match_a_00200_commercial_vector" RENAME TO "match_a_00200_commercial_vector";
ALTER FUNCTION "match_a_00300_construction_vector" RENAME TO "match_a_00300_construction_vector";
ALTER FUNCTION "match_a_00825_architectural_vector" RENAME TO "match_a_00825_architectural_vector";
ALTER FUNCTION "match_a_00835_chemeng_vector" RENAME TO "match_a_00835_chemeng_vector";
ALTER FUNCTION "match_a_00850_civileng_vector" RENAME TO "match_a_00850_civileng_vector";
ALTER FUNCTION "match_a_00860_eleceng_vector" RENAME TO "match_a_00860_eleceng_vector";
ALTER FUNCTION "match_a_00870_mecheng_vector" RENAME TO "match_a_00870_mecheng_vector";
ALTER FUNCTION "match_a_00872_developer_vector" RENAME TO "match_a_00872_developer_vector";
ALTER FUNCTION "match_a_00875_sales_vector" RENAME TO "match_a_00875_sales_vector";
ALTER FUNCTION "match_a_00877_sundry_vector" RENAME TO "match_a_00877_sundry_vector";
ALTER FUNCTION "match_a_00880_boarddir_vector" RENAME TO "match_a_00880_boarddir_vector";
ALTER FUNCTION "match_a_00882_dirconst_vector" RENAME TO "match_a_00882_dirconst_vector";
ALTER FUNCTION "match_a_00883_dircontracts_vector" RENAME TO "match_a_00883_dircontracts_vector";
ALTER FUNCTION "match_a_00884_1_dirfinance_vector" RENAME TO "match_a_00884_1_dirfinance_vector";
ALTER FUNCTION "match_a_00884_direng_vector" RENAME TO "match_a_00884_direng_vector";
ALTER FUNCTION "match_a_00885_dirhse_vector" RENAME TO "match_a_00885_dirhse_vector";
ALTER FUNCTION "match_a_00886_dirlogistics_vector" RENAME TO "match_a_00886_dirlogistics_vector";
ALTER FUNCTION "match_a_00888_dirprocurement_vector" RENAME TO "match_a_00888_dirprocurement_vector";
ALTER FUNCTION "match_a_00890_dirprojects_vector" RENAME TO "match_a_00890_dirprojects_vector";
ALTER FUNCTION "match_a_00895_dirproject_vector" RENAME TO "match_a_00895_dirproject_vector";
ALTER FUNCTION "match_a_00900_doccontrol_vector" RENAME TO "match_a_00900_doccontrol_vector";
ALTER FUNCTION "match_a_01000_environmental_vector" RENAME TO "match_a_01000_environmental_vector";
ALTER FUNCTION "match_a_01100_ethics_vector" RENAME TO "match_a_01100_ethics_vector";
ALTER FUNCTION "match_a_01200_finance_vector" RENAME TO "match_a_01200_finance_vector";
ALTER FUNCTION "match_a_01300_governance_vector" RENAME TO "match_a_01300_governance_vector";
ALTER FUNCTION "match_a_01400_health_vector" RENAME TO "match_a_01400_health_vector";
ALTER FUNCTION "match_a_01500_hr_vector" RENAME TO "match_a_01500_hr_vector";
ALTER FUNCTION "match_a_01600_localcontent_vector" RENAME TO "match_a_01600_localcontent_vector";
ALTER FUNCTION "match_a_01700_logistics_vector" RENAME TO "match_a_01700_logistics_vector";
ALTER FUNCTION "match_a_01750_legal_vector" RENAME TO "match_a_01750_legal_vector";
ALTER FUNCTION "match_a_01800_operations_vector" RENAME TO "match_a_01800_operations_vector";
ALTER FUNCTION "match_a_01850_otherparties_vector" RENAME TO "match_a_01850_otherparties_vector";
ALTER FUNCTION "match_a_01900_procurement_vector" RENAME TO "match_a_01900_procurement_vector";
ALTER FUNCTION "match_a_2025_quantsurvey_vector" RENAME TO "match_a_02025_quantsurvey_vector";
ALTER FUNCTION "match_a_02035_scheduling_vector" RENAME TO "match_a_02035_scheduling_vector";
ALTER FUNCTION "match_a_02050_it_vector" RENAME TO "match_a_02050_it_vector";
ALTER FUNCTION "match_a_2075_inspection_vector" RENAME TO "match_a_02075_inspection_vector";
ALTER FUNCTION "match_a_02100_publicrel_vector" RENAME TO "match_a_02100_publicrel_vector";
ALTER FUNCTION "match_a_02200_qa_vector" RENAME TO "match_a_02200_qa_vector";
ALTER FUNCTION "match_a_02250_qc_vector" RENAME TO "match_a_02250_qc_vector";
ALTER FUNCTION "match_a_2400_safety_vector" RENAME TO "match_a_02400_safety_vector";
ALTER FUNCTION "match_a_02500_security_vector" RENAME TO "match_a_02500_security_vector";
ALTER FUNCTION "match_a_03000_landscaping_vector" RENAME TO "match_a_03000_landscaping_vector";



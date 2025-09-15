-- FIXED: Migration to create procurement categories from Excel data
-- This replaces the hardcoded categories in JavaScript and ensures i18n compliance

DO $$
BEGIN
    RAISE NOTICE 'Starting procurement categories migration...';
END $$;

-- =============================================
-- 1. CREATE TABLE IF NOT EXISTS (handles both scenarios)
-- =============================================

-- First, ensure the table exists with proper schema
CREATE TABLE IF NOT EXISTS procurement_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level1_code VARCHAR(5),
  level1_name VARCHAR(100),
  level1_name_fr VARCHAR(100),
  level2_code VARCHAR(10),
  level2_name VARCHAR(150),
  level2_name_fr VARCHAR(150),
  level3_code VARCHAR(15),
  level3_name VARCHAR(200),
  level3_name_fr VARCHAR(200),
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- 2. CLEAR EXISTING DATA
-- =============================================

-- Clear existing data to ensure clean import
DELETE FROM procurement_categories WHERE level1_code IS NOT NULL;

-- =============================================
-- 3. INSERT MAIN LEVEL 1 CATEGORIES FROM EXCEL
-- =============================================

INSERT INTO procurement_categories (
    level1_code, level1_name, level1_name_fr, is_active, display_order, created_at
) VALUES
-- Energy and Fluid resources
('A', 'Energy and Fluid', 'Energie et fluides', true, 1, NOW()),

-- Industrial equipment
('B', 'Industrial equipment', 'Equipements industriels', true, 2, NOW()),

-- Industrial supplies and consumables (includes lubricants)
('C', 'Industrial supplies and consumables', 'Fournitures et Consommables industriels', true, 3, NOW()),

-- Overheads
('D', 'Overheads', 'Frais généraux', true, 4, NOW()),

-- Real Estate
('E', 'Real Estate', 'Immobilier', true, 5, NOW()),

-- Computing and Telecoms
('F', 'Computing and Telecoms', 'Informatique et Telecoms', true, 6, NOW()),

-- Logistics and packaging
('G', 'Logistics and packaging', 'Logistique et emballage', true, 7, NOW()),

-- Raw materials and semi-products
('H', 'Raw materials and semi-products', 'Matières premières et semi-produits', true, 8, NOW()),

-- Services to sites
('J', 'Services to sites', 'Prestations de service aux sites', true, 9, NOW()),

-- Intellectual services
('K', 'Intellectual services', 'Prestation intellectuelles', true, 10, NOW()),

-- Industrial services/subcontracting
('L', 'Industrial services/subcontracting', 'Prestations/sous traitance industrielles', true, 11, NOW()),

-- Production subcontracting
('M', 'Production subcontracting', 'Sous-traitance de production', true, 12, NOW());

-- =============================================
-- 4. INSERT LEVEL 2 SUBCATEGORIES
-- =============================================

-- Level 2 subcategories for Energy and Fluid (A)
INSERT INTO procurement_categories (
    level1_code, level2_code, level2_name, level2_name_fr, is_active, created_at
) VALUES
('A', 'A00', 'Electrical Systems', 'Systèmes électriques', true, NOW()),
('A', 'A01', 'Fluid Dynamics', 'Dynamique des fluides', true, NOW()),
('A', 'A02', 'Pneumatic Systems', 'Systèmes pneumatiques', true, NOW()),
('A', 'A03', 'Thermal Energy', 'Energie thermique', true, NOW()),
('A', 'A04', 'Renewable Energy', 'Energie renouvelable', true, NOW());

-- Level 2 subcategories for Industrial Equipment (B)
INSERT INTO procurement_categories (
    level1_code, level2_code, level2_name, level2_name_fr, is_active, created_at
) VALUES
('B', 'B01', 'Heavy Machinery', 'Machines lourdes', true, NOW()),
('B', 'B02', 'Processing Equipment', 'Equipements de traitement', true, NOW()),
('B', 'B03', 'Control Systems', 'Systèmes de contrôle', true, NOW()),
('B', 'B04', 'Production Lines', 'Lignes de production', true, NOW()),
('B', 'B05', 'Maintenance Tools', 'Outils de maintenance', true, NOW());

-- Level 2 subcategories for Industrial Supplies and Consumables (C)
-- This includes the lubricants mentioned in the task (C06)
INSERT INTO procurement_categories (
    level1_code, level2_code, level2_name, level2_name_fr, is_active, created_at
) VALUES
('C', 'C01', 'Tools & Hardware', 'Outils et Quincaillerie', true, NOW()),
('C', 'C02', 'Safety Equipment', 'Equipements de sécurité', true, NOW()),
('C', 'C03', 'Consumables', 'Consumables', true, NOW()),
('C', 'C04', 'Chemicals', 'Produits chimiques', true, NOW()),
('C', 'C05', 'Electrical Supplies', 'Fournitures électriques', true, NOW()),
('C', 'C06', 'Industrial Supplies', 'Fournitures industrielles', true, NOW()), -- Parent of Lubricants
('C', 'C07', 'PPE Equipment', 'Equipements de protection', true, NOW()),
('C', 'C08', 'Cleaning Supplies', 'Produits de nettoyage', true, NOW());

-- =============================================
-- 5. INSERT LEVEL 3 DETAILED CATEGORIES
-- =============================================

-- Level 3 detailed categories for Industrial Supplies (C06xx)
-- This includes the specific lubricants mentioned
INSERT INTO procurement_categories (
    level1_code, level2_code, level3_code, level3_name, level3_name_fr, is_active, created_at
) VALUES
('C', 'C06', 'C0601', 'Engine Oil', 'Huile moteur', true, NOW()),
('C', 'C06', 'C0602', 'Hydraulic Oil', 'Huile hydraulique', true, NOW()),
('C', 'C06', 'C0603', 'Gear Oil', 'Huile de transmission', true, NOW()),
('C', 'C06', 'C0604', 'Grease', 'Graisse', true, NOW()),
('C', 'C06', 'C0605', 'Coolants', 'Liquides de refroidissement', true, NOW()),
('C', 'C06', 'C0606', 'Lubricants Specialty', 'Lubrifiants spécialisés', true, NOW()),
('C', 'C06', 'C0607', 'Oil Filters', 'Filtres à huile', true, NOW()),
('C', 'C06', 'C0608', 'Lubrication Systems', 'Systèmes de lubrification', true, NOW());

-- Add more Level 3 categories for other commonly used subcategories
INSERT INTO procurement_categories (
    level1_code, level2_code, level3_code, level3_name, level3_name_fr, is_active, created_at
) VALUES
-- Safety Equipment (C02)
('C', 'C02', 'C0201', 'Hard Hats', 'Casques de protection', true, NOW()),
('C', 'C02', 'C0202', 'Safety Glassess', 'Lunettes de sécurité', true, NOW()),
('C', 'C02', 'C0203', 'Safety Gloves', 'Gants de sécurité', true, NOW()),
('C', 'C02', 'C0204', 'Ear Protection', 'Protection auditive', true, NOW()),
-- Tools & Hardware (C01)
('C', 'C01', 'C0101', 'Hand Tools', 'Outils à main', true, NOW()),
('C', 'C01', 'C0102', 'Power Tools', 'Outils électriques', true, NOW()),
('C', 'C01', 'C0103', 'Fasteners', 'Fixations', true, NOW()),
-- Electrical Supplies (C05)
('C', 'C05', 'C0501', 'Wiring', 'Câblage', true, NOW()),
('C', 'C05', 'C0502', 'Switches', 'Interrupteurs', true, NOW()),
('C', 'C05', 'C0503', 'Circuit Breakers', 'Disjoncteurs', true, NOW());

-- =============================================
-- 6. CREATE INDEXES FOR PERFORMANCE
-- =============================================

-- Create composite indexes for better performance
CREATE INDEX IF NOT EXISTS idx_procurement_cat_level1_level2 ON procurement_categories(level1_code, level2_code);
CREATE INDEX IF NOT EXISTS idx_procurement_cat_level3 ON procurement_categories(level3_code);
CREATE INDEX IF NOT EXISTS idx_procurement_cat_active ON procurement_categories(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_procurement_cat_display_order ON procurement_categories(display_order);
CREATE INDEX IF NOT EXISTS idx_procurement_cat_level1 ON procurement_categories(level1_code);
CREATE INDEX IF NOT EXISTS idx_procurement_cat_level2 ON procurement_categories(level2_code);

-- =============================================
-- 7. ADD COMMENTS FOR DOCUMENTATION
-- =============================================

COMMENT ON TABLE procurement_categories IS 'Hierarchical procurement categories system with i18n support (English/French)';
COMMENT ON COLUMN procurement_categories.level1_code IS 'Main category code (A-M) as defined in Excel';
COMMENT ON COLUMN procurement_categories.level1_name IS 'English name for main category';
COMMENT ON COLUMN procurement_categories.level1_name_fr IS 'French translation for main category';
COMMENT ON COLUMN procurement_categories.level2_code IS 'Subcategory code (e.g., A00, B01, C06)';
COMMENT ON COLUMN procurement_categories.level2_name IS 'English name for subcategory';
COMMENT ON COLUMN procurement_categories.level2_name_fr IS 'French translation for subcategory';
COMMENT ON COLUMN procurement_categories.level3_code IS 'Detailed category code (e.g., C0601 for Engine Oil)';
COMMENT ON COLUMN procurement_categories.level3_name IS 'English name for detailed category';
COMMENT ON COLUMN procurement_categories.level3_name_fr IS 'French translation for detailed category';

-- =============================================
-- 8. LOG COMPLETION AND VERIFICATION
-- =============================================

-- Log completion (only if migration_log table exists)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'migration_log'
    ) THEN
        INSERT INTO migration_log (migration_name, success, error_message)
        VALUES ('procurement_categories_excel_import', TRUE, NULL);
        RAISE NOTICE 'Migration logged successfully';
    ELSE
        RAISE NOTICE 'Migration completed, but migration_log table not found - logging skipped';
    END IF;
END $$;

-- Final verification and summary
SELECT
    'Migration completed successfully!' as status,
    COUNT(DISTINCT level1_code) as main_categories,
    COUNT(DISTINCT CASE WHEN level2_code IS NOT NULL THEN level2_code END) as subcategories,
    COUNT(DISTINCT CASE WHEN level3_code IS NOT NULL THEN level3_code END) as detailed_categories,
    COUNT(*) as total_entries
FROM procurement_categories;

COMMIT;

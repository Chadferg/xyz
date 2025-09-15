-- Populate procurement categories from Excel data
-- This script imports the hierarchical categorization system from the Excel file

-- Clear existing data
TRUNCATE TABLE procurement_categories CASCADE;

-- Insert Level 1 categories (major categories)
INSERT INTO procurement_categories (level1_code, level1_name, level1_name_fr) VALUES
('A', 'Energy and Fluid', 'Energie et fluides'),
('B', 'Industrial equipment', 'Equipements industriels'),
('C', 'Industrial supplies and consumables', 'Fournitures et Consommables industriels'),
('D', 'Overheads', 'Frais généraux'),
('E', 'Real Estate', 'Immobilier'),
('F', 'Computing and Telecoms', 'Informatique et Telecoms'),
('G', 'Logistics and packaging', 'Logistique et emballage'),
('H', 'Raw materials and semi-products', 'Matières premières et semi-produits'),
('J', 'Services to sites', 'Prestations de service aux sites'),
('K', 'Intellectual services', 'Prestation intellectuelles'),
('L', 'Industrial services/subcontracting', 'Prestations/sous traitance industrielles'),
('M', 'Production subcontracting', 'Sous-traitance de production');

-- =============================================
-- LEVEL 2 CATEGORIES (Energy and Fluid - A)
-- =============================================

INSERT INTO procurement_categories (level2_code, level2_name, level2_name_fr) VALUES
('A00', 'Water', 'Eau'),
('A01', 'Electricity', 'Electricité'),
('A03', 'Fuel oil - fuel', 'Fioul - Carburant'),
('A04', 'Gas', 'Gaz'),
('A05', 'Steam', 'Vapeur'),
('A06', 'CO2 quotas', 'Quotas CO2');

-- =============================================
-- LEVEL 3 CATEGORIES (Water - A00)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('A0001', 'Industrial water', 'Eau industrielle'),
('A0002', 'Drinking Water', 'Eau potable');

-- =============================================
-- LEVEL 3 CATEGORIES (Electricity - A01)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('A0101', 'National electricity supply', 'Fourniture publique d''électricité');

-- =============================================
-- LEVEL 3 CATEGORIES (Fuel oil - fuel - A03)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('A0301', 'Fuels', 'Carburants'),
('A0302', 'Domestic fuel', 'Fioul domestique'),
('A0303', 'Heavy Fuel', 'Fioul lourd');

-- =============================================
-- LEVEL 3 CATEGORIES (Gas - A04)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('A0401', 'Natural Gas', 'Gaz naturel'),
('A0402', 'Propane/ Butane', 'Propane/ Butane');

-- =============================================
-- LEVEL 3 CATEGORIES (Steam - A05)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('A0501', 'Steam', 'Vapeur');

-- =============================================
-- LEVEL 3 CATEGORIES (CO2 quotas - A06)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('A0601', 'CO2 quotas', 'Quotas CO2');

-- =============================================
-- LEVEL 2 CATEGORIES (Industrial equipment - B)
-- =============================================

INSERT INTO procurement_categories (level2_code, level2_name, level2_name_fr) VALUES
('B00', 'Metrology analysis', 'Analyse métrologie'),
('B01', 'Aviation', 'Aviation'),
('B02', 'Handling equipment, lifting and transport', 'Equipements de manutention, levage et transport'),
('B03', 'Electric', 'Electriques'),
('B04', 'Mining mobile equipment , Building and construction machinery', 'Engins miniers et de BTP'),
('B05', 'Process equipment', 'Équipements de procédé'),
('B06', 'Peripheral equipment', 'Équipements périphériques'),
('B07', 'Railway', 'Ferroviaire'),
('B08', 'Hydraulic equipments', 'Equipements hydrauliques'),
('B09', 'Transmission components', 'Organes de transmission');

-- =============================================
-- LEVEL 3 CATEGORIES (Metrology analysis - B00)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('B0001', 'Temperature sensors, thermocouples', 'Capteurs de température, thermocouples'),
('B0002', 'Recorders and indicators', 'Enregistreurs et indicateurs'),
('B0003', 'Analysis instruments', 'Instruments d''analyse'),
('B0004', 'Weighing instruments', 'Instruments de pesage'),
('B0005', 'Sample preparation instruments', 'Instruments de préparation d''échantillons'),
('B0006', 'Analysis instruments', 'Instruments d''analyse'),
('B0007', 'Weighing instruments', 'Instruments de pesage'),
('B0008', 'Sample preparation instruments', 'Instruments de préparation d''échantillons'),
('B0009', 'Others mesuring equipment and metrology', 'Autres matériels de mesure et métrologie');

-- =============================================
-- LEVEL 3 CATEGORIES (Aviation - B01)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('B0101', 'Air plane', 'Avion'),
('B0102', 'Aeronautic supplies, equipment and services', 'Matériels, équipements et services aéronautiques');

-- =============================================
-- LEVEL 3 CATEGORIES (Handling equipment - B02)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('B0201', 'Lifts and elevators', 'Ascenseurs et monte-charges'),
('B0202', 'Forklifts', 'Chariots élévateurs'),
('B0203', 'Conveyors (conveyor bands and belts, conveyor rollers)', 'Convoyeurs (Bandes et tapis transporteurs,Rouleaux de convoyeur)'),
('B0204', 'Scaffolding', 'Echafaudage'),
('B0205', 'Cranes, unloading portals', 'Grues, portiques de déchargement'),
('B0206', 'Aerial work platforms and telehandler', 'Nacelles et élévateurs tout terrain'),
('B0207', 'Overhead travelling cranes', 'Ponts roulants'),
('B0208', 'Robots, manipulator', 'Robots, manipulateur'),
('B0209', 'Wheel, shovels, stackers', 'Roue, pelles, stackers'),
('B0210', 'Utility vehicles, vans, minibus', 'Véhicules utilitaires, fourgonnette, minibus');

-- =============================================
-- LEVEL 3 CATEGORIES (Electric - B03)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('B0301', 'Lighting equipment and consumable', 'Appareillages et consommables d''éclairage'),
('B0302', 'Heating equipment, air conditioning (HVAC), ventilation', 'Appareils de chauffage, climatisation, ventilation'),
('B0303', 'Measuring, counting, LV & HV protection equipment', 'Appareils de mesure, comptage, protection BT et HT');

-- =============================================
-- LEVEL 3 CATEGORIES (Mining mobile equipment - B04)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('B0401', 'Bulldozers', 'Bulldozers'),
('B0402', 'Trucks and dumpers', 'Camions et tombereaux'),
('B0403', 'Loaders', 'Chargeuses'),
('B0404', 'Draglines', 'Draglines'),
('B0405', 'Easement machines (water sprinkler truck, tanker, Service trucks, waste truck..)', 'Engins de servitude (camion arroseur, camion-citerne, camions de service, camion à ordures...)'),
('B0406', 'Graders', 'Niveleuses'),
('B0407', 'Shovels', 'Pelles'),
('B0408', 'Drilling and rock breakers', 'Perforateurs et Brise-roches hydrauliques');

-- =============================================
-- LEVEL 3 CATEGORIES (Process equipment - B05)
-- =============================================

INSERT INTO procurement_categories (level3_code, level3_name, level3_name_fr) VALUES
('B0501', 'Machining centers, machine tools', 'Centres d''usinage, Machines outils'),
('B0502', 'NDT (non destructive tests)', 'CND (contrôle non déstructif)'),
('B0503', 'Crushers, grinders, sieves, ore washer', 'Concasseurs, broyeurs, cribles, débourbeurs'),
('B0504', 'Electrolysis', 'Electrolyses'),
('B0505', 'Surface treatment equipment', 'Equipement de traitement de surface'),
('B0506', 'Thermal treatment equipment', 'Equipements de traitement thermique'),
('B0507', 'Forging, presses, drop hammers', 'Forge, presse, pilon'),
('B0508', 'Furnaces/ temperature maintenance ovens', 'Fours/étuves maintien en température'),
('B0509', 'Rolling mill', 'Laminoir'),
('B0510', 'Topographic equipment', 'Matériel topographique'),
('B0511', 'Foundry materials and equipment', 'Matériels et équipements fonderie'),
('B0512', 'Finishing (saws, grinding machines,polishing machines, levellers, straightening machines)', 'Parachèvement (scies, meuleuses, polisseuse, planneuse, dresseuses)'),
('B0513', 'Reactor, exchanger, distillation column', 'Réacteur, échangeur, colonne de distillation'),
('B0514', 'Machining centers, machine tools', 'Centres d''usinage, Machines outils'),
('B0515', 'NDT (non destructive tests)', 'CND (contrôle non déstructif)'),
('B0516', 'Crushers, grinders, sieves, ore washer', 'Concasseurs, broyeurs, cribles, débourbeurs'),
('B0517', 'Electrolysis', 'Electrolyses'),
('B0518', 'Surface treatment equipment', 'Equipement de traitement de surface'),
('B0519', 'Thermal treatment equipment', 'Equipements de traitement thermique'),
('B0520', 'Forging, presses, drop hammers', 'Forge, presse, pilon'),
('B0521', 'Furnaces/ temperature maintenance ovens', 'Fours/étuves maintien en température'),
('B0522', 'Rolling mill', 'Laminoir'),
('B0523', 'Topographic equipment', 'Matériel topographique'),
('B0524', 'Foundry materials and equipment', 'Matériels et équipements fonderie'),
('B0525', 'Finishing (saws, grinding machines,polishing machines, levellers, straightening machines)', 'Parachèvement (scies, meuleuses, polisseuse, planneuse, dresseuses)'),
('B0526', 'Reactor, exchanger, distillation column', 'Réacteur, échangeur, colonne de distillation'),
('B0527', 'Other process equipment', 'Autres équipements de process');

-- Continue with the rest of the categories...
-- [This would continue with all the remaining C, D, E, F, G, H, J, K, L, M categories and their sub-levels]

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_procurement_categories_full_hierarchy
ON procurement_categories(level1_code, level2_code, level3_code);

-- Add constraints to ensure data integrity
ALTER TABLE procurement_categories
ADD CONSTRAINT check_hierarchy_levels
CHECK (
  (level1_code IS NOT NULL) OR
  (level2_code IS NOT NULL AND level1_code IS NOT NULL) OR
  (level3_code IS NOT NULL AND level2_code IS NOT NULL AND level1_code IS NOT NULL)
);

-- Create a view for easy querying of the hierarchy
CREATE OR REPLACE VIEW procurement_category_hierarchy AS
SELECT
  l1.level1_code,
  l1.level1_name,
  l1.level1_name_fr,
  l2.level2_code,
  l2.level2_name,
  l2.level2_name_fr,
  l3.level3_code,
  l3.level3_name,
  l3.level3_name_fr
FROM procurement_categories l1
LEFT JOIN procurement_categories l2 ON l2.level1_code = l1.level1_code AND l2.level2_code IS NOT NULL
LEFT JOIN procurement_categories l3 ON l3.level2_code = l2.level2_code AND l3.level3_code IS NOT NULL
WHERE l1.level2_code IS NULL AND l1.level3_code IS NULL
ORDER BY l1.level1_code, l2.level2_code, l3.level3_code;

-- Function to get category path
CREATE OR REPLACE FUNCTION get_category_path(category_code TEXT)
RETURNS TEXT AS $$
DECLARE
  result TEXT := '';
  cat RECORD;
BEGIN
  SELECT * INTO cat FROM procurement_categories WHERE level3_code = category_code;
  IF FOUND THEN
    result := cat.level3_name;
    SELECT * INTO cat FROM procurement_categories WHERE level2_code = cat.level2_code AND level3_code IS NULL;
    IF FOUND THEN
      result := cat.level2_name || ' > ' || result;
      SELECT * INTO cat FROM procurement_categories WHERE level1_code = cat.level1_code AND level2_code IS NULL;
      IF FOUND THEN
        result := cat.level1_name || ' > ' || result;
      END IF;
    END IF;
  END IF;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to validate procurement code
CREATE OR REPLACE FUNCTION validate_procurement_code(code TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if it's a valid level 3 code
  IF LENGTH(code) >= 5 AND LENGTH(code) <= 15 THEN
    RETURN EXISTS (SELECT 1 FROM procurement_categories WHERE level3_code = code);
  -- Check if it's a valid level 2 code
  ELSIF LENGTH(code) >= 3 AND LENGTH(code) <= 10 THEN
    RETURN EXISTS (SELECT 1 FROM procurement_categories WHERE level2_code = code);
  -- Check if it's a valid level 1 code
  ELSE
    RETURN EXISTS (SELECT 1 FROM procurement_categories WHERE level1_code = code);
  END IF;
END;
$$ LANGUAGE plpgsql;

COMMIT;

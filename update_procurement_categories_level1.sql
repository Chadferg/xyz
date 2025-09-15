-- Update procurement_categories level1_name with data from PDF
-- Retain essential columns and clear level2/level3 data

DO $$
BEGIN
    RAISE NOTICE 'Starting level1 procurement categories update...';
END $$;

-- First, clear all existing level2 and level3 data while keeping level1 structure
UPDATE procurement_categories
SET
    level2_code = NULL,
    level2_name = NULL,
    level2_name_fr = NULL,
    level3_code = NULL,
    level3_name = NULL,
    level3_name_fr = NULL
WHERE level2_code IS NOT NULL OR level3_code IS NOT NULL;

-- Update level1 names with the specific categories from the PDF
-- Each category will keep its existing level1_code (A, B, C, D, E, F, G, H, J, K, L, M)

-- Clear all existing level1 entries and insert fresh data
DELETE FROM procurement_categories WHERE level1_code IS NOT NULL;

-- Insert Level 1 categories from PDF data
INSERT INTO procurement_categories (
    level1_code, level1_name, is_active, display_order, created_at
) VALUES
-- Category A
('A', 'Aeronautic supplies, equipment and services', true, 1, NOW()),

-- Category B
('B', 'Utility vehicles, vans, minibus', true, 2, NOW()),

-- Category C
('C', 'Cables', true, 3, NOW()),

-- Category D
('D', 'LV equipment (cases, cabinets, accessories...)', true, 4, NOW()),

-- Category E
('E', 'HV and MV equipment (Transformers, Capacitors, disconnect switch.....)', true, 5, NOW()),

-- Category F
('F', 'Generator sets', true, 6, NOW()),

-- Category G
('G', 'Solar lighting systems', true, 7, NOW()),

-- Category H
('H', 'Bulldozers', true, 8, NOW()),

-- Category I
('I', 'Trucks and dumpers', true, 9, NOW()),

-- Category J
('J', 'Loaders', true, 10, NOW()),

-- Category K
('K', 'Draglines', true, 11, NOW()),

-- Category L
('L', 'Easement machines (water sprinkler truck, tanker, Service trucks, waste truck..)', true, 12, NOW()),

-- Category M
('M', 'Graders', true, 13, NOW()),

-- Category N
('N', 'Shovels', true, 14, NOW()),

-- Category O
('O', 'Drilling and rock breakers', true, 15, NOW()),

-- Category P
('P', 'Hydraulic pumps', true, 16, NOW()),

-- Category Q
('Q', 'Fittings, valves and accessories', true, 17, NOW()),

-- Category R
('R', 'Lifting, fastening, slings accessories', true, 18, NOW()),

-- Category S
('S', 'Tyres and solid tyres', true, 19, NOW()),

-- Category T
('T', 'Fire detection', true, 20, NOW()),

-- Category U
('U', 'Individual protection equipments', true, 21, NOW()),

-- Category V
('V', 'Air filters', true, 22, NOW()),

-- Category W
('W', 'Oil Filters', true, 23, NOW()),

-- Category X
('X', 'Cement', true, 24, NOW()),

-- Category Y
('Y', 'Concrete', true, 25, NOW()),

-- Category Z
('Z', 'Gravel', true, 26, NOW()),

-- Category AA
('AA', 'Bitumen', true, 27, NOW()),

-- Category BB
('BB', 'Brake pads', true, 28, NOW()),

-- Category CC
('CC', 'Fire protection', true, 29, NOW()),

-- Category DD
('DD', 'Metal sheets and irons', true, 30, NOW()),

-- Category EE
('EE', 'Pipes, Clamps', true, 31, NOW()),

-- Category FF
('FF', 'Oils and polymers of hardening', true, 32, NOW()),

-- Category GG
('GG', 'Oils and cutting soluble, peeling or wire-drawing', true, 33, NOW()),

-- Category HH
('HH', 'Motor oil for mobile machines', true, 34, NOW()),

-- Category II
('II', 'Lubricants of dieing, glass fabrics and mattresses and glass products', true, 35, NOW()),

-- Category JJ
('JJ', 'Hydraulic lubricants and products of greasing machine', true, 36, NOW()),

-- Category KK
('KK', 'Catering delivery (buffet), meal trays', true, 37, NOW()),

-- Category LL
('LL', 'Restauration collective, RIE', true, 38, NOW()),

-- Category MM
('MM', 'Long-term vehicle rentals', true, 39, NOW()),

-- Category NN
('NN', 'Cleaning of offices, premises', true, 40, NOW()),

-- Category OO
('OO', 'Computer Supplies and Consumable', true, 41, NOW()),

-- Category PP
('PP', 'Printing system (purchase, lease, spare parts)', true, 42, NOW()),

-- Category QQ
('QQ', 'Office supplies (paper, stationery supplies)', true, 43, NOW()),

-- Category RR
('RR', 'Office equipment and furniture', true, 44, NOW()),

-- Category SS
('SS', 'Accommodation equipment and furniture', true, 45, NOW()),

-- Category TT
('TT', 'Employee transport', true, 46, NOW()),

-- Category UU
('UU', 'Offices rents', true, 47, NOW()),

-- Category VV
('VV', 'Accomodation rental', true, 48, NOW()),

-- Category WW
('WW', 'Industrial buildings rent', true, 49, NOW()),

-- Category XX
('XX', 'Desktops or laptops', true, 50, NOW()),

-- Category YY
('YY', 'Screens and IT workstation accessories', true, 51, NOW()),

-- Category ZZ
('ZZ', 'Video surveillance, drones - purchase and services', true, 52, NOW()),

-- Category AAA
('AAA', 'Sea & freight forwarder (FCL or LCL)', true, 53, NOW()),

-- Category BBB
('BBB', 'Conventional sea freight (>15 tons, excluding containers)', true, 54, NOW()),

-- Category CCC
('CCC', 'Bulk sea freight (solid or liquid)', true, 55, NOW()),

-- Category DDD
('DDD', 'Other sea freight (exceptional...)', true, 56, NOW()),

-- Category EEE
('EEE', 'Light duty vehicle freight (< 3.5t)', true, 57, NOW()),

-- Category FFF
('FFF', 'Road transport of goods(tauliner type, tray, or pit)', true, 58, NOW()),

-- Category GGG
('GGG', 'Bulk solid or liquid road freight (bucket or tanks)', true, 59, NOW()),

-- Category HHH
('HHH', 'Dangerous transport (explosive type, "ADR" Agreement for the transport of dangerous goods by road)', true, 60, NOW()),

-- Category III
('III', 'Other road freight (exceptional, brooder, etc.)', true, 61, NOW()),

-- Category JJJ
('JJJ', 'Caretaking', true, 62, NOW()),

-- Category KKK
('KKK', 'Wastes management, collection and treatment (Standard industrial waste, Hazardous industrial waste, infectious risks wastes)', true, 63, NOW()),

-- Category LLL
('LLL', 'Sample analysis and preparation services', true, 64, NOW()),

-- Category MMM
('MMM', 'Work clothing: supply, maintenance', true, 65, NOW()),

-- Category NNN
('NNN', 'Insurance', true, 66, NOW()),

-- Category OOO
('OOO', 'Certification services', true, 67, NOW()),

-- Category PPP
('PPP', 'Architects', true, 68, NOW()),

-- Category QQQ
('QQQ', 'Offices of technical studies and engineering', true, 69, NOW()),

-- Category RRR
('RRR', 'Environmental research studies', true, 70, NOW()),

-- Category SSS
('SSS', 'Personnel training', true, 71, NOW()),

-- Category TTT
('TTT', 'Technical Assistance Recruitment', true, 72, NOW()),

-- Category UUU
('UUU', 'Air conditioning (HVAC) and heating services', true, 73, NOW()),

-- Category VVV
('VVV', 'Civil Engineering, roads and other networks, engineering structures, foundations, equipment', true, 74, NOW()),

-- Category WWW
('WWW', 'Structural building works', true, 75, NOW()),

-- Category XXX
('XXX', 'Infrastructure works (building, roads, roofs...)', true, 76, NOW()),

-- Category YYY
('YYY', 'Industrial doors', true, 77, NOW()),

-- Category ZZZ
('ZZZ', 'Industrial windows', true, 78, NOW()),

-- Category AAAA
('AAAA', 'Building finishing work', true, 79, NOW()),

-- Category BBBB
('BBBB', 'Infrastructure maintenance (building, roads, roofs...)', true, 80, NOW()),

-- Category CCCC
('CCCC', 'Boring/drilling', true, 81, NOW()),

-- Category DDDD
('DDDD', 'Firing', true, 82, NOW()),

-- Category EEEE
('EEEE', 'Dumpers and trucks maintenance', true, 83, NOW()),

-- Category FFFF
('FFFF', 'Easement machinery maintenance (water sprinkler truck, tanker, Service trucks, waste truck..)', true, 84, NOW()),

-- Category GGGG
('GGGG', 'Railway rolling stock maintenance', true, 85, NOW()),

-- Category HHHH
('HHHH', 'Shovels, bulls and draglines maintenance', true, 86, NOW()),

-- Category IIII
('IIII', 'Handling /lifting services', true, 87, NOW()),

-- Category JJJJ
('JJJJ', 'Road and tracks watering', true, 88, NOW()),

-- Category KKKK
('KKKK', 'Truck loading', true, 89, NOW()),

-- Category LLLL
('LLLL', 'Trucking', true, 90, NOW()),

-- Category MMMM
('MMMM', 'Mining subcontracting', true, 91, NOW()),

-- Category NNNN
('NNNN', 'Mine earthworks / ground levelling', true, 92, NOW());

-- Verification query
SELECT
    'Level1 categories update completed!' as status,
    COUNT(*) as total_level1_categories,
    COUNT(DISTINCT level1_code) as unique_level1_codes,
    MAX(display_order) as max_display_order
FROM procurement_categories;

COMMIT;

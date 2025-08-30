-- =====================================================
-- MOCK LOGISTICS DATA FOR SHIPMENTS TO GUINEA
-- From China, France, and South Africa
-- =====================================================

-- Insert sample vessels
INSERT INTO vessels (
    imo, mmsi, vessel_name, call_sign, vessel_type, vessel_class, flag_country,
    gross_tonnage, deadweight_tonnage, length_overall, beam, draught, built_year,
    latitude, longitude, speed_knots, course, heading, status, destination, eta,
    vesselfinder_id, last_position_update, is_active
) VALUES
-- Vessels from China
('IMO9876543', '412345678', 'Ocean Pioneer', 'CNA1234', 'Container Ship', 'Panamax', 'China',
 85000, 72000, 294.00, 32.20, 12.50, 2018,
 9.6457, -13.5764, 12.5, 180, 180, 'Under way using engine', 'Port of Conakry',
 '2025-09-15 08:00:00+00', 'VF123456', '2025-08-30 10:30:00+00', true),

('IMO9876544', '412345679', 'China Express', 'CNA5678', 'General Cargo Ship', 'Handysize', 'China',
 25000, 18000, 180.00, 28.00, 9.80, 2020,
 9.6457, -13.5764, 10.2, 225, 225, 'Under way using engine', 'Port of Conakry',
 '2025-09-18 14:00:00+00', 'VF123457', '2025-08-30 10:35:00+00', true),

-- Vessels from France
('IMO9876545', '227123456', 'Atlantic Trader', 'FRA9012', 'Ro-Ro Cargo Ship', 'ConRo', 'France',
 45000, 32000, 220.00, 30.00, 8.50, 2019,
 9.6457, -13.5764, 11.8, 90, 90, 'Under way using engine', 'Port of Conakry',
 '2025-09-20 12:00:00+00', 'VF123458', '2025-08-30 10:40:00+00', true),

('IMO9876546', '227123457', 'French Carrier', 'FRA3456', 'Multipurpose Vessel', 'Handymax', 'France',
 35000, 25000, 190.00, 26.50, 10.20, 2021,
 9.6457, -13.5764, 9.5, 45, 45, 'Under way using engine', 'Port of Conakry',
 '2025-09-22 16:00:00+00', 'VF123459', '2025-08-30 10:45:00+00', true),

-- Vessels from South Africa
('IMO9876547', '654321098', 'Cape Trader', 'ZAA7890', 'Feeder Vessel', 'Feedermax', 'South Africa',
 15000, 12000, 150.00, 24.00, 7.80, 2022,
 9.6457, -13.5764, 8.9, 315, 315, 'Under way using engine', 'Port of Conakry',
 '2025-09-25 10:00:00+00', 'VF123460', '2025-08-30 10:50:00+00', true);

-- Insert sample containers and breakbulk cargo
INSERT INTO containers (
    container_number, container_type, container_size, iso_code, tare_weight, max_payload,
    current_status, current_location, vessel_id, vessel_name,
    cargo_description, cargo_weight, cargo_value, cargo_currency,
    booking_reference, bill_of_lading, shipper_name, consignee_name,
    port_of_loading, port_of_discharge, final_destination,
    estimated_arrival, is_active
) VALUES
-- Containers from China
('COSU1234567', 'Dry Container', '40ft', '45G0', 3800.00, 26000.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876543'), 'Ocean Pioneer',
 'Electronics Equipment', 22000.00, 150000.00, 'USD',
 'BK-CN-001', 'BL-CN-001', 'Shanghai Electronics Co.', 'Guinea Trading Ltd.',
 'Shanghai Port', 'Port of Conakry', 'Conakry Warehouse A',
 '2025-09-15 08:00:00+00', true),

('COSU1234568', 'Dry Container', '20ft', '22G1', 2200.00, 21000.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876543'), 'Ocean Pioneer',
 'Medical Supplies', 18000.00, 85000.00, 'USD',
 'BK-CN-002', 'BL-CN-002', 'Beijing Medical Supply', 'Guinea Health Services',
 'Shanghai Port', 'Port of Conakry', 'Conakry Medical Center',
 '2025-09-15 08:00:00+00', true),

('COSU1234569', 'Reefer Container', '40ft', '45R0', 4200.00, 24000.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876544'), 'China Express',
 'Perishable Food Products', 20000.00, 45000.00, 'USD',
 'BK-CN-003', 'BL-CN-003', 'Guangzhou Food Export', 'Conakry Food Distributors',
 'Guangzhou Port', 'Port of Conakry', 'Conakry Central Market',
 '2025-09-18 14:00:00+00', true),

-- Breakbulk cargo from China (using container table but marking as breakbulk)
('BREAKBULK-001', 'Breakbulk Cargo', 'N/A', 'N/A', 0.00, 0.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876544'), 'China Express',
 'Heavy Machinery - Excavators (3 units)', 45000.00, 320000.00, 'USD',
 'BK-CN-004', 'BL-CN-004', 'Shanghai Construction Equipment', 'Guinea Mining Corp',
 'Shanghai Port', 'Port of Conakry', 'Kindia Mining Site',
 '2025-09-18 14:00:00+00', true),

-- Containers from France
('FRAU1234567', 'Dry Container', '40ft', '45G0', 3800.00, 26000.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876545'), 'Atlantic Trader',
 'Industrial Equipment', 24000.00, 180000.00, 'EUR',
 'BK-FR-001', 'BL-FR-001', 'Lyon Industrial', 'Guinea Manufacturing Ltd.',
 'Le Havre Port', 'Port of Conakry', 'Conakry Industrial Zone',
 '2025-09-20 12:00:00+00', true),

('FRAU1234568', 'Open Top Container', '20ft', '25G0', 2400.00, 20000.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876545'), 'Atlantic Trader',
 'Construction Materials', 19000.00, 35000.00, 'EUR',
 'BK-FR-002', 'BL-FR-002', 'Marseille Builders', 'Conakry Construction Co.',
 'Marseille Port', 'Port of Conakry', 'Conakry Construction Site',
 '2025-09-20 12:00:00+00', true),

('FRAU1234569', 'Flat Rack Container', '40ft', '45P0', 4500.00, 35000.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876546'), 'French Carrier',
 'Wind Turbine Components', 32000.00, 250000.00, 'EUR',
 'BK-FR-003', 'BL-FR-003', 'Nantes Renewable Energy', 'Guinea Energy Solutions',
 'Nantes Port', 'Port of Conakry', 'Conakry Wind Farm',
 '2025-09-22 16:00:00+00', true),

-- Breakbulk cargo from France
('BREAKBULK-002', 'Breakbulk Cargo', 'N/A', 'N/A', 0.00, 0.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876546'), 'French Carrier',
 'Prefabricated Building Sections', 65000.00, 180000.00, 'EUR',
 'BK-FR-004', 'BL-FR-004', 'Lyon Prefab Structures', 'Conakry Housing Development',
 'Le Havre Port', 'Port of Conakry', 'Conakry Housing Project',
 '2025-09-22 16:00:00+00', true),

-- Containers from South Africa
('ZARU1234567', 'Dry Container', '20ft', '22G1', 2200.00, 21000.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876547'), 'Cape Trader',
 'Agricultural Equipment', 19500.00, 42000.00, 'ZAR',
 'BK-ZA-001', 'BL-ZA-001', 'Johannesburg AgriTech', 'Guinea Agricultural Co.',
 'Durban Port', 'Port of Conakry', 'Conakry Agricultural Center',
 '2025-09-25 10:00:00+00', true),

('ZARU1234568', 'Tank Container', '20ft', '22T1', 2800.00, 18000.00,
 'IN_TRANSIT', 'At Sea', (SELECT id FROM vessels WHERE imo = 'IMO9876547'), 'Cape Trader',
 'Chemical Products', 16500.00, 75000.00, 'ZAR',
 'BK-ZA-002', 'BL-ZA-002', 'Cape Town Chemicals', 'Conakry Chemical Industries',
 'Durban Port', 'Port of Conakry', 'Conakry Industrial Complex',
 '2025-09-25 10:00:00+00', true);

-- Insert sample shipments to Guinea
INSERT INTO logistics_shipments (
    shipment_number, shipment_name, shipment_type,
    shipper_name, consignee_name, freight_forwarder,
    origin_port, destination_port,
    planned_departure_date, planned_arrival_date,
    total_value, currency, incoterms, payment_terms,
    shipment_status, priority_level, is_active
) VALUES
-- Shipments from China
('SH-CN-2025-001', 'Electronics Shipment to Guinea', 'IMPORT',
 'Shanghai Electronics Co.', 'Guinea Trading Ltd.', 'Global Logistics Inc.',
 'Shanghai Port', 'Port of Conakry',
 '2025-08-25', '2025-09-15',
 150000.00, 'USD', 'FOB', '30 Days',
 'IN_TRANSIT', 'HIGH', true),

('SH-CN-2025-002', 'Medical Supplies to Guinea', 'IMPORT',
 'Beijing Medical Supply', 'Guinea Health Services', 'MediFreight Solutions',
 'Shanghai Port', 'Port of Conakry',
 '2025-08-25', '2025-09-15',
 85000.00, 'USD', 'CIF', '45 Days',
 'IN_TRANSIT', 'URGENT', true),

('SH-CN-2025-003', 'Food Products to Guinea', 'IMPORT',
 'Guangzhou Food Export', 'Conakry Food Distributors', 'FreshCargo Logistics',
 'Guangzhou Port', 'Port of Conakry',
 '2025-08-28', '2025-09-18',
 45000.00, 'USD', 'CIF', '30 Days',
 'IN_TRANSIT', 'NORMAL', true),

('SH-CN-2025-004', 'Heavy Machinery to Guinea', 'IMPORT',
 'Shanghai Construction Equipment', 'Guinea Mining Corp', 'HeavyLift International',
 'Shanghai Port', 'Port of Conakry',
 '2025-08-28', '2025-09-18',
 320000.00, 'USD', 'FOB', '60 Days',
 'IN_TRANSIT', 'HIGH', true),

-- Shipments from France
('SH-FR-2025-001', 'Industrial Equipment to Guinea', 'IMPORT',
 'Lyon Industrial', 'Guinea Manufacturing Ltd.', 'EuroLogistics SARL',
 'Le Havre Port', 'Port of Conakry',
 '2025-09-01', '2025-09-20',
 180000.00, 'EUR', 'CIF', '45 Days',
 'IN_TRANSIT', 'NORMAL', true),

('SH-FR-2025-002', 'Construction Materials to Guinea', 'IMPORT',
 'Marseille Builders', 'Conakry Construction Co.', 'FranceBuild Logistics',
 'Marseille Port', 'Port of Conakry',
 '2025-09-01', '2025-09-20',
 35000.00, 'EUR', 'FOB', '30 Days',
 'IN_TRANSIT', 'NORMAL', true),

('SH-FR-2025-003', 'Wind Turbine Components to Guinea', 'IMPORT',
 'Nantes Renewable Energy', 'Guinea Energy Solutions', 'GreenTech Logistics',
 'Nantes Port', 'Port of Conakry',
 '2025-09-03', '2025-09-22',
 250000.00, 'EUR', 'CIF', '60 Days',
 'IN_TRANSIT', 'HIGH', true),

('SH-FR-2025-004', 'Building Sections to Guinea', 'IMPORT',
 'Lyon Prefab Structures', 'Conakry Housing Development', 'HabitatLogistics',
 'Le Havre Port', 'Port of Conakry',
 '2025-09-03', '2025-09-22',
 180000.00, 'EUR', 'FOB', '45 Days',
 'IN_TRANSIT', 'NORMAL', true),

-- Shipments from South Africa
('SH-ZA-2025-001', 'Agricultural Equipment to Guinea', 'IMPORT',
 'Johannesburg AgriTech', 'Guinea Agricultural Co.', 'AfricaLogistics Pty Ltd',
 'Durban Port', 'Port of Conakry',
 '2025-09-05', '2025-09-25',
 42000.00, 'ZAR', 'CIF', '30 Days',
 'IN_TRANSIT', 'NORMAL', true),

('SH-ZA-2025-002', 'Chemical Products to Guinea', 'IMPORT',
 'Cape Town Chemicals', 'Conakry Chemical Industries', 'ChemLogistics Africa',
 'Durban Port', 'Port of Conakry',
 '2025-09-05', '2025-09-25',
 75000.00, 'ZAR', 'FOB', '45 Days',
 'IN_TRANSIT', 'NORMAL', true);

-- Link shipments to containers
INSERT INTO shipment_containers (shipment_id, container_id, sequence_number) VALUES
-- China shipments
((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-CN-2025-001'),
 (SELECT id FROM containers WHERE container_number = 'COSU1234567'), 1),

((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-CN-2025-002'),
 (SELECT id FROM containers WHERE container_number = 'COSU1234568'), 1),

((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-CN-2025-003'),
 (SELECT id FROM containers WHERE container_number = 'COSU1234569'), 1),

((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-CN-2025-004'),
 (SELECT id FROM containers WHERE container_number = 'BREAKBULK-001'), 1),

-- France shipments
((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-FR-2025-001'),
 (SELECT id FROM containers WHERE container_number = 'FRAU1234567'), 1),

((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-FR-2025-002'),
 (SELECT id FROM containers WHERE container_number = 'FRAU1234568'), 1),

((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-FR-2025-003'),
 (SELECT id FROM containers WHERE container_number = 'FRAU1234569'), 1),

((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-FR-2025-004'),
 (SELECT id FROM containers WHERE container_number = 'BREAKBULK-002'), 1),

-- South Africa shipments
((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-ZA-2025-001'),
 (SELECT id FROM containers WHERE container_number = 'ZARU1234567'), 1),

((SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-ZA-2025-002'),
 (SELECT id FROM containers WHERE container_number = 'ZARU1234568'), 1);

-- Insert sample tracking events
INSERT INTO tracking_events (
    event_type, event_category, vessel_id, container_id,
    event_timestamp, event_description, event_location,
    latitude, longitude, status_code, status_description,
    port_code, port_name, data_source
) VALUES
-- Vessel tracking events
('VESSEL_POSITION', 'VESSEL', (SELECT id FROM vessels WHERE imo = 'IMO9876543'), NULL,
 '2025-08-30 08:00:00+00', 'Vessel departed Shanghai Port', 'Shanghai Port',
 31.230416, 121.473701, 'DEPARTED', 'Departed from origin port',
 'CNSHG', 'Shanghai', 'MANUAL'),

('VESSEL_POSITION', 'VESSEL', (SELECT id FROM vessels WHERE imo = 'IMO9876543'), NULL,
 '2025-08-30 15:30:00+00', 'Vessel at sea, position update', 'South China Sea',
 15.870032, 108.327580, 'IN_TRANSIT', 'In transit to destination',
 NULL, NULL, 'VESSELFINDER'),

('VESSEL_POSITION', 'VESSEL', (SELECT id FROM vessels WHERE imo = 'IMO9876545'), NULL,
 '2025-08-30 10:00:00+00', 'Vessel departed Le Havre Port', 'Le Havre Port',
 49.494370, 0.107929, 'DEPARTED', 'Departed from origin port',
 'FRLEH', 'Le Havre', 'MANUAL'),

-- Container tracking events
('CONTAINER_STATUS', 'CONTAINER', NULL, (SELECT id FROM containers WHERE container_number = 'COSU1234567'),
 '2025-08-30 08:00:00+00', 'Container loaded onto vessel', 'Shanghai Port',
 31.230416, 121.473701, 'LOADED', 'Container loaded for shipment',
 'CNSHG', 'Shanghai', 'MANUAL'),

('CONTAINER_STATUS', 'CONTAINER', NULL, (SELECT id FROM containers WHERE container_number = 'FRAU1234567'),
 '2025-08-30 10:00:00+00', 'Container loaded onto vessel', 'Le Havre Port',
 49.494370, 0.107929, 'LOADED', 'Container loaded for shipment',
 'FRLEH', 'Le Havre', 'MANUAL');

-- Insert sample alerts
INSERT INTO logistics_alerts (
    alert_type, severity, shipment_id, vessel_id,
    alert_title, alert_description, alert_timestamp,
    status, action_required, action_description
) VALUES
('DELAY', 'MEDIUM', (SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-CN-2025-003'),
 (SELECT id FROM vessels WHERE imo = 'IMO9876544'),
 'Potential Weather Delay', 'Tropical storm expected in shipping lane, possible 12-hour delay',
 '2025-08-30 12:00:00+00', 'ACTIVE', true,
 'Monitor weather conditions and adjust ETA if necessary'),

('ROUTE_CHANGE', 'LOW', (SELECT id FROM logistics_shipments WHERE shipment_number = 'SH-FR-2025-001'),
 (SELECT id FROM vessels WHERE imo = 'IMO9876545'),
 'Route Optimization', 'Vessel taking optimized route via Cape Verde for fuel efficiency',
 '2025-08-30 11:00:00+00', 'ACTIVE', false,
 'No action required, improved ETA expected');

-- Insert Guinea ports
INSERT INTO ports (port_code, port_name, country_code, country_name, latitude, longitude, time_zone, is_active) VALUES
('GNCKY', 'Port of Conakry', 'GN', 'Guinea', 9.535000, -13.650000, 'Africa/Conakry', true),
('GNKND', 'Port of Kamsar', 'GN', 'Guinea', 10.650000, -14.200000, 'Africa/Conakry', true)
ON CONFLICT (port_code) DO NOTHING;

-- Update vessel destinations to use proper port codes
UPDATE vessels 
SET destination = 'GNCKY' 
WHERE destination = 'Port of Conakry';

-- Update container destinations to use proper port codes
UPDATE containers 
SET port_of_discharge = 'GNCKY', final_destination = 'Conakry, Guinea'
WHERE port_of_discharge = 'Port of Conakry';

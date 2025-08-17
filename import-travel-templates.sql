-- Import travel templates from CSV data with conflict handling
DELETE FROM travel_templates WHERE id IN (
  '411ba704-39ac-4f16-8508-3e79a1acda9c',
  '7a2dd335-b370-46c9-b3ad-19807ac2f053',
  'ccae304d-81bd-4888-8be4-2cfa0f9b8da8'
);

-- Insert or update templates
INSERT INTO travel_templates (
  id, name, purpose, destination, travelers, transport_mode, 
  accommodation, special_requirements, citizenship, security_clearance,
  frequent_traveler, frequent_flyer_numbers, project_site, health_check_required,
  health_check_passed, visa_required, visa_check_completed, departure_location, arrival_location, 
  route_preferences, flight_segments, has_return_leg, return_segments
) VALUES 
(
  '411ba704-39ac-4f16-8508-3e79a1acda9c',
  'Business Class - International',
  'client-meeting',
  'London',
  ARRAY['John Doe'],
  'international',
  '5-star hotel',
  'Requires halal food options',
  'South African',
  'Level 2',
  true,  -- health_check_required
  true,  -- health_check_passed
  true,
  ARRAY['SA123456'],
  'London Bridge Project',
  true,
  true,
  'Johannesburg',
  'London Heathrow',
  ARRAY['safe-air-route-123'],
  '[{
    "departureLocation": "JNB",
    "arrivalLocation": "LHR",
    "departureDate": "2025-09-01",
    "airline": "British Airways",
    "class": "business"
  }]',
  true,
  '[{
    "departureLocation": "LHR",
    "arrivalLocation": "JNB",
    "departureDate": "2025-09-08",
    "airline": "British Airways",
    "class": "business"
  }]'
),
(
  '7a2dd335-b370-46c9-b3ad-19807ac2f053',
  'Heavy Equipment Transport',
  'equipment-delivery',
  'Site Alpha',
  ARRAY['Operator 1', 'Operator 2'],
  'project-specific',
  'On-site cabins',
  'Requires oversize load permits',
  'South African',
  'Level 1',
  false, -- health_check_required
  false, -- health_check_passed
  false,
  ARRAY[]::text[],
  'Site Alpha',
  false,
  false,
  'Johannesburg Depot',
  'Site Alpha Yard',
  ARRAY['heavy-haul-route'],
  '[]',
  false,
  '[]'
),
(
  'ccae304d-81bd-4888-8be4-2cfa0f9b8da8',
  'Multi-Site Inspection',
  'site-inspection',
  'Multiple Locations',
  ARRAY['Project Manager'],
  'domestic',
  'Company lodgings',
  'Daily safety briefings required',
  'South African',
  'Level 3',
  true,  -- health_check_required
  true,  -- health_check_passed
  true,
  ARRAY['FLYSA123'],
  'National Projects',
  false,
  false,
  'HQ',
  'Regional Sites',
  ARRAY['secured-route-456'],
  '[{
    "departureLocation": "JNB",
    "arrivalLocation": "CPT",
    "departureDate": "2025-09-01",
    "airline": "SAA",
    "class": "business"
  }]',
  true,
  '[{
    "departureLocation": "CPT",
    "arrivalLocation": "JNB",
    "departureDate": "2025-09-05",
    "airline": "SAA",
    "class": "business"
  }]'
);

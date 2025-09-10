-- Mock Data for Flight Booking Integration Testing
-- This script populates user_management table with mock travel document data
-- and sets up flight booking API configurations for testing

-- Insert mock users with complete travel document profiles
INSERT INTO public.user_management (
  email, first_name, last_name, display_name, full_name, title, phone, mobile,
  address, city, state_province, postal_code, country,
  date_of_birth, gender, nationality, residence_country, job_title,
  emergency_contact, passport_number, passport_expiry_date,
  passport_issue_date, passport_issuing_country, active
) VALUES
-- User 1: Valid South African passport with emergency contact
('john.smith@constructai.co.za', 'John', 'Smith', 'John Smith', NULL, 'Mr',
 '021 123 4567', '+27 71 234 5678',
 '123 Cape Road, Century City', 'Cape Town', 'Western Cape', '7441', 'South Africa',
 '1985-03-15'::date, 'male', 'South African', 'South Africa', 'Project Manager',
 '{"name": "Jane Smith", "relationship": "Wife", "phone": "+27 82 345 6789", "email": "jane.smith@gmail.com"}',
 'A123456789', '2027-12-31'::date, '2022-01-15'::date, 'South Africa', TRUE),

-- User 2: Passport expiring soon (warning test)
('sarah.johnson@constructai.co.za', 'Sarah', 'Johnson', 'Sarah Johnson', NULL, 'Ms',
 '021 987 6543', '+27 76 543 2109',
 '456 St. George Street, Sea Point', 'Cape Town', 'Western Cape', '8001', 'South Africa',
 '1990-07-22'::date, 'female', 'South African', 'South Africa', 'Senior Engineer',
 '{"name": "Michael Johnson", "relationship": "Husband", "phone": "+27 83 456 7890", "email": "michael.j@@gmail.com"}',
 'B987654321', '2024-11-15'::date, '2019-11-15'::date, 'South Africa', TRUE),

-- User 3: British passport holder (visa-free UK test)
('david.wilson@constructai.co.uk', 'David', 'Wilson', 'David Wilson', NULL, 'Mr',
 '020 7946 0123', '+44 7700 900123',
 '78 Oxford Street, London', 'London', 'England', 'W1A 1AB', 'United Kingdom',
 '1982-11-08'::date, 'male', 'British', 'United Kingdom', 'IT Director',
 '{"name": "Sarah Wilson", "relationship": "Partner", "phone": "+44 7700 900124", "email": "sarah.wilson@outlook.com"}',
 'P123456789', '2028-05-10'::date, '2023-05-10'::date, 'United Kingdom', TRUE),

-- User 4: Expired passport (blocking validation test)
('fatima.khan@constructai.co.za', 'Fatima', 'Khan', 'Fatima Khan', NULL, 'Mrs',
 '011 555 9123', '+27 62 123 4567',
 '89 Bedford Street, Houghton', 'Johannesburg', 'Gauteng', '2198', 'South Africa',
 '1975-12-03'::date, 'female', 'South African', 'South Africa', 'Financial Manager',
 '{"name": "Ahmed Khan", "relationship": "Husband", "phone": "+27 84 789 0123", "email": "ahmed.khan@gmail.com"}',
 'Z987654321', '2023-06-01'::date, '2018-06-01'::date, 'South Africa', TRUE),

-- User 5: UAE resident (visa on arrival test)
('ahmed.al-fayed@constructai.ae', 'Ahmed', 'Al-Fayed', 'Ahmed Al-Fayed', NULL, 'Mr',
 '+971 4 123 4567', '+971 50 987 6543',
 'Al Makhtoum Hospital Road, Deira', 'Dubai', NULL, NULL, 'United Arab Emirates',
 '1988-04-20'::date, 'male', 'Emirati', 'United Arab Emirates', 'Regional Director',
 '{"name": "Fatima Al-Fayed", "relationship": "Wife", "phone": "+971 55 876 5432", "email": "fatima.al-fayed@gmail.com"}',
 'E123456789', '2029-09-15'::date, '2024-09-15'::date, 'United Arab Emirates', TRUE),

-- User 6: No passport (alternative documents test)
('mihai.popescu@constructai.ro', 'Mihai', 'Popescu', 'Mihai Popescu', NULL, 'Dr',
 '+40 21 345 6789', '+40 725 876 543',
 'Strada Victoriei 10, Sector 1', 'Bucharest', NULL, '010049', 'Romania',
 '1979-06-14'::date, 'male', 'Romanian', 'Romania', 'Technical Director',
 '{"name": "Elena Popescu", "relationship": "Wife", "phone": "+40 726 543 210", "email": "elena.popescu@gmail.com"}',
 NULL, NULL, NULL, NULL, TRUE),

-- User 7: Frequent traveler with multiple documents
('anna.svensson@constructai.se', 'Anna', 'Svensson', 'Anna Svensson', NULL, 'Ms',
 '+46 8 555 0123', '+46 70 234 5678',
 'Drottninggatan 15, Stockholm', 'Stockholm', NULL, '111 51', 'Sweden',
 '1984-09-25'::date, 'female', 'Swedish', 'Sweden', 'Marketing Director',
 '{"name": "Erik Svensson", "relationship": "Partner", "phone": "+46 70 345 6789", "email": "erik.svensson@gmail.com"}',
 'SW12345678', '2026-03-20'::date, '2021-03-20'::date, 'Sweden', TRUE)
ON CONFLICT (email) DO NOTHING;

-- Update some users with additional travel document details
-- Using the original schema's JSONB fields with safer updates
UPDATE public.user_management
SET
  medical_info = '{
    "allergies": ["Penicillin", "Shellfish"],
    "medications": ["Blood pressure medication"],
    "conditions": [],
    "special_assistance": "Wheelchair assistance required for long flights"
  }'::jsonb,
  dietary_restrictions = '{"Vegetarian", "Gluten-free"}',
  special_assistance = 'Wheelchair assistance required for long flights',
  -- Merge travel preferences into existing user_preferences JSONB
  user_preferences = COALESCE(user_preferences, '{}'::jsonb) ||
    '{
      "travel": {
        "seat_preference": "window",
        "dietary_restrictions": ["Vegetarian", "Gluten-free"],
        "special_requests": "Extra legroom and early boarding"
      }
    }'::jsonb,
  visa_requirements = '[
    {"country": "US", "type": "B-1", "expiry": "2025-08-15", "notes": "Business visa"},
    {"country": "JP", "type": "Business", "expiry": "2026-02-20", "notes": "Japan business visitor"}
  ]'::jsonb,
  frequent_flyer_programs = '[
    {"airline": "South African Airways", "program": "Voyager", "number": "YY1234567890", "status": "Platinum"},
    {"airline": "British Airways", "program": "Executive Club", "number": "BB0987654321", "status": "Silver"}
  ]'::jsonb,
  updated_at = NOW()
WHERE email = 'john.smith@constructai.co.za';

-- Update user 5 with UAE-specific preferences
UPDATE public.user_management
SET
  medical_info = '{}',
  dietary_restrictions = '["Halal"]',
  special_assistance = '',
  user_preferences = '{
    "seat_preference": "aisle",
    "special_requests": "Extended prayer room access",
    "language_preference": "Arabic"
  }'::jsonb,
  frequent_flyer_programs = '[
    {"airline": "Emirates", "program": "Skywards", "number": "EK5678901234", "status": "Gold"}
  ]'::jsonb,
  alternative_travel_docs = '[
    {"type": "residence_visa", "number": "RES456123", "issuing_country": "UAE", "expiry_date": "2027-06-30", "description": "UAE residence visa"}
  ]'::jsonb,
  updated_at = NOW()
WHERE email = 'ahmed.al-fayed@constructai.ae';

-- Update user 6 with alternative documents (Romanian passport holder)
UPDATE public.user_management
SET
  alternative_travel_docs = '[
    {"type": "identity_card", "number": "RO123456789", "issuing_country": "Romania", "expiry_date": "2029-06-14", "description": "Romanian national identity card"},
    {"type": "schengen_visa", "number": "SCHEN789456", "issuing_country": "Germany", "expiry_date": "2025-12-31", "description": "Schengen area multiple entry visa"}
  ]'::jsonb,
  medical_info = '{
    "allergies": [],
    "medications": [],
    "conditions": [],
    "special_assistance": ""
  }',
  user_preferences = '{
    "seat_preference": "window",
    "dietary_restrictions": ["Kosher"],
    "special_requests": "Kosher meals and Friday evening considerations"
  }'::jsonb,
  updated_at = NOW()
WHERE email = 'mihai.popescu@constructai.ro';

-- Update user 7 with comprehensive frequent flyer details
UPDATE public.user_management
SET
  frequent_flyer_programs = '[
    {"airline": "SAS", "program": "EuroBonus", "number": "SAS0123456789", "status": "Gold"},
    {"airline": "United", "program": "MileagePlus", "number": "UA0987654321", "status": "Premier Silver"},
    {"airline": "Lufthansa", "program": "Miles & More", "number": "LH5678901234", "status": "Frequent Traveller"}
  ]'::jsonb,
  medical_info = '{
    "allergies": ["Latex"],
    "medications": [],
    "conditions": [],
    "special_assistance": ""
  }',
  dietary_restrictions = '["Lactose-free"]',
  user_preferences = '{
    "seat_preference": "isle",
    "dietary_restrictions": ["Lactose-free"],
    "special_requests": "No latex contact, extra pillows and blankets for long flights"
  }'::jsonb,
  updated_at = NOW()
WHERE email = 'anna.svensson@constructai.se';

-- Now update the full_name field for all users (this is handled by trigger)
UPDATE public.user_management
SET full_name = (first_name || ' ' || last_name)::text
WHERE full_name IS NULL AND first_name IS NOT NULL AND last_name IS NOT NULL;

-- Insert mock external API configurations for flight booking
INSERT INTO public.external_apis (
  api_name, api_type, endpoint_url, api_key, is_active,
  description, rate_limit, timeout_seconds, retry_count,
  authentication_type, headers_config, response_format
) VALUES
-- Amadeus Travel API (highest priority)
('Amadeus Travel API', 'Amadeus Travel API', 'https://test.api.amadeus.com/v2',
 'MOCK_AMADEUS_API_KEY_123456789', TRUE,
 'Official Amadeus flight booking API with comprehensive coverage',
 '{"requests_per_minute": 20, "requests_per_hour": 1200}', 30, 3,
 'Bearer Token', '{"Authorization": "Bearer {api_key}"}', '{"format": "json", "version": "v2"}'),

-- Sabre Travel API
('Sabre GDS', 'Sabre Travel API', 'https://api.cert.sabre.com/v3.1.0',
 'MOCK_SABRE_API_KEY_987654321', TRUE,
 'Sabre Global Distribution System for enterprise flight bookings',
 '{"requests_per_minute": 15, "requests_per_hour": 1000}', 45, 3,
 'Basic Auth', '{"Authorization": "Basic {api_key}", "Content-Type": "application/json"}', '{"format": "json"}'),

-- Google Flights API
('Google Flights', 'Google Flights API', 'https://travel.googleapis.com/v1/flights:search',
 'MOCK_GOOGLE_API_KEY_ABCD1234EFGH', TRUE,
 'Google Flights API for consumer flight search and booking',
 '{"requests_per_minute": 60, "requests_per_hour": 2000}', 20, 2,
 'API Key', '{"X-Goog-Api-Key": "{api_key}", "X-Goog-FieldMask": "*"}', '{"format": "json"}'),

-- Expedia Flight API
('Expedia Flights', 'Expedia Travel API', 'https://flight.expedia.booking.com/v3',
 'MOCK_EXPEDIA_API_KEY_567890123', FALSE, -- Disabled for now
 'Expedia flight booking API with hotel integration',
 '{"requests_per_minute": 30, "requests_per_hour": 1500}', 25, 2,
 'HMAC-SHA256', '{"X-Expedia-API-Key": "{api_key}", "X-Timestamp": "{timestamp}"}', '{"format": "json", "version": "v3"}'),

-- Custom Flight API
('Internal Booking System', 'Custom Flight API', 'https://internal.constructai.com/api/flights',
 'MOCK_INTERNAL_API_KEY_QWERTY789', FALSE, -- Disabled for demo
 'Internal flight booking system for corporate travel',
 '{"requests_per_minute": 10, "requests_per_hour": 500}', 60, 5,
 'JWT', '{"Authorization": "JWT {jwt_token}"}', '{"format": "json"}'),

-- Booking.com Flights
('Booking.com Flights', 'Booking.com API', 'https://distribution-xml.booking.com/v3',
 'MOCK_BOOKING_API_KEY_456789ABCDE', TRUE,
 'Booking.com flight booking API with competitive rates',
 '{"requests_per_minute": 40, "requests_per_hour": 2000}', 25, 2,
 'Digest Auth', '{"API-Key": "{api_key}", "Content-Type": "application/xml"}', '{"format": "xml", "version": "v3"}'),

-- Microsoft Travel Booking
('Microsoft Travel', 'Microsoft Travel Booking API', 'https://api.cognitive.microsofttranslator.com/sts/v1.0',
 'MOCK_MICROSOFT_API_KEY_123ABC456DEF', FALSE, -- Disabled for now
 'Microsoft Travel Booking API with AI assistance',
 '{"requests_per_minute": 50, "requests_per_hour": 3000}', 30, 3,
 'Azure AD', '{"Authorization": "Bearer {access_token}", "Ocp-Apim-Subscription-Key": "{api_key}"}', '{"format": "json"}'),

-- External Booking Service
('Global Travel Solutions', 'External Booking API', 'https://api.globaltravel.com/v2/flights',
 'MOCK_GLOBAL_TRAVEL_API_KEY_ZYX987654321', TRUE,
 'Third-party travel booking service with worldwide coverage',
 '{"requests_per_minute": 25, "requests_per_hour": 1500}', 35, 3,
 'API Key + Signature', '{"X-API-Key": "{api_key}", "X-Signature": "{signature}"}', '{"format": "json", "version": "v2"}')
ON CONFLICT (api_name, api_type) DO NOTHING;

-- Verify the data insertion
SELECT
  COUNT(*) as mock_users_added
FROM public.user_management
WHERE email LIKE '%@constructai.%';

SELECT
  COUNT(*) as mock_apis_added
FROM public.external_apis
WHERE api_name LIKE '%MOCK%';

-- Show sample of the inserted data
SELECT
  full_name,
  passport_number,
  passport_expiry_date,
  passport_issuing_country,
  nationality
FROM public.user_management
WHERE passport_number IS NOT NULL
ORDER BY passport_expiry_date;

SELECT
  api_name,
  api_type,
  is_active
FROM public.external_apis
WHERE api_name LIKE '%MOCK%'
ORDER BY is_active DESC, api_name;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✓ Mock travel data insertion completed successfully!';
  RAISE NOTICE '✓ Created % mock user profiles with travel documents', (
    SELECT COUNT(*) FROM public.user_management WHERE passport_number IS NOT NULL
  );
  RAISE NOTICE '✓ Added % flight booking API configurations', (
    SELECT COUNT(*) FROM public.external_apis WHERE api_name LIKE '%MOCK%'
  );
END $$;

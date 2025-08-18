const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

// Create Supabase client
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration');
  console.log('Please ensure you have REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in your .env file');
  process.exit(1);
}

console.log('🚀 Connecting to Supabase...');
const supabase = createClient(supabaseUrl, supabaseKey);

async function populateTestData() {
  try {
    console.log('📝 Populating travel test data...');
    
    // Insert travel requests using direct API calls with null user_id to bypass RLS
    console.log('✈️ Inserting travel requests...');
    
    const travelRequests = [
      {
        id: '11111111-1111-1111-1111-111111111111',
        user_id: null, // null to bypass RLS for dev mode
        purpose: 'site-inspection',
        destination: 'Cape Town Construction Site',
        start_date: '2025-09-15',
        end_date: '2025-09-18',
        travelers: ['Development User', 'Site Engineer'],
        transport_mode: 'domestic',
        domestic_transport: 'rental_vehicle',
        accommodation: 'Protea Hotel Sea Point',
        special_requirements: 'Security escort required for site access',
        citizenship: 'South African',
        security_clearance: 'Basic',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789'],
        project_site: 'Development Site',
        status: 'approved'
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        user_id: null, // null to bypass RLS for dev mode
        purpose: 'client-meeting',
        destination: 'Durban Corporate Office',
        start_date: '2025-10-05',
        end_date: '2025-10-06',
        travelers: ['Development User'],
        transport_mode: 'domestic',
        domestic_transport: 'regional_flight',
        accommodation: 'Hilton Durban',
        special_requirements: 'Early morning meeting, need airport pickup',
        citizenship: 'South African',
        security_clearance: 'Basic',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789'],
        project_site: 'Development Site',
        status: 'pending'
      },
      {
        id: '33333333-3333-3333-3333-333333333333',
        user_id: null, // null to bypass RLS for dev mode
        purpose: 'conference',
        destination: 'London, UK - Construction Expo',
        start_date: '2025-11-12',
        end_date: '2025-11-16',
        travelers: ['Development User'],
        transport_mode: 'international',
        international_transport: 'flight',
        accommodation: 'Premier Inn London County Hall',
        special_requirements: 'Visa and health documentation required',
        citizenship: 'South African',
        security_clearance: 'Basic',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789', 'BA987654321'],
        project_site: 'Development Site',
        visa_required: true,
        visa_check_completed: true,
        health_check_required: true,
        health_check_passed: true,
        status: 'approved'
      },
      {
        id: '44444444-4444-4444-4444-444444444444',
        user_id: null, // null to bypass RLS for dev mode
        purpose: 'equipment-delivery',
        destination: 'Remote Mining Site - Northern Cape',
        start_date: '2025-08-25',
        end_date: '2025-08-27',
        travelers: ['Development User', 'Equipment Specialist'],
        transport_mode: 'project-specific',
        project_transport: 'charter_flight',
        accommodation: 'On-site accommodation',
        special_requirements: 'Heavy equipment transport, security clearance required',
        citizenship: 'South African',
        security_clearance: 'Basic',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789'],
        project_site: 'Development Site',
        health_check_required: true,
        health_check_passed: true,
        status: 'pending'
      },
      {
        id: '55555555-5555-5555-5555-555555555555',
        user_id: null, // null to bypass RLS for dev mode
        purpose: 'training',
        destination: 'Pretoria Training Center',
        start_date: '2025-08-30',
        end_date: '2025-09-01',
        travelers: ['Development User'],
        transport_mode: 'domestic',
        domestic_transport: 'rental_vehicle',
        accommodation: 'Guest House Accommodation',
        special_requirements: 'Training course on new construction techniques',
        citizenship: 'South African',
        security_clearance: 'Basic',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789'],
        project_site: 'Development Site',
        status: 'rejected'
      }
    ];

    const { error: requestsError } = await supabase
      .from('travel_requests')
      .upsert(travelRequests, { onConflict: 'id' });

    if (requestsError) {
      console.warn('⚠️ Travel requests error:', requestsError.message);
    } else {
      console.log('✅ Travel requests inserted successfully');
    }

    // Insert travel templates
    console.log('📋 Inserting travel templates...');
    
    const templates = [
      {
        id: 'aaaa1111-aaaa-1111-aaaa-111111111111',
        user_id: null, // null to bypass RLS for dev mode
        name: 'Standard Site Inspection Template',
        purpose: 'site-inspection',
        destination: 'Cape Town Construction Site',
        travelers: ['Development User', 'Site Engineer'],
        transport_mode: 'domestic',
        domestic_transport: 'regional_flight',
        accommodation: 'Protea Hotel Sea Point',
        special_requirements: 'Security escort required for site access, early morning inspection',
        citizenship: 'South African',
        security_clearance: 'Basic',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789'],
        project_site: 'Development Site',
        route_preferences: ['air-001', 'eq-003'],
        flight_segments: [
          {
            id: 1,
            type: "outbound",
            departureLocation: "Johannesburg (JNB)",
            arrivalLocation: "Cape Town (CPT)",
            departureDate: "2025-09-15",
            departureTime: "06:30",
            arrivalDate: "2025-09-15",
            arrivalTime: "08:45",
            airline: "South African Airways",
            flightNumber: "SA324",
            frequentFlyerNumber: "AA123456789",
            class: "economy",
            isDomestic: true,
            notes: "Early morning flight for site inspection"
          }
        ],
        has_return_leg: true,
        return_segments: [
          {
            id: 1,
            type: "return",
            departureLocation: "Cape Town (CPT)",
            arrivalLocation: "Johannesburg (JNB)",
            departureDate: "2025-09-18",
            departureTime: "18:30",
            arrivalDate: "2025-09-18",
            arrivalTime: "20:45",
            airline: "South African Airways",
            flightNumber: "SA347",
            frequentFlyerNumber: "AA123456789",
            class: "economy",
            isDomestic: true,
            notes: "Return after site inspection completion"
          }
        ]
      },
      {
        id: 'bbbb2222-bbbb-2222-bbbb-222222222222',
        user_id: null, // null to bypass RLS for dev mode
        name: 'International Business Trip Template',
        purpose: 'client-meeting',
        destination: 'London, UK',
        travelers: ['Development User'],
        transport_mode: 'international',
        international_transport: 'flight',
        accommodation: 'Premier Inn London County Hall',
        special_requirements: 'Visa and health documentation required, business class for long-haul',
        citizenship: 'South African',
        security_clearance: 'Basic',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789', 'BA987654321'],
        project_site: 'Development Site',
        visa_required: true,
        visa_check_completed: true,
        health_check_required: true,
        health_check_passed: true,
        route_preferences: ['air-001', 'haz-002'],
        flight_segments: [
          {
            id: 1,
            type: "outbound",
            departureLocation: "Johannesburg (JNB)",
            arrivalLocation: "London Heathrow (LHR)",
            departureDate: "2025-11-12",
            departureTime: "21:30",
            arrivalDate: "2025-11-13",
            arrivalTime: "06:45",
            airline: "British Airways",
            flightNumber: "BA054",
            frequentFlyerNumber: "BA987654321",
            class: "business",
            isDomestic: false,
            notes: "Overnight flight, business class for rest"
          }
        ],
        has_return_leg: true,
        return_segments: [
          {
            id: 1,
            type: "return",
            departureLocation: "London Heathrow (LHR)",
            arrivalLocation: "Johannesburg (JNB)",
            departureDate: "2025-11-16",
            departureTime: "10:30",
            arrivalDate: "2025-11-17",
            arrivalTime: "05:45",
            airline: "British Airways",
            flightNumber: "BA055",
            frequentFlyerNumber: "BA987654321",
            class: "business",
            isDomestic: false,
            notes: "Return after conference completion"
          }
        ]
      },
      {
        id: 'cccc3333-cccc-3333-cccc-333333333333',
        user_id: null, // null to bypass RLS for dev mode
        name: 'Emergency Response Template',
        purpose: 'equipment-delivery',
        destination: 'Remote Mining Site - Northern Cape',
        travelers: ['Development User', 'Equipment Specialist', 'Security Officer'],
        transport_mode: 'project-specific',
        project_transport: 'charter_flight',
        accommodation: 'On-site accommodation blocks',
        special_requirements: 'Security clearance required, emergency protocols, heavy equipment transport coordination',
        citizenship: 'South African',
        security_clearance: 'Enhanced',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789'],
        project_site: 'Remote Mining Operations',
        health_check_required: true,
        health_check_passed: true,
        route_preferences: ['hel-001', 'eq-002', 'eq-003'],
        flight_segments: [
          {
            id: 1,
            type: "outbound",
            departureLocation: "Wonderboom Airport (PRY)",
            arrivalLocation: "Mining Site Helipad",
            departureDate: "2025-08-25",
            departureTime: "07:00",
            arrivalDate: "2025-08-25",
            arrivalTime: "09:30",
            airline: "Charter Flight Services",
            flightNumber: "CFS001",
            frequentFlyerNumber: "",
            class: "charter",
            isDomestic: true,
            notes: "Charter helicopter for remote site access, weather dependent"
          }
        ],
        has_return_leg: true,
        return_segments: [
          {
            id: 1,
            type: "return",
            departureLocation: "Mining Site Helipad",
            arrivalLocation: "Wonderboom Airport (PRY)",
            departureDate: "2025-08-27",
            departureTime: "16:00",
            arrivalDate: "2025-08-27",
            arrivalTime: "18:30",
            airline: "Charter Flight Services",
            flightNumber: "CFS002",
            frequentFlyerNumber: "",
            class: "charter",
            isDomestic: true,
            notes: "Return charter with equipment manifest"
          }
        ]
      },
      {
        id: 'dddd4444-dddd-4444-dddd-444444444444',
        user_id: null, // null to bypass RLS for dev mode
        name: 'Multi-Leg International Template',
        purpose: 'conference',
        destination: 'Dubai, UAE - Construction Conference',
        travelers: ['Development User'],
        transport_mode: 'international',
        international_transport: 'flight',
        accommodation: 'Jumeirah Beach Hotel',
        special_requirements: 'Multi-city itinerary, visa required, conference materials',
        citizenship: 'South African',
        security_clearance: 'Basic',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789', 'EK876543210'],
        project_site: 'Development Site',
        visa_required: true,
        visa_check_completed: true,
        route_preferences: ['air-001'],
        flight_segments: [
          {
            id: 1,
            type: "outbound",
            departureLocation: "Johannesburg (JNB)",
            arrivalLocation: "Dubai (DXB)",
            departureDate: "2025-10-15",
            departureTime: "14:20",
            arrivalDate: "2025-10-15",
            arrivalTime: "23:45",
            airline: "Emirates",
            flightNumber: "EK762",
            frequentFlyerNumber: "EK876543210",
            class: "premium",
            isDomestic: false,
            notes: "Direct flight to Dubai, premium economy for comfort"
          },
          {
            id: 2,
            type: "connection",
            departureLocation: "Dubai (DXB)",
            arrivalLocation: "London Heathrow (LHR)",
            departureDate: "2025-10-20",
            departureTime: "08:30",
            arrivalDate: "2025-10-20",
            arrivalTime: "13:15",
            airline: "Emirates",
            flightNumber: "EK001",
            frequentFlyerNumber: "EK876543210",
            class: "premium",
            isDomestic: false,
            notes: "Connection to London for additional meetings"
          }
        ],
        has_return_leg: true,
        return_segments: [
          {
            id: 1,
            type: "return",
            departureLocation: "London Heathrow (LHR)",
            arrivalLocation: "Johannesburg (JNB)",
            departureDate: "2025-10-23",
            departureTime: "21:00",
            arrivalDate: "2025-10-24",
            arrivalTime: "11:30",
            airline: "British Airways",
            flightNumber: "BA055",
            frequentFlyerNumber: "AA123456789",
            class: "premium",
            isDomestic: false,
            notes: "Direct return flight to Johannesburg"
          }
        ]
      },
      {
        id: 'eeee5555-eeee-5555-eeee-555555555555',
        user_id: null, // null to bypass RLS for dev mode
        name: 'Quick Domestic Meeting Template',
        purpose: 'client-meeting',
        destination: 'Durban Corporate Office',
        travelers: ['Development User'],
        transport_mode: 'domestic',
        domestic_transport: 'regional_flight',
        accommodation: 'Hilton Durban',
        special_requirements: 'Same-day return, early morning meeting',
        citizenship: 'South African',
        security_clearance: 'Basic',
        frequent_traveler: true,
        frequent_flyer_numbers: ['AA123456789'],
        project_site: 'Development Site',
        route_preferences: ['air-002'],
        flight_segments: [
          {
            id: 1,
            type: "outbound",
            departureLocation: "Johannesburg (JNB)",
            arrivalLocation: "Durban (DUR)",
            departureDate: "2025-10-05",
            departureTime: "06:00",
            arrivalDate: "2025-10-05",
            arrivalTime: "07:15",
            airline: "South African Airways",
            flightNumber: "SA436",
            frequentFlyerNumber: "AA123456789",
            class: "economy",
            isDomestic: true,
            notes: "Early morning flight for 9am meeting"
          }
        ],
        has_return_leg: true,
        return_segments: [
          {
            id: 1,
            type: "return",
            departureLocation: "Durban (DUR)",
            arrivalLocation: "Johannesburg (JNB)",
            departureDate: "2025-10-05",
            departureTime: "19:00",
            arrivalDate: "2025-10-05",
            arrivalTime: "20:15",
            airline: "South African Airways",
            flightNumber: "SA451",
            frequentFlyerNumber: "AA123456789",
            class: "economy",
            isDomestic: true,
            notes: "Same-day return after meetings"
          }
        ]
      }
    ];

    const { error: templatesError } = await supabase
      .from('travel_templates')
      .upsert(templates, { onConflict: 'id' });

    if (templatesError) {
      console.warn('⚠️ Templates error:', templatesError.message);
    } else {
      console.log('✅ Travel templates inserted successfully');
    }

    // Verify the data
    console.log('🔍 Verifying inserted data...');
    
    const { data: requests, error: requestsCheckError } = await supabase
      .from('travel_requests')
      .select('*')
      .is('user_id', null);

    const { data: templatesData, error: templatesCheckError } = await supabase
      .from('travel_templates')
      .select('*')
      .is('user_id', null);

    if (!requestsCheckError && !templatesCheckError) {
      console.log(`✅ SUCCESS! Inserted ${requests?.length || 0} travel requests and ${templatesData?.length || 0} templates`);
      console.log('📊 Travel Requests:');
      requests?.forEach(req => console.log(`   - ${req.purpose}: ${req.destination} (${req.status})`));
      console.log('📋 Templates:');
      templatesData?.forEach(tpl => console.log(`   - ${tpl.name}`));
      console.log('🎉 Test data population complete! Refresh your travel arrangements page to see the data.');
    } else {
      console.error('❌ Error verifying data:', requestsCheckError || templatesCheckError);
    }

  } catch (error) {
    console.error('❌ Error populating test data:', error);
  }
}

populateTestData();

// Script to import travel templates from CSV data
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

// Function to parse CSV data
function parseCSV(csv) {
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',').map(header => header.trim().replace(/"/g, ''));
  const rows = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let j = 0; j < lines[i].length; j++) {
      const char = lines[i][j];
      
      if (char === '"' && !inQuotes) {
        inQuotes = true;
      } else if (char === '"' && inQuotes) {
        inQuotes = false;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim().replace(/"/g, ''));
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim().replace(/"/g, ''));
    
    const row = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = values[j] || '';
    }
    rows.push(row);
  }
  
  return rows;
}

// Function to convert CSV row to template object
function convertToTemplate(row) {
  // Parse JSON fields
  const travelers = row.travelers ? JSON.parse(row.travelers) : [];
  const frequent_flyer_numbers = row.frequent_flyer_numbers ? JSON.parse(row.frequent_flyer_numbers) : [];
  const route_preferences = row.route_preferences ? JSON.parse(row.route_preferences) : [];
  const flight_segments = row.flight_segments ? JSON.parse(row.flight_segments) : [];
  const return_segments = row.return_segments ? JSON.parse(row.return_segments) : [];
  
  return {
    name: row.name,
    purpose: row.purpose,
    destination: row.destination,
    travelers: travelers,
    transport_mode: row.transport_mode,
    domestic_transport: row.domestic_transport || null,
    international_transport: row.international_transport || null,
    project_transport: row.project_transport || null,
    accommodation: row.accommodation,
    special_requirements: row.special_requirements,
    citizenship: row.citizenship,
    security_clearance: row.security_clearance,
    frequent_traveler: row.frequent_traveler === 'true',
    frequent_flyer_numbers: frequent_flyer_numbers,
    project_site: row.project_site,
    visa_required: row.visa_required === 'true',
    visa_check_completed: row.visa_check_completed === 'true',
    departure_location: row.departure_location,
    arrival_location: row.arrival_location,
    route_preferences: route_preferences,
    flight_segments: flight_segments,
    has_return_leg: row.has_return_leg === 'true',
    return_segments: return_segments
  };
}

// Function to import templates
async function importTemplates() {
  try {
    // Read CSV file
    const csv = fs.readFileSync('travel_templates_rows.csv', 'utf8');
    const rows = parseCSV(csv);
    
    console.log(`Found ${rows.length} templates in CSV`);
    
    // Convert rows to templates
    const templates = rows.map(convertToTemplate);
    
    // Insert templates into database
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < templates.length; i++) {
      const template = templates[i];
      console.log(`Importing template ${i + 1}/${templates.length}: ${template.name}`);
      
      // Insert template without user_id for now
      // The user_id can be updated later when users log in
      const { data, error } = await supabase
        .from('travel_templates')
        .insert([template])
        .select();
      
      if (error) {
        console.error(`Error importing template ${template.name}:`, error);
        errorCount++;
      } else {
        console.log(`Successfully imported template: ${template.name}`);
        successCount++;
      }
    }
    
    console.log(`Template import completed. Success: ${successCount}, Errors: ${errorCount}`);
  } catch (error) {
    console.error('Error importing templates:', error);
  }
}

// Run the import
importTemplates();

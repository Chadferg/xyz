// Script to import travel templates using server-side Supabase client
import fs from 'fs';
import dotenv from 'dotenv';
import { getSupabaseClient } from './server/src/utils/supabaseClient.js';

// Load environment variables
dotenv.config();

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
    id: row.id,
    user_id: row.user_id || null,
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
    return_segments: return_segments,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

// Function to import templates
async function importTemplates() {
  try {
    // Get Supabase client
    const supabase = getSupabaseClient();
    
    // Check if this is a mock client (bypassed)
    if (supabase.__bypassed) {
      console.log('⚠️ Supabase client is bypassed. Cannot import templates.');
      return;
    }
    
    // Read CSV file
    const csv = fs.readFileSync('travel_templates_rows.csv', 'utf8');
    const rows = parseCSV(csv);
    
    console.log(`Found ${rows.length} templates in CSV`);
    
    // Convert rows to templates
    const templates = rows.map(convertToTemplate);
    
    // Insert templates into database using upsert to handle conflicts
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < templates.length; i++) {
      const template = templates[i];
      console.log(`Importing template ${i + 1}/${templates.length}: ${template.name}`);
      
      // Use upsert to handle existing records
      const { data, error } = await supabase
        .from('travel_templates')
        .upsert([template], { onConflict: 'id' })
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
    
    if (errorCount === 0) {
      console.log('✅ All templates imported successfully!');
    }
  } catch (error) {
    console.error('Error importing templates:', error);
  }
}

// Run the import
importTemplates();

import { createClient } from "@supabase/supabase-js";
import csv from 'csv-parser';
import fs from 'fs';

const environment = {
  environment: "development",
  apiUrl: "http://localhost:3001",
  apiHost: "http://localhost:3001",
  isLocal: true,
  debug: false,
  google: {
    clientId: "568426014014-a1tob5iatjb3terhj2tc2rmnp2cqpce4.apps.googleusercontent.com",
    clientSecret: "",
    scopes: ["profile", "email"],
    redirectUri: typeof window !== 'undefined' ? window.location.origin : '',
  },
  supabase: {
    url: "https://mseizswoiwyewsidknta.supabase.co",
    anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU"
  },
  flowise: {
    endpoint: "https://flowise-l8hx.onrender.com",
    chatflowId: "68d0aed3-0e29-4f79-a0c0-41507423d913",
    apiKey: "OH/B2Q3LuEryNcP1ogl4x1aF9yWWxP6eBP64/93hjWw="
  }
};

async function getSupabase() {
    const supabaseUrl = environment.supabase.url;
    const supabaseAnonKey = environment.supabase.anonKey;

    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Supabase URL and anon key are required.');
    }

    return createClient(supabaseUrl, supabaseAnonKey);
}

async function insertPagesFromCSV(csvFilePath) {
  try {
    const supabase = await getSupabase();
    if (!supabase) {
      throw new Error('Supabase client not initialized.');
    }

    const results = [];
    let rowCount = 0;
    let errorCount = 0;

    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (data) => {
        try {
          rowCount++;
          
          // Skip rows with missing required fields
          if (!data.page_prefix || !data.page_name || !data.page_slug || !data.sector_id) {
            console.warn(`Row ${rowCount}: Missing required fields, skipping`);
            errorCount++;
            return;
          }


          // Map sector_id to organization_id and organisation_name
          let organization_id = null;
          let organisation_name = null;
          
          const sector_id = data.sector_id.trim();
          const sector_name = data.sector_name ? data.sector_name.trim() : '';
          
          // Map based on sector
          switch (sector_id) {
            case '02477804-5d5b-416f-9068-33db504807b9': // Global
              organization_id = 1;
              organisation_name = 'Organisations - Global';
              break;
            case 'd823e44c-844b-4a2e-9b10-9356d497dc2b': // EPCM
              organization_id = 2;
              organisation_name = 'Organisations - EPCM';
              break;
            case '02477804-5d5b-416f-9068-33db504807b8': // Judicial
              organization_id = 3;
              organisation_name = 'Organisations - Judicial';
              break;
            case '8965e2e0-47b3-47c4-b6a4-1157508430e1': // Contractor
              // For contractor sector, default to Organisations - Contractors
              // Later we can add logic to assign specific pages to GPC
              organization_id = 4;
              organisation_name = 'Organisations - Contractors';
              break;
            default:
              console.warn(`Row ${rowCount}: Unknown sector_id '${sector_id}', using null organization`);
              organization_id = null;
              organisation_name = null;
          }

          // Create the row object with all fields including parent_page_id and display_order
          const row = {
            page_prefix: data.page_prefix.trim(),
            page_name: data.page_name.trim(),
            page_slug: data.page_slug.trim(),
            sector_id: sector_id,
            // Keep timestamps in ISO format for Supabase
            created_at: new Date(data.created_at).toISOString(),
            updated_at: new Date(data.updated_at).toISOString(),
            organisation_name: organisation_name,
            sector_name: sector_name,
            organization_id: organization_id,
            // Handle parent_page_id - null if empty
            parent_page_id: data.parent_page_id && data.parent_page_id.trim() !== '' ? data.parent_page_id.trim() : null,
            // Handle display_order - null if empty, otherwise convert to integer
            display_order: data.display_order && data.display_order.trim() !== '' ? parseInt(data.display_order.trim()) : null
          };

          // Only include page_id if it exists and is not empty
          if (data.page_id && data.page_id.trim() !== '') {
            row.page_id = data.page_id.trim();
          }

          results.push(row);
          
          if (rowCount % 10 === 0) {
            console.log(`Processed ${rowCount} rows...`);
          }
          
        } catch (error) {
          console.error(`Error processing row ${rowCount}:`, error.message);
          errorCount++;
        }
      })
      .on('end', async () => {
        console.log(`\nFinished processing CSV:`);
        console.log(`- Total rows processed: ${rowCount}`);
        console.log(`- Rows with errors: ${errorCount}`);
        console.log(`- Rows ready for insertion: ${results.length}`);
        
        if (results.length === 0) {
          console.log('No valid rows to insert.');
          return;
        }

        try {
          console.log('\nInserting data into Supabase...');
          
          // Insert in batches to avoid overwhelming the database
          const batchSize = 50;
          let insertedCount = 0;
          let insertErrors = 0;
          
          for (let i = 0; i < results.length; i += batchSize) {
            const batch = results.slice(i, i + batchSize);
            
            try {
              const { data, error } = await supabase
                .from('pages')
                .upsert(batch, { 
                  onConflict: 'page_id',
                  ignoreDuplicates: false 
                })
                .select();

              if (error) {
                console.error(`Batch ${Math.floor(i/batchSize) + 1} error:`, error);
                insertErrors += batch.length;
              } else {
                insertedCount += batch.length;
                console.log(`Batch ${Math.floor(i/batchSize) + 1}: Inserted ${batch.length} rows`);
              }
            } catch (batchError) {
              console.error(`Batch ${Math.floor(i/batchSize) + 1} exception:`, batchError.message);
              insertErrors += batch.length;
            }
          }
          
          console.log(`\nInsertion complete:`);
          console.log(`- Successfully inserted: ${insertedCount} rows`);
          console.log(`- Failed insertions: ${insertErrors} rows`);
          
        } catch (error) {
          console.error('Error during insertion:', error);
        }
      })
      .on('error', (error) => {
        console.error('Error reading CSV file:', error);
      });
      
  } catch (error) {
    console.error('Error:', error);
  }
}

// Run the script
const csvFilePath = '/Users/alistairtennant/Downloads/pages_rows (7).csv';
console.log('Starting CSV import...');
console.log(`CSV file: ${csvFilePath}`);
insertPagesFromCSV(csvFilePath);

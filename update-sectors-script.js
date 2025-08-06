import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file
const envPath = path.resolve(__dirname, '.env');
dotenv.config({ path: envPath });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Supabase URL or Service Key is missing in .env file.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const initialSectors = [
    {
        sector_name: 'Engineering Procurement Construction Management',
        page_number_prefix_start: 100,
        page_number_prefix_end: 9999,
        is_active: true
    },
    {
        sector_name: 'Engineering Procurement Construction',
        page_number_prefix_start: 10000,
        page_number_prefix_end: 19999,
        is_active: true
    },
    {
        sector_name: 'Contractor',
        page_number_prefix_start: 20000,
        page_number_prefix_end: 29999,
        is_active: true
    },
    {
        sector_name: 'Judicial',
        page_number_prefix_start: 30000,
        page_number_prefix_end: 39999,
        is_active: true
    }
];

async function updateSectors() {
    console.log('Attempting to update sectors in Supabase...');
    for (const sector of initialSectors) {
        const { error } = await supabase
            .from('sectors')
            .upsert(sector, { 
                onConflict: 'sector_name',
                ignoreDuplicates: false // Set to false to ensure updates happen
            });

        if (error) {
            console.error(`Error upserting sector ${sector.sector_name}:`, error);
        } else {
            console.log(`Successfully upserted sector: ${sector.sector_name}`);
        }
    }
    console.log('Sector update process completed.');
}

updateSectors();

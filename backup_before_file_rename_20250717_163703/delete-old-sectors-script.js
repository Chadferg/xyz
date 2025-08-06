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

const sectorsToDelete = [
    'Construction',
    'Global',
    'Information Technology',
    'Legal',
    'Test Sector'
];

async function deleteOldSectors() {
    console.log('Attempting to delete old sectors from Supabase...');
    for (const sectorName of sectorsToDelete) {
        const { error } = await supabase
            .from('sectors')
            .delete()
            .eq('sector_name', sectorName);

        if (error) {
            console.error(`Error deleting sector ${sectorName}:`, error);
        } else {
            console.log(`Successfully deleted sector: ${sectorName}`);
        }
    }
    console.log('Old sector deletion process completed.');
}

deleteOldSectors();

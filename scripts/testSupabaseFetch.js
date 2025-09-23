// scripts/testSupabaseFetch.js
import { createClient } from '@supabase/supabase-js';
import path from 'path';
import dotenv from 'dotenv';

const TABLE_NAME = 'modal_configurations';

// --- Supabase Client Initialization ---
let supabaseUrl = process.env.SUPABASE_URL;
let supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Load from .env file relative to project root
  const envPath = path.resolve(process.cwd(), '.env'); // Assumes running from project root
  console.log(`[TestFetch] Credentials not in env, loading from ${envPath}...`);
  dotenv.config({ path: envPath });
  supabaseUrl = process.env.SUPABASE_URL;
  supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
}

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Error: SUPABASE_URL and SUPABASE_ANON_KEY are required.');
  process.exit(1);
} else {
    console.log('[TestFetch] Supabase credentials loaded.');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- Fetch Function ---
async function testFetch() {
  console.log(`[TestFetch] Attempting to fetch all rows from ${TABLE_NAME}...`);
  try {
    const { data, error, count } = await supabase
      .from(TABLE_NAME)
      .select('*', { count: 'exact', head: false }); // Fetch all columns, get count

    if (error) {
      console.error('[TestFetch] Error fetching data:', error);
      throw error;
    }

    console.log(`[TestFetch] Successfully fetched ${count} rows.`);
    if (data && data.length > 0) {
        console.log('[TestFetch] First row:', data[0]); // Log first row as sample
        console.log('[TestFetch] All fetched data:', JSON.stringify(data, null, 2));
    } else {
        console.log('[TestFetch] No data returned.');
    }

  } catch (err) {
    console.error('[TestFetch] Script failed:', err);
    process.exit(1);
  }
}

// --- Execute Script ---
testFetch();

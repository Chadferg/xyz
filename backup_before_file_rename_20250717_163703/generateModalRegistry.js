// scripts/generateModalRegistry.js
import { createClient } from '@supabase/supabase-js';
import fs from 'fs/promises'; // Use promises version of fs
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables from .env file at the project root
const envPath = path.resolve(process.cwd(), '.env'); // Corrected path to .env
dotenv.config({ path: envPath });

const TABLE_NAME = 'modal_configurations';
// Correct the output path: process.cwd() is the 'client' dir when run via npm script.
const OUTPUT_DIR = path.resolve(process.cwd(), 'client/src/generated');
const OUTPUT_FILE = path.resolve(OUTPUT_DIR, 'modalRegistry.js');

// --- Supabase Client Initialization ---
// Prioritize existing environment variables (e.g., from Render)
// Fallback to loaded .env file variables for local development
let supabaseUrl = process.env.SUPABASE_URL;
let supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
let supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Check for service key

console.log(`[generateModalRegistry] Initial env: SUPABASE_URL=${supabaseUrl ? 'SET' : 'NOT SET'}, SUPABASE_ANON_KEY=${supabaseAnonKey ? 'SET' : 'NOT SET'}, SUPABASE_SERVICE_ROLE_KEY=${supabaseServiceKey ? 'SET' : 'NOT SET'}`);

// No need for the if block here, as dotenv.config() is already called at the top
// if (!supabaseUrl || (!supabaseAnonKey && !supabaseServiceKey)) {
//   console.log(`[generateModalRegistry] Supabase credentials not found in process.env, attempting to load from ${envPath}...`);
//   console.log(`[generateModalRegistry] Current working directory: ${process.cwd()}`);
//   const dotenvResult = dotenv.config({ path: envPath });
//   console.log(`[generateModalRegistry] dotenv.config() result:`, dotenvResult);
//   supabaseUrl = process.env.SUPABASE_URL;
//   supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
//   supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
//   console.log(`[generateModalRegistry] After .env load: SUPABASE_URL=${supabaseUrl ? 'SET' : 'NOT SET'}, SUPABASE_ANON_KEY=${supabaseAnonKey ? 'SET' : 'NOT SET'}, SUPABASE_SERVICE_ROLE_KEY=${supabaseServiceKey ? 'SET' : 'NOT SET'}`);
// }

// Final check - Need URL and at least one key
if (!supabaseUrl || (!supabaseAnonKey && !supabaseServiceKey)) {
  console.error('Error: SUPABASE_URL and either SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY environment variables are required.');
  process.exit(1);
} else {
    console.log('[generateModalRegistry] Supabase credentials loaded successfully.');
    if (supabaseServiceKey) {
        console.log('[generateModalRegistry] Using SERVICE_ROLE key.');
    } else {
        console.log('[generateModalRegistry] Using ANON key.');
    }
}

// Use service key if available, otherwise use anon key
const supabaseKey = supabaseServiceKey || supabaseAnonKey;
const supabase = createClient(supabaseUrl, supabaseKey);

// --- Main Generation Function ---
async function generateRegistry() {
  console.log(`[generateModalRegistry] Preparing to fetch all modal configurations, ignoring sector filters.`);

  try {
    // Test basic connectivity to a public table (e.g., 'sectors')
    console.log('[generateModalRegistry] Performing a test query to "sectors" table to verify connectivity...');
    const { data: testData, error: testError } = await supabase
      .from('sectors')
      .select('sector_id')
      .limit(1);

    if (testError) {
      console.error('[generateModalRegistry] Test query failed:', testError);
      throw new Error(`Supabase connectivity test failed: ${testError.message}`);
    }
    if (!testData || testData.length === 0) {
      console.warn(`[generateModalRegistry] No data found in 'sectors' table.`);
    } else {
      console.log('[generateModalRegistry] Test query successful. Supabase connection appears to be working.');
    }

    // Fetch all non-legacy React modals with a component path (temporarily ignoring sector_id filter)
    console.log(`[generateModalRegistry] Querying '${TABLE_NAME}' table for all non-legacy modals...`);
    const { data: modals, error: modalsError } = await supabase
      .from(TABLE_NAME)
      .select('modal_key, component_path, sector_id') // Still select sector_id to log it
      .eq('is_legacy', false)
      .not('component_path', 'is', null);


    if (modalsError) {
      console.error('[generateModalRegistry] Error fetching modal configurations:', modalsError);
      throw new Error(`Failed to fetch modal configurations: ${modalsError.message}`);
    }

    if (!modals || modals.length === 0) {
      console.warn(`[generateModalRegistry] No non-legacy modal configurations found with component paths. Generating empty registry.`);
      // Still generate the file, but with an empty object
    } else {
        console.log(`[generateModalRegistry] Found ${modals.length} modal configurations to register.`);
        modals.forEach(modal => {
          console.log(`[generateModalRegistry] Modal: ${modal.modal_key}, Path: ${modal.component_path}, Sector ID: ${modal.sector_id}`);
        });
    }


    // --- Generate File Content ---
    let fileContent = `// Generated by scripts/generateModalRegistry.js at ${new Date().toISOString()}\n`;
    fileContent += `// Do not edit this file manually, it will be overwritten during build.\n\n`;
    fileContent += `import { lazy } from 'react';\n\n`;
    fileContent += `export const generatedModalRegistry = {\n`;

    if (modals) {
        modals.forEach(modal => {
          // Basic validation for the path format (adjust if needed)
          if (modal.component_path && modal.modal_key) {
            // Ensure the path uses forward slashes for imports and remove .js extension
            let importPath = modal.component_path.replace(/\\/g, '/').replace(/\.js$/, '');
            // Replace the relative path with the pages alias
            importPath = importPath.replace(/^(..\/pages\/|pages\/)/, 'pages/');
            
            // Fix path generation for 00435 modals
            if (importPath.includes('00435-contracts-post-award')) {
              importPath = importPath.replace('00435-01-', '00435-01-')
                                     .replace('00435-02-', '00435-02-')
                                     .replace('00435-03-', '00435-03-');
            }

            // Add webpackChunkName comment for better bundle analysis
            const chunkName = `modal_${modal.modal_key.replace(/[^a-zA-Z0-9]/g, '')}`; // Create a simple chunk name
            fileContent += `  '${modal.modal_key}': lazy(() => import(/* webpackChunkName: "${chunkName}" */ '${importPath}')),\n`;
          }
          else {
              console.warn(`[generateModalRegistry] Skipping modal due to missing key or path:`, modal);
            }
          });
      }

    fileContent += `};\n\n`;
    fileContent += `console.log('[ModalProvider] Using generated modal registry with ${modals?.length || 0} modals.');\n`;

    // --- Write File ---
    await fs.mkdir(OUTPUT_DIR, { recursive: true }); // Ensure directory exists
    await fs.writeFile(OUTPUT_FILE, fileContent, 'utf8');
    console.log(`[generateModalRegistry] Successfully generated ${OUTPUT_FILE}`);

  } catch (err) {
    console.error('[generateModalRegistry] Script failed:', err);
    throw err;
  }
}

// --- Execute Script ---
generateRegistry();

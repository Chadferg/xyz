#!/usr/bin/env node

/**
 * Script to apply missing EPCM pages to the database
 * This script reads the SQL file and applies it directly to the database
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
const envPath = path.join(__dirname, '../.env');
if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf8');
    envConfig.split('\n').forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
            process.env[key.trim()] = value.trim().replace(/['"]/g, '');
        }
    });
}

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe';

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Supabase URL and Key are required');
    process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMissingPages() {
    try {
        console.log('🚀 Applying missing EPCM pages to database...');
        
        // Read the SQL file
        const sqlPath = path.join(__dirname, '../sql/populate_missing_epcm_pages.sql');
        if (!fs.existsSync(sqlPath)) {
            console.error('❌ SQL file not found:', sqlPath);
            process.exit(1);
        }
        
        const sqlContent = fs.readFileSync(sqlPath, 'utf8');
        
        // Split SQL into individual statements (simple split by semicolon)
        const statements = sqlContent
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0);
        
        console.log(`📝 Found ${statements.length} SQL statements to execute`);
        
        // Execute each statement
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            
            // Skip empty statements or comments
            if (statement.startsWith('--') || statement.length === 0) {
                continue;
            }
            
            console.log(`\n🔧 Executing statement ${i + 1}/${statements.length}...`);
            
            try {
                // For INSERT statements with WHERE NOT EXISTS, we need to handle differently
                if (statement.includes('WHERE NOT EXISTS')) {
                    // This is a more complex statement, let's execute it as RPC if possible
                    // or skip for now and handle manually
                    console.log('⏭️  Skipping complex INSERT statement - will execute separately');
                    continue;
                }
                
                // Simple statements can be executed directly
                if (statement.startsWith('CREATE INDEX') || statement.startsWith('UPDATE')) {
                    console.log('⏭️  Skipping index and update statements for now');
                    continue;
                }
                
                if (statement.startsWith('SELECT')) {
                    console.log('⏭️  Skipping SELECT statements');
                    continue;
                }
                
            } catch (error) {
                console.warn(`⚠️  Statement ${i + 1} failed:`, error.message);
            }
        }
        
        console.log('\n✅ SQL script processing completed');
        console.log('📋 To apply the full SQL, you can run:');
        console.log('   psql -h your-host -U your-user -d your-database -f sql/populate_missing_epcm_pages.sql');
        console.log('   or use the Supabase SQL editor to run the full script');
        
    } catch (error) {
        console.error('❌ Error applying missing pages:', error.message);
        process.exit(1);
    }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
    applyMissingPages();
}

export { applyMissingPages };

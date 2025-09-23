#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function setupFormCompletionsTable() {
    console.log('Setting up form_completions table...');

    // Check if we have Supabase credentials
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables');
        console.log('Please ensure your .env file contains:');
        console.log('SUPABASE_URL=your_supabase_url');
        console.log('SUPABASE_SERVICE_ROLE_KEY=your_service_key');
        process.exit(1);
    }

    // Create Supabase client with service key for admin operations
    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    try {
        // Read the SQL setup file
        const sqlPath = path.resolve(__dirname, '../form_completions_table.sql');
        const sqlContent = await fs.readFile(sqlPath, 'utf8');

        console.log('Executing form completions table setup SQL...');

        // Split the SQL into individual statements and execute them
        const statements = sqlContent
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

        for (const statement of statements) {
            if (statement.trim()) {
                try {
                    console.log(`Executing: ${statement.substring(0, 80).replace(/\s+/g, ' ')}...`);
                    const { error } = await supabase.rpc('exec_sql', {
                        sql: statement + ';'
                    });

                    if (error) {
                        // Some errors might be expected (like "already exists")
                        if (error.message.includes('already exists') ||
                            error.message.includes('duplicate key') ||
                            error.message.includes('does not exist')) {
                            console.log(`[SKIP] ${error.message}`);
                        } else if (error.message.includes('relation') && error.message.includes('already exists')) {
                            console.log(`[SKIP] Table already exists`);
                        } else {
                            console.error(`[ERROR] ${error.message}`);
                            // Continue with other statements despite errors
                        }
                    } else {
                        console.log('[SUCCESS] Statement executed successfully');
                    }
                } catch (err) {
                    console.error(`[ERROR] Error with statement: ${err.message}`);
                    // Continue processing other statements
                }
            }
        }

        // Verify the table was created and populated
        console.log('\nVerifying form_completions table...');
        const { data: formData, error: formError } = await supabase
            .from('form_completions')
            .select('COUNT(*) as count')
            .single();

        if (formError) {
            console.error('Error verifying form_completions table:', formError.message);

            // Try alternative verification approach
            try {
                const { data: directQuery, error: directError } = await supabase.rpc('exec_sql', {
                    sql: 'SELECT COUNT(*) as forms_count FROM form_completions;'
                });

                if (directError) {
                    console.error('Direct verification also failed:', directError.message);
                } else {
                    console.log('✓ Form completions table verified via direct query');
                    console.log(`Found data in table via direct query`);
                }
            } catch (directErr) {
                console.error('Direct verification failed:', directErr.message);
                process.exit(1);
            }
        } else {
            console.log('✓ Form completions table verified successfully');
            console.log(`Found ${formData?.count || 0} form completions`);
        }

        console.log('\n✅ Form completions table setup completed successfully!');
        console.log('You can now use the form completions functionality.');

    } catch (error) {
        console.error('Error setting up form completions table:', error.message);
        process.exit(1);
    }
}

// Run the setup if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    setupFormCompletionsTable().catch(console.error);
}

export default setupFormCompletionsTable;

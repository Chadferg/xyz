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

async function setupCompaniesTable() {
    console.log('Setting up companies table...');
    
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
        const sqlPath = path.resolve(__dirname, '../sql/setup_companies.sql');
        const sqlContent = await fs.readFile(sqlPath, 'utf8');
        
        console.log('Executing companies table setup SQL...');
        
        // Split the SQL into individual statements and execute them
        const statements = sqlContent
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

        for (const statement of statements) {
            if (statement.trim()) {
                try {
                    console.log(`Executing: ${statement.substring(0, 50)}...`);
                    const { error } = await supabase.rpc('exec_sql', { 
                        sql: statement + ';' 
                    });
                    
                    if (error) {
                        // Some errors might be expected (like "already exists")
                        if (error.message.includes('already exists') || 
                            error.message.includes('duplicate key')) {
                            console.log(`Skipping (already exists): ${error.message}`);
                        } else {
                            console.error(`Error executing statement: ${error.message}`);
                        }
                    } else {
                        console.log('✓ Statement executed successfully');
                    }
                } catch (err) {
                    console.error(`Error with statement: ${err.message}`);
                }
            }
        }

        // Verify the table was created by trying to query it
        console.log('Verifying companies table...');
        const { data, error } = await supabase
            .from('companies')
            .select('*')
            .limit(1);

        if (error) {
            console.error('Error verifying companies table:', error.message);
            
            // Try alternative approach - direct table creation
            console.log('Attempting direct table creation...');
            const createTableSQL = `
                CREATE TABLE IF NOT EXISTS companies (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(200) NOT NULL UNIQUE,
                    active BOOLEAN DEFAULT TRUE,
                    created_at TIMESTAMPTZ DEFAULT NOW(),
                    updated_at TIMESTAMPTZ DEFAULT NOW(),
                    CONSTRAINT company_name_not_empty CHECK (length(trim(name)) > 0)
                );
            `;
            
            const { error: createError } = await supabase.rpc('exec_sql', { 
                sql: createTableSQL 
            });
            
            if (createError) {
                console.error('Failed to create companies table:', createError.message);
                process.exit(1);
            } else {
                console.log('✓ Companies table created successfully');
            }
        } else {
            console.log('✓ Companies table verified successfully');
            console.log(`Found ${data?.length || 0} existing companies`);
        }

        // Insert default companies if none exist
        const { data: existingCompanies } = await supabase
            .from('companies')
            .select('*');

        if (!existingCompanies || existingCompanies.length === 0) {
            console.log('Inserting default companies...');
            const { error: insertError } = await supabase
                .from('companies')
                .insert([
                    { name: 'Company One' },
                    { name: 'Company Two' },
                    { name: 'Company Three' }
                ]);

            if (insertError) {
                console.error('Error inserting default companies:', insertError.message);
            } else {
                console.log('✓ Default companies inserted successfully');
            }
        } else {
            console.log(`✓ Found ${existingCompanies.length} existing companies`);
        }

        console.log('\n✅ Companies table setup completed successfully!');
        console.log('You can now use the organization creation functionality.');

    } catch (error) {
        console.error('Error setting up companies table:', error.message);
        process.exit(1);
    }
}

// Run the setup if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    setupCompaniesTable().catch(console.error);
}

export default setupCompaniesTable;

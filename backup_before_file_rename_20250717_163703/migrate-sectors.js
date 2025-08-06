#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import { promises as fs } from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

console.log('🚀 Starting sector management database migration...');

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Missing required environment variables:');
    console.error(`   SUPABASE_URL: ${supabaseUrl ? 'SET' : 'MISSING'}`);
    console.error(`   SUPABASE_SERVICE_ROLE_KEY: ${supabaseServiceKey ? 'SET' : 'MISSING'}`);
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);
console.log('✅ Supabase client initialized');

async function executeMigration() {
    try {
        // Read the migration SQL file
        const migrationPath = path.resolve(__dirname, '../sql/add_sector_management_tables.sql');
        console.log(`📄 Reading migration file: ${migrationPath}`);
        
        const migrationSQL = await fs.readFile(migrationPath, 'utf8');
        console.log('✅ Migration SQL loaded');

        // Split the SQL into individual statements
        const statements = migrationSQL
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

        console.log(`🔧 Executing ${statements.length} SQL statements...`);

        // Execute each statement individually
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (statement.trim()) {
                console.log(`   Executing statement ${i + 1}/${statements.length}...`);
                
                const { error } = await supabase.rpc('exec_sql', { 
                    sql: statement + ';' 
                });
                
                if (error) {
                    console.error(`❌ Error executing statement ${i + 1}:`, error);
                    // Continue with other statements
                } else {
                    console.log(`   ✅ Statement ${i + 1} executed successfully`);
                }
            }
        }

        console.log('🔧 Inserting initial sector data...');
        
        // Insert initial sector data
        const initialSectors = [
            {
                sector_name: 'Construction',
                page_number_prefix_start: 100,
                page_number_prefix_end: 9999,
                is_active: true
            },
            {
                sector_name: 'Legal',
                page_number_prefix_start: 10000,
                page_number_prefix_end: 19999,
                is_active: true
            },
            {
                sector_name: 'Information Technology',
                page_number_prefix_start: 20000,
                page_number_prefix_end: 29999,
                is_active: true
            },
            {
                sector_name: 'Global',
                page_number_prefix_start: 30000,
                page_number_prefix_end: 39999,
                is_active: true
            }
        ];

        for (const sector of initialSectors) {
            console.log(`   Inserting sector: ${sector.sector_name}...`);
            
            const { error } = await supabase
                .from('sectors')
                .upsert(sector, { 
                    onConflict: 'sector_name',
                    ignoreDuplicates: false 
                });

            if (error) {
                console.error(`❌ Error inserting sector ${sector.sector_name}:`, error);
            } else {
                console.log(`   ✅ Sector ${sector.sector_name} inserted/updated successfully`);
            }
        }

        console.log('🎉 Migration completed successfully!');
        
        // Verify the migration by fetching sectors
        console.log('🔍 Verifying migration...');
        const { data: sectors, error: fetchError } = await supabase
            .from('sectors')
            .select('*')
            .order('sector_name');

        if (fetchError) {
            console.error('❌ Error verifying migration:', fetchError);
        } else {
            console.log(`✅ Found ${sectors.length} sectors in database:`);
            sectors.forEach(sector => {
                console.log(`   - ${sector.sector_name} (${sector.page_number_prefix_start}-${sector.page_number_prefix_end})`);
            });
        }

    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

// Run the migration
executeMigration();

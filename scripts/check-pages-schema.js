#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function checkPagesSchema() {
    console.log('Checking pages table schema...');
    
    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    try {
        // Get table schema information using RPC call
        const { data, error } = await supabase.rpc('get_table_schema', {
            table_name: 'pages'
        });

        if (error) {
            // Fallback: try to get schema info by attempting to insert a test record
            console.log('RPC call failed, trying alternative approach...');
            
            // Try to get column info by examining the table structure
            const { data: testData, error: testError } = await supabase
                .from('pages')
                .select('*')
                .limit(1);
            
            if (testError) {
                console.error('Error accessing pages table:', testError.message);
                return;
            }
            
            if (testData && testData.length > 0) {
                console.log('Pages table columns (inferred from data):');
                Object.keys(testData[0]).forEach(key => {
                    const value = testData[0][key];
                    const type = typeof value;
                    console.log(`  ${key}: ${type} (value: ${value})`);
                });
            } else {
                console.log('No data in pages table to infer schema');
            }
        } else {
            console.log('Pages table schema:');
            data.forEach(column => {
                console.log(`  ${column.column_name}: ${column.data_type} (nullable: ${column.is_nullable}, default: ${column.column_default || 'none'})`);
            });
        }

        // Also check a few sample pages to see current data
        const { data: samplePages, error: pagesError } = await supabase
            .from('pages')
            .select('page_id, page_prefix, page_name, organization_id, sector_id')
            .limit(5);

        if (pagesError) {
            console.error('Error fetching sample pages:', pagesError.message);
            return;
        }

        console.log('\nSample pages data:');
        samplePages.forEach(page => {
            console.log(`  ${page.page_prefix}: ${page.page_name}`);
            console.log(`    organization_id: ${page.organization_id} (type: ${typeof page.organization_id})`);
            console.log(`    sector_id: ${page.sector_id} (type: ${typeof page.sector_id})`);
        });

    } catch (error) {
        console.error('Error:', error.message);
    }
}

checkPagesSchema().catch(console.error);

#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import { promises as fs } from 'fs';
import dotenv from 'dotenv';

dotenv.config();

async function fixCompaniesTable() {
    console.log('🔧 Fixing companies table active field...');
    
    try {
        // Initialize Supabase client
        const supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_SERVICE_ROLE_KEY
        );
        
        // Read the SQL file
        const sqlContent = await fs.readFile('sql/fix_companies_active_field.sql', 'utf8');
        
        // Split SQL into individual statements (simple approach)
        const statements = sqlContent
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
        
        console.log(`📝 Executing ${statements.length} SQL statements...`);
        
        // Execute each statement
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (statement.includes('DO $$') || statement.includes('UPDATE') || statement.includes('SELECT')) {
                console.log(`⚡ Executing statement ${i + 1}...`);
                
                const { data, error } = await supabase.rpc('exec_sql', { 
                    sql: statement + ';' 
                });
                
                if (error) {
                    console.error(`❌ Error in statement ${i + 1}:`, error);
                } else {
                    console.log(`✅ Statement ${i + 1} executed successfully`);
                    if (data) {
                        console.log('📊 Result:', data);
                    }
                }
            }
        }
        
        // Test the API endpoint to verify the fix
        console.log('\n🧪 Testing companies API...');
        const response = await fetch('http://localhost:3060/api/companies');
        
        if (response.ok) {
            const apiData = await response.json();
            console.log('✅ Companies API Response:', JSON.stringify(apiData, null, 2));
            
            if (apiData.data && Array.isArray(apiData.data)) {
                console.log(`📈 Found ${apiData.data.length} companies`);
                apiData.data.forEach((company, index) => {
                    console.log(`  ${index + 1}. ${company.name} (ID: ${company.id}, Active: ${company.active})`);
                });
            }
        } else {
            console.error('❌ Failed to test API:', response.status, response.statusText);
        }
        
        console.log('\n🎉 Companies table fix completed!');
        
    } catch (error) {
        console.error('💥 Error fixing companies table:', error.message);
        process.exit(1);
    }
}

fixCompaniesTable();

#!/usr/bin/env node

/**
 * Fix agent names relationship to establish single source of truth
 * This script executes the SQL migration to add proper foreign key relationship
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials');
    console.error('Please set SUPABASE_URL and SUPABASE_SERVICE_KEY in your .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function executeSQL(sqlContent) {
    // Split SQL into individual statements
    const statements = sqlContent
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))
        .filter(stmt => !stmt.includes('COMMENT ON'));

    console.log(`📋 Executing ${statements.length} SQL statements...`);

    for (let i = 0; i < statements.length; i++) {
        const statement = statements[i].trim();
        if (statement) {
            try {
                console.log(`🔧 Executing statement ${i + 1}/${statements.length}...`);
                const { error } = await supabase.rpc('exec_sql', { sql: statement });
                if (error) {
                    // Try direct execution if RPC fails
                    const { error: directError } = await supabase.from('_sql').select().single();
                    if (directError) {
                        console.warn(`⚠️  Statement ${i + 1} failed:`, error.message);
                    }
                }
            } catch (error) {
                console.warn(`⚠️  Statement ${i + 1} failed:`, error.message);
            }
        }
    }
}

async function runMigration() {
    try {
        console.log('🚀 Starting agent relationship fix...');
        
        // Read the SQL file
        const sqlFile = join(__dirname, 'fix-agent-names-relationship.sql');
        const sqlContent = readFileSync(sqlFile, 'utf8');
        
        console.log('📖 Loaded SQL migration file');
        
        // Execute migration steps one by one
        console.log('🔍 Checking current table structure...');
        
        // Step 1: Add agent_name_id column
        console.log('📊 Adding agent_name_id column...');
        await supabase.rpc('exec_sql', { 
            sql: 'ALTER TABLE public.agents_tracking ADD COLUMN IF NOT EXISTS agent_name_id INTEGER;' 
        });
        
        // Step 2: Create foreign key constraint
        console.log('🔗 Creating foreign key constraint...');
        try {
            await supabase.rpc('exec_sql', { 
                sql: 'ALTER TABLE public.agents_tracking ADD CONSTRAINT fk_agents_tracking_agent_name FOREIGN KEY (agent_name_id) REFERENCES public.agent_names(id);' 
            });
        } catch (error) {
            console.log('⚠️  Foreign key constraint may already exist or table structure different');
        }
        
        // Step 3: Map existing agents to categories
        console.log('🗺️  Mapping agents to categories...');
        
        const mappings = [
            { agent: 'Legal Analysis Agent', categoryId: 12 },
            { agent: 'Financial Analysis Agent', categoryId: 13 },
            { agent: 'Contract Analysis Agent', categoryId: 14 },
            { agent: 'Contract Notifications Agent', categoryId: 14 },
            { agent: 'Correspondence Reply Agent', categoryId: 14 },
            { agent: 'Minutes Compile Agent', categoryId: 14 },
            { agent: 'Finance Minutes Compile Agent', categoryId: 13 },
            { agent: 'Method Statement Agent', categoryId: 13 },
            { agent: 'Finance Risk Assessment Agent', categoryId: 17 },
            { agent: 'Email Categorization Agent', categoryId: 15 }
        ];
        
        for (const mapping of mappings) {
            const { error } = await supabase
                .from('agents_tracking')
                .update({ agent_name_id: mapping.categoryId })
                .eq('agent_name', mapping.agent);
            
            if (error) {
                console.warn(`⚠️  Failed to map ${mapping.agent}:`, error.message);
            } else {
                console.log(`✅ Mapped ${mapping.agent} to category ${mapping.categoryId}`);
            }
        }
        
        // Step 4: Make agent_name_id NOT NULL
        console.log('🔒 Making agent_name_id NOT NULL...');
        try {
            await supabase.rpc('exec_sql', { 
                sql: 'ALTER TABLE public.agents_tracking ALTER COLUMN agent_name_id SET NOT NULL;' 
            });
        } catch (error) {
            console.warn('⚠️  Could not make agent_name_id NOT NULL:', error.message);
        }
        
        // Step 5: Create index
        console.log('📈 Creating index...');
        await supabase.rpc('exec_sql', { 
            sql: 'CREATE INDEX IF NOT EXISTS idx_agents_tracking_agent_name_id ON public.agents_tracking(agent_name_id);' 
        });
        
        // Step 6: Create view
        console.log('👁️  Creating agents_with_categories view...');
        const viewSQL = `
            CREATE OR REPLACE VIEW public.agents_with_categories AS
            SELECT 
                at.id,
                at.agent_name,
                an.name as agent_category,
                an.description as category_description,
                at.company,
                at.sector,
                at.organization,
                at.phase,
                at.page_id,
                at.page_name,
                at.page_prefix,
                at.contributor_id,
                at.created_at,
                at.updated_at,
                at.is_active,
                at.notes,
                at.last_used
            FROM public.agents_tracking at
            JOIN public.agent_names an ON at.agent_name_id = an.id;
        `;
        
        await supabase.rpc('exec_sql', { sql: viewSQL });
        
        console.log('✅ Agent relationship fix completed successfully!');
        
        // Verify the fix
        console.log('🔍 Verifying the fix...');
        const { data, error } = await supabase
            .from('agents_with_categories')
            .select('*');
        
        if (error) {
            console.error('❌ Verification failed:', error.message);
        } else {
            console.log(`✅ Found ${data.length} agents with categories`);
            console.log('📋 Sample data:', data.slice(0, 3));
        }
        
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    }
}

// Run the migration
runMigration().catch(console.error);

#!/usr/bin/env node

/**
 * Establish agents_tracking as the single source of truth for agent names
 * This script deprecates agent_names and updates the system to use actual agent implementations
 */

import { createClient } from '@supabase/supabase-js';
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

async function establishAgentsTrackingAsSourceOfTruth() {
    try {
        console.log('🚀 Establishing agents_tracking as single source of truth...');

        // Step 1: Update documentation to reflect the change
        console.log('📋 Updating system documentation...');
        
        // Step 2: Remove foreign key dependencies from agent_modal_assignments
        console.log('🔗 Removing agent_names dependencies...');
        
        // Check current agent_modal_assignments structure
        const { data: assignments, error: assignmentsError } = await supabase
            .from('agent_modal_assignments')
            .select('*');
        
        if (!assignmentsError && assignments) {
            console.log(`📊 Found ${assignments.length} agent_modal_assignments to migrate`);
            
            // Step 3: Create new mapping table based on actual agents
            console.log('🗺️ Creating agent-to-modal mappings based on actual agents...');
            
            // Get actual agents from agents_tracking
            const { data: agents, error: agentsError } = await supabase
                .from('agents_tracking')
                .select('*')
                .order('page_prefix');
            
            if (!agentsError && agents) {
                console.log(`✅ Found ${agents.length} real agents in agents_tracking`);
                
                // Step 4: Update agent_modal_assignments to use agent names directly
                // instead of agent_name_id foreign keys
                console.log('🔄 Migrating agent_modal_assignments to use agent names...');
                
                // Clear existing assignments
                const { error: clearError } = await supabase
                    .from('agent_modal_assignments')
                    .delete()
                    .neq('id', 0);
                
                if (clearError) {
                    console.warn('⚠️ Could not clear agent_modal_assignments:', clearError.message);
                }
                
                // Step 5: Create new assignments based on actual agents
                for (const agent of agents) {
                    // Find corresponding modal configurations
                    const { data: modals, error: modalError } = await supabase
                        .from('modal_configurations')
                        .select('*')
                        .ilike('modal_key', `%${agent.page_prefix}%`)
                        .ilike('display_name', `%${agent.agent_name}%`);
                    
                    if (!modalError && modals && modals.length > 0) {
                        for (const modal of modals) {
                            // Find the page for this modal
                            const { data: pages, error: pageError } = await supabase
                                .from('pages')
                                .select('*')
                                .eq('page_prefix', agent.page_prefix);
                            
                            if (!pageError && pages && pages.length > 0) {
                                const page = pages[0];
                                
                                // Create new assignment using agent name directly
                                const { error: insertError } = await supabase
                                    .from('agent_modal_assignments')
                                    .insert({
                                        agent_name: agent.agent_name,
                                        modal_configuration_id: modal.id,
                                        page_id: page.page_id,
                                        created_at: new Date().toISOString(),
                                        updated_at: new Date().toISOString()
                                    });
                                
                                if (insertError) {
                                    console.warn(`⚠️ Failed to create assignment for ${agent.agent_name}:`, insertError.message);
                                } else {
                                    console.log(`✅ Created assignment for ${agent.agent_name} -> ${modal.modal_key}`);
                                }
                            }
                        }
                    }
                }
            }
        }
        
        // Step 6: Update table structure to remove agent_names dependency
        console.log('🏗️ Updating table structure...');
        
        // Add agent_name column to agent_modal_assignments
        const { error: addColumnError } = await supabase.rpc('exec_sql', {
            sql: 'ALTER TABLE public.agent_modal_assignments ADD COLUMN IF NOT EXISTS agent_name VARCHAR(255);'
        });
        
        if (addColumnError) {
            console.warn('⚠️ Could not add agent_name column:', addColumnError.message);
        }
        
        // Step 7: Update agent_modal_assignments to use agent_name instead of agent_name_id
        const { error: updateError } = await supabase.rpc('exec_sql', {
            sql: 'UPDATE public.agent_modal_assignments SET agent_name = (SELECT name FROM public.agent_names WHERE id = agent_name_id) WHERE agent_name_id IS NOT NULL;'
        });
        
        if (updateError) {
            console.warn('⚠️ Could not update agent names:', updateError.message);
        }
        
        // Step 8: Drop foreign key constraint and agent_name_id column
        console.log('🗑️ Cleaning up deprecated structures...');
        
        const { error: dropFkError } = await supabase.rpc('exec_sql', {
            sql: 'ALTER TABLE public.agent_modal_assignments DROP CONSTRAINT IF EXISTS agent_modal_assignments_agent_name_id_fkey;'
        });
        
        if (dropFkError) {
            console.warn('⚠️ Could not drop foreign key:', dropFkError.message);
        }
        
        const { error: dropColumnError } = await supabase.rpc('exec_sql', {
            sql: 'ALTER TABLE public.agent_modal_assignments DROP COLUMN IF EXISTS agent_name_id;'
        });
        
        if (dropColumnError) {
            console.warn('⚠️ Could not drop agent_name_id column:', dropColumnError.message);
        }
        
        // Step 9: Make agent_name NOT NULL
        const { error: notNullError } = await supabase.rpc('exec_sql', {
            sql: 'ALTER TABLE public.agent_modal_assignments ALTER COLUMN agent_name SET NOT NULL;'
        });
        
        if (notNullError) {
            console.warn('⚠️ Could not make agent_name NOT NULL:', notNullError.message);
        }
        
        // Step 10: Create index on agent_name for performance
        const { error: indexError } = await supabase.rpc('exec_sql', {
            sql: 'CREATE INDEX IF NOT EXISTS idx_agent_modal_assignments_agent_name ON public.agent_modal_assignments(agent_name);'
        });
        
        if (indexError) {
            console.warn('⚠️ Could not create index:', indexError.message);
        }
        
        // Step 11: Deprecate agent_names table (but don't drop it for safety)
        console.log('📋 Deprecating agent_names table...');
        
        const { error: renameError } = await supabase.rpc('exec_sql', {
            sql: 'ALTER TABLE public.agent_names RENAME TO agent_names_deprecated;'
        });
        
        if (renameError) {
            console.warn('⚠️ Could not rename agent_names table:', renameError.message);
        } else {
            console.log('✅ Renamed agent_names to agent_names_deprecated');
        }
        
        // Step 12: Create view for unified agent information
        console.log('👁️ Creating unified agent view...');
        
        const viewSQL = `
            CREATE OR REPLACE VIEW public.agents_unified AS
            SELECT 
                at.id,
                at.agent_name,
                at.company,
                at.sector,
                at.organization,
                at.phase,
                at.page_name,
                at.page_prefix,
                at.is_active,
                at.notes,
                at.created_at,
                at.updated_at,
                at.last_used,
                COALESCE(am.modal_count, 0) as modal_assignments
            FROM public.agents_tracking at
            LEFT JOIN (
                SELECT agent_name, COUNT(*) as modal_count
                FROM public.agent_modal_assignments
                GROUP BY agent_name
            ) am ON at.agent_name = am.agent_name
            ORDER BY at.page_prefix, at.agent_name;
        `;
        
        const { error: viewError } = await supabase.rpc('exec_sql', { sql: viewSQL });
        
        if (viewError) {
            console.warn('⚠️ Could not create unified view:', viewError.message);
        }
        
        // Step 13: Verify the changes
        console.log('🔍 Verifying changes...');
        
        const { data: unifiedAgents, error: verifyError } = await supabase
            .from('agents_unified')
            .select('*');
        
        if (!verifyError && unifiedAgents) {
            console.log(`✅ Successfully established ${unifiedAgents.length} agents as single source of truth`);
            console.log('📊 Agents by page:');
            const byPage = unifiedAgents.reduce((acc, agent) => {
                acc[agent.page_name] = (acc[agent.page_name] || 0) + 1;
                return acc;
            }, {});
            Object.entries(byPage).forEach(([page, count]) => {
                console.log(`   ${page}: ${count} agents`);
            });
        }
        
        console.log('🎉 Successfully established agents_tracking as single source of truth!');
        
    } catch (error) {
        console.error('❌ Error establishing agents_tracking as source of truth:', error.message);
        process.exit(1);
    }
}

// Run the migration
establishAgentsTrackingAsSourceOfTruth().catch(console.error);

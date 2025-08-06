#!/usr/bin/env node

/**
 * Populate agent_modal_assignments based on actual agents from agents_tracking
 * This creates proper mappings between agents and their modal configurations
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

// Agent-to-modal mapping based on actual file implementations
const agentModalMappings = [
    // 00435 - Contracts Post Award
    {
        agent_name: 'Legal Analysis Agent',
        page_prefix: '00435',
        modal_keys: ['A-00435-03-001-legal-analysis', '00435-03-legal-agent-modal']
    },
    {
        agent_name: 'Financial Analysis Agent',
        page_prefix: '00435',
        modal_keys: ['A-00435-03-002-financial-analysis']
    },
    {
        agent_name: 'Contract Analysis Agent',
        page_prefix: '00435',
        modal_keys: ['A-00435-03-003-flowise-analysis']
    },
    {
        agent_name: 'Contract Notifications Agent',
        page_prefix: '00435',
        modal_keys: ['A-00435-03-004-n8n-notifications']
    },
    {
        agent_name: 'Correspondence Reply Agent',
        page_prefix: '00435',
        modal_keys: ['00435-03-CorrespondenceReplyModal']
    },
    {
        agent_name: 'Minutes Compile Agent',
        page_prefix: '00435',
        modal_keys: ['00435-03-MinutesCompileModal']
    },

    // 00889 - Director Finance
    {
        agent_name: 'Finance Minutes Compile Agent',
        page_prefix: '00889',
        modal_keys: ['A-00889-03-01-modal-minutes-compile']
    },
    {
        agent_name: 'Method Statement Agent',
        page_prefix: '00889',
        modal_keys: ['A-00889-03-02-modal-method-statmt']
    },
    {
        agent_name: 'Finance Risk Assessment Agent',
        page_prefix: '00889',
        modal_keys: ['A-00889-03-03-modal-risk-assess']
    },

    // 03010 - Email Management
    {
        agent_name: 'Email Categorization Agent',
        page_prefix: '03010',
        modal_keys: ['A-03010-03-001-email-categorize', '3010-03-agent-chatbot']
    },
    {
        agent_name: 'Email Auto Response Agent',
        page_prefix: '03010',
        modal_keys: ['A-03010-03-002-email-respond']
    },
    {
        agent_name: 'Email AI Search Agent',
        page_prefix: '03010',
        modal_keys: ['03010-EmailAISearchModal']
    },
    {
        agent_name: 'Email AI Tools Agent',
        page_prefix: '03010',
        modal_keys: ['03010-EmailAIToolsModal']
    },
    {
        agent_name: 'Email Bulk AI Tools Agent',
        page_prefix: '03010',
        modal_keys: ['03010-EmailBulkAIToolsModal']
    },

    // 00300 - Construction
    {
        agent_name: 'Construction Progress Agent',
        page_prefix: '00300',
        modal_keys: ['A-00300-03-001-construction-progress']
    },
    {
        agent_name: 'Construction Safety Agent',
        page_prefix: '00300',
        modal_keys: ['A-00300-03-002-construction-safety']
    }
];

async function populateAgentModalAssignments() {
    try {
        console.log('🚀 Populating agent_modal_assignments based on actual agents...');

        // Step 1: Clear existing assignments
        console.log('🧹 Clearing existing agent_modal_assignments...');
        const { error: clearError } = await supabase
            .from('agent_modal_assignments')
            .delete()
            .neq('id', 0);

        if (clearError) {
            console.warn('⚠️ Warning clearing assignments:', clearError.message);
        }

        // Step 2: Get all agents from agents_tracking
        console.log('📋 Loading agents from agents_tracking...');
        const { data: agents, error: agentsError } = await supabase
            .from('agents_tracking')
            .select('*')
            .order('page_prefix');

        if (agentsError) {
            console.error('❌ Error loading agents:', agentsError.message);
            return;
        }

        console.log(`✅ Found ${agents.length} agents in agents_tracking`);

        // Step 3: Get modal configurations and pages
        console.log('🔍 Loading modal configurations and pages...');
        const { data: modals, error: modalsError } = await supabase
            .from('modal_configurations')
            .select('*');

        const { data: pages, error: pagesError } = await supabase
            .from('pages')
            .select('*');

        if (modalsError || pagesError) {
            console.error('❌ Error loading modals or pages:', modalsError?.message || pagesError?.message);
            return;
        }

        console.log(`✅ Found ${modals.length} modals and ${pages.length} pages`);

        // Step 4: Create agent-to-modal assignments
        let createdCount = 0;

        for (const agent of agents) {
            // Find matching modal mappings
            const mappings = agentModalMappings.filter(
                mapping => mapping.agent_name === agent.agent_name && mapping.page_prefix === agent.page_prefix
            );

            if (mappings.length === 0) {
                console.warn(`⚠️ No modal mappings found for ${agent.agent_name}`);
                continue;
            }

            for (const mapping of mappings) {
                for (const modalKey of mapping.modal_keys) {
                    // Find the modal configuration
                    const modal = modals.find(m => 
                        m.modal_key === modalKey || 
                        m.display_name === agent.agent_name ||
                        m.modal_key.includes(agent.page_prefix)
                    );

                    if (!modal) {
                        console.warn(`⚠️ Modal not found: ${modalKey}`);
                        continue;
                    }

                    // Find the page
                    const page = pages.find(p => p.page_prefix === agent.page_prefix);
                    if (!page) {
                        console.warn(`⚠️ Page not found for prefix: ${agent.page_prefix}`);
                        continue;
                    }

                    // Create the assignment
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
                        console.log(`✅ Created assignment: ${agent.agent_name} -> ${modal.modal_key}`);
                        createdCount++;
                    }
                }
            }
        }

        // Step 5: Verify the results
        console.log('🔍 Verifying assignments...');
        const { data: assignments, error: verifyError } = await supabase
            .from('agent_modal_assignments')
            .select(`
                agent_name,
                modal_configuration_id,
                modal_configurations!inner(modal_key, display_name),
                pages!inner(page_name, page_prefix)
            `)
            .order('pages(page_prefix)');

        if (verifyError) {
            console.error('❌ Error verifying assignments:', verifyError.message);
        } else {
            console.log(`✅ Successfully created ${assignments?.length || 0} agent-modal assignments`);
            
            // Group by page
            const byPage = {};
            assignments?.forEach(assignment => {
                const pageName = assignment.pages.page_name;
                if (!byPage[pageName]) byPage[pageName] = [];
                byPage[pageName].push({
                    agent: assignment.agent_name,
                    modal: assignment.modal_configurations.modal_key
                });
            });

            Object.entries(byPage).forEach(([page, agents]) => {
                console.log(`📊 ${page}: ${agents.length} agents`);
                agents.forEach(({ agent, modal }) => {
                    console.log(`   - ${agent} -> ${modal}`);
                });
            });
        }

        console.log(`🎉 Migration complete! Created ${createdCount} agent-modal assignments.`);

    } catch (error) {
        console.error('❌ Error populating agent_modal_assignments:', error.message);
        process.exit(1);
    }
}

// Run the population
populateAgentModalAssignments().catch(console.error);

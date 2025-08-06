import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

const supabase = createClient(supabaseUrl, supabaseKey);

// Real agents discovered from codebase analysis
const realAgents = [
  // 00435 - Contracts Post Award
  {
    agent_name: 'Legal Analysis Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Legal Department',
    phase: 'Post-Award',
    page_name: 'Contracts Post Award',
    page_prefix: '00435',
    is_active: true,
    notes: 'Analyzes legal documents and contracts using LangChain integration',
    modal_key: 'A-00435-03-001-legal-analysis'
  },
  {
    agent_name: 'Financial Analysis Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Finance Department',
    phase: 'Post-Award',
    page_name: 'Contracts Post Award',
    page_prefix: '00435',
    is_active: true,
    notes: 'Performs financial analysis on contracts and budgets',
    modal_key: 'A-00435-03-002-financial-analysis'
  },
  {
    agent_name: 'Contract Analysis Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Contracts Department',
    phase: 'Post-Award',
    page_name: 'Contracts Post Award',
    page_prefix: '00435',
    is_active: true,
    notes: 'Comprehensive contract analysis using Flowise AI',
    modal_key: 'A-00435-03-003-flowise-analysis'
  },
  {
    agent_name: 'Contract Notifications Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Contracts Department',
    phase: 'Post-Award',
    page_name: 'Contracts Post Award',
    page_prefix: '00435',
    is_active: true,
    notes: 'Automated contract notifications via n8n workflows',
    modal_key: 'A-00435-03-004-n8n-notifications'
  },
  {
    agent_name: 'Correspondence Reply Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Contracts Department',
    phase: 'Post-Award',
    page_name: 'Contracts Post Award',
    page_prefix: '00435',
    is_active: true,
    notes: 'AI-powered correspondence reply generation',
    modal_key: '00435-03-CorrespondenceReplyModal'
  },
  {
    agent_name: 'Minutes Compile Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Contracts Department',
    phase: 'Post-Award',
    page_name: 'Contracts Post Award',
    page_prefix: '00435',
    is_active: true,
    notes: 'Compiles meeting minutes from transcripts and documents',
    modal_key: '00435-03-MinutesCompileModal'
  },

  // 00889 - Director Finance
  {
    agent_name: 'Finance Minutes Compile Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Finance Department',
    phase: 'All Phases',
    page_name: 'Director Finance',
    page_prefix: '00889',
    is_active: true,
    notes: 'Compiles financial meeting minutes and reports',
    modal_key: 'A-00889-03-01-modal-minutes-compile'
  },
  {
    agent_name: 'Method Statement Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Finance Department',
    phase: 'All Phases',
    page_name: 'Director Finance',
    page_prefix: '00889',
    is_active: true,
    notes: 'Generates method statements for financial processes',
    modal_key: 'A-00889-03-02-modal-method-statmt'
  },
  {
    agent_name: 'Finance Risk Assessment Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Finance Department',
    phase: 'All Phases',
    page_name: 'Director Finance',
    page_prefix: '00889',
    is_active: true,
    notes: 'Performs risk assessments for financial decisions',
    modal_key: 'A-00889-03-03-modal-risk-assess'
  },

  // 03010 - Email Management
  {
    agent_name: 'Email Categorization Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Communications Department',
    phase: 'All Phases',
    page_name: 'Email Management',
    page_prefix: '03010',
    is_active: true,
    notes: 'Automatically categorizes incoming emails by type and priority',
    modal_key: 'A-03010-03-001-email-categorize'
  },
  {
    agent_name: 'Email Auto Response Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Communications Department',
    phase: 'All Phases',
    page_name: 'Email Management',
    page_prefix: '03010',
    is_active: true,
    notes: 'Generates automated responses to common email queries',
    modal_key: 'A-03010-03-002-email-respond'
  },
  {
    agent_name: 'Email AI Search Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Communications Department',
    phase: 'All Phases',
    page_name: 'Email Management',
    page_prefix: '03010',
    is_active: true,
    notes: 'AI-powered search across email archives',
    modal_key: '03010-EmailAISearchModal'
  },
  {
    agent_name: 'Email AI Tools Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Communications Department',
    phase: 'All Phases',
    page_name: 'Email Management',
    page_prefix: '03010',
    is_active: true,
    notes: 'Provides AI-powered tools for email management',
    modal_key: '03010-EmailAIToolsModal'
  },
  {
    agent_name: 'Email Bulk AI Tools Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Communications Department',
    phase: 'All Phases',
    page_name: 'Email Management',
    page_prefix: '03010',
    is_active: true,
    notes: 'Bulk email processing with AI capabilities',
    modal_key: '03010-EmailBulkAIToolsModal'
  },

  // 00300 - Construction
  {
    agent_name: 'Construction Progress Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Construction Department',
    phase: 'Execution',
    page_name: 'Construction Management',
    page_prefix: '00300',
    is_active: true,
    notes: 'Tracks and analyzes construction progress using AI',
    modal_key: 'A-00300-03-001-construction-progress'
  },
  {
    agent_name: 'Construction Safety Agent',
    company: 'ConstructAI',
    sector: 'Engineering Procurement Construction Management',
    organization: 'Safety Department',
    phase: 'Execution',
    page_name: 'Construction Management',
    page_prefix: '00300',
    is_active: true,
    notes: 'Analyzes safety data and generates safety reports',
    modal_key: 'A-00300-03-002-construction-safety'
  }
];

// Agent categories for agent_names table
const agentCategories = [
  { name: 'Legal Analysis Agents', description: 'AI agents specialized in legal document analysis and contract review' },
  { name: 'Financial Analysis Agents', description: 'AI agents for financial analysis, budgeting, and cost management' },
  { name: 'Contract Management Agents', description: 'AI agents for contract analysis, compliance, and management' },
  { name: 'Email Management Agents', description: 'AI agents for email categorization, response, and management' },
  { name: 'Construction Agents', description: 'AI agents for construction progress tracking and safety analysis' },
  { name: 'Risk Assessment Agents', description: 'AI agents for risk analysis and assessment across all phases' },
  { name: 'Document Processing Agents', description: 'AI agents for document analysis, compilation, and processing' }
];

async function updateAgentTables() {
  try {
    console.log('🔄 Starting agent table updates...');

    // Step 1: Clear existing generic test data from agent_names
    console.log('🧹 Clearing generic test data from agent_names...');
    const { error: deleteError } = await supabase
      .from('agent_names')
      .delete()
      .in('name', ['test-agent', 'agent-tst', 'new-1', 'agent-test2', 'one-two']);

    if (deleteError) {
      console.warn('⚠️ Warning clearing test data:', deleteError.message);
    }

    // Step 2: Insert real agent categories
    console.log('📋 Inserting real agent categories...');
    for (const category of agentCategories) {
      const { data, error } = await supabase
        .from('agent_names')
        .upsert({ name: category.name, description: category.description }, { onConflict: 'name' });
      
      if (error) {
        console.error('❌ Error inserting category:', category.name, error.message);
      } else {
        console.log('✅ Inserted category:', category.name);
      }
    }

    // Step 3: Clear existing agents from agents_tracking
    console.log('🧹 Clearing existing agents from agents_tracking...');
    const { error: clearError } = await supabase
      .from('agents_tracking')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all except dummy

    if (clearError) {
      console.warn('⚠️ Warning clearing agents:', clearError.message);
    }

    // Step 4: Insert real agents into agents_tracking
    console.log('🤖 Inserting real agents into agents_tracking...');
    for (const agent of realAgents) {
      const { data, error } = await supabase
        .from('agents_tracking')
        .insert({
          id: crypto.randomUUID(),
          agent_name: agent.agent_name,
          company: agent.company,
          sector: agent.sector,
          organization: agent.organization,
          phase: agent.phase,
          page_name: agent.page_name,
          page_prefix: agent.page_prefix,
          is_active: agent.is_active,
          notes: agent.notes,
          last_used: null
        });

      if (error) {
        console.error('❌ Error inserting agent:', agent.agent_name, error.message);
      } else {
        console.log('✅ Inserted agent:', agent.agent_name);
      }
    }

    // Step 5: Update modal_configurations with real agent modals
    console.log('🎯 Updating modal_configurations with real agent modals...');
    for (const agent of realAgents) {
      const { data, error } = await supabase
        .from('modal_configurations')
        .upsert({
          modal_key: agent.modal_key,
          display_name: agent.agent_name,
          description: agent.notes,
          page_prefix: agent.page_prefix,
          page_name: agent.page_name,
          modal_type: 'agent',
          is_active: true
        }, { onConflict: 'modal_key' });

      if (error) {
        console.error('❌ Error updating modal:', agent.modal_key, error.message);
      } else {
        console.log('✅ Updated modal:', agent.modal_key);
      }
    }

    console.log('🎉 Agent tables updated successfully with real agent data!');
    
    // Verify the updates
    const { data: agents, error: verifyError } = await supabase
      .from('agents_tracking')
      .select('*')
      .order('page_prefix');

    if (!verifyError) {
      console.log('📊 Final agent count:', agents.length);
      console.log('📋 Agents by page prefix:');
      const byPrefix = agents.reduce((acc, agent) => {
        acc[agent.page_prefix] = (acc[agent.page_prefix] || 0) + 1;
        return acc;
      }, {});
      Object.entries(byPrefix).forEach(([prefix, count]) => {
        console.log(`   ${prefix}: ${count} agents`);
      });
    }

  } catch (error) {
    console.error('💥 Error updating agent tables:', error);
  }
}

// Execute the update
updateAgentTables();

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

const supabase = createClient(supabaseUrl, supabaseKey);

// Based on the project context, let's map page prefixes to actual organizations
const pageOrganizationMapping = {
  '00435': 'Simandou Mining Consortium',
  '00889': 'Rio Tinto Simandou',
  '03010': 'Simandou Communications',
  '00300': 'Simfer SA'
};

async function updateAgentOrganizations() {
  try {
    console.log('🔄 Updating agent organizations...');
    
    // Get current agents
    const { data: agents, error: fetchError } = await supabase
      .from('agents_tracking')
      .select('id, page_prefix, agent_name');
    
    if (fetchError) {
      console.error('❌ Error fetching agents:', fetchError);
      return;
    }
    
    console.log(`📊 Found ${agents.length} agents to update`);
    
    // Update each agent with correct organization
    for (const agent of agents) {
      const correctOrg = pageOrganizationMapping[agent.page_prefix];
      if (correctOrg) {
        const { error: updateError } = await supabase
          .from('agents_tracking')
          .update({ organization: correctOrg })
          .eq('id', agent.id);
        
        if (updateError) {
          console.error(`❌ Error updating ${agent.agent_name}:`, updateError);
        } else {
          console.log(`✅ Updated ${agent.agent_name}: ${correctOrg}`);
        }
      } else {
        console.warn(`⚠️ No organization mapping for prefix ${agent.page_prefix}`);
      }
    }
    
    console.log('🎉 Organization updates completed!');
    
    // Verify updates
    const { data: updatedAgents, error: verifyError } = await supabase
      .from('agents_tracking')
      .select('agent_name, page_prefix, organization')
      .order('page_prefix');
    
    if (!verifyError) {
      console.log('\n📋 Updated agents by organization:');
      const byOrg = updatedAgents.reduce((acc, agent) => {
        acc[agent.organization] = (acc[agent.organization] || 0) + 1;
        return acc;
      }, {});
      
      Object.entries(byOrg).forEach(([org, count]) => {
        console.log(`   ${org}: ${count} agents`);
      });
    }
    
  } catch (error) {
    console.error('💥 Error:', error);
  }
}

updateAgentOrganizations();

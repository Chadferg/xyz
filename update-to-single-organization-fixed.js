import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

const supabase = createClient(supabaseUrl, supabaseKey);

async function updateToSingleOrganization() {
  try {
    console.log('🔄 Updating all agents to use single EPCM organization...');
    
    // Get current agents
    const { data: agents, error: fetchError } = await supabase
      .from('agents_tracking')
      .select('id, agent_name, organization');
    
    if (fetchError) {
      console.error('❌ Error fetching agents:', fetchError);
      return;
    }
    
    console.log(`📊 Found ${agents.length} agents to update`);
    
    // Update all agents to use "Organisation - EPCM"
    for (const agent of agents) {
      const { error: updateError } = await supabase
        .from('agents_tracking')
        .update({ organization: 'Organisation - EPCM' })
        .eq('id', agent.id);
      
      if (updateError) {
        console.error(`❌ Error updating ${agent.agent_name}:`, updateError);
      } else {
        console.log(`✅ Updated ${agent.agent_name}`);
      }
    }
    
    console.log('🎉 All agents updated to use Organisation - EPCM');
    
    // Verify updates
    const { data: updatedAgents, error: verifyError } = await supabase
      .from('agents_tracking')
      .select('agent_name, organization')
      .order('page_prefix');
    
    if (!verifyError) {
      console.log('\n📋 Verification:');
      const uniqueOrgs = [...new Set(updatedAgents.map(agent => agent.organization))];
      console.log(`   Unique organizations: ${uniqueOrgs.join(', ')}`);
      console.log(`   Total agents: ${updatedAgents.length}`);
    }
    
  } catch (error) {
    console.error('💥 Error:', error);
  }
}

updateToSingleOrganization();

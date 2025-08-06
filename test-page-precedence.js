import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testPagePrecedence() {
  console.log('=== Testing Page Precedence Functionality ===\n');
  
  try {
    // Test 1: Create a collaboration with page_precedence = 'host'
    console.log('1. Creating collaboration with page_precedence = "host"');
    
    const { data: orgs, error: orgsError } = await supabase
      .from('organizations')
      .select('id, name')
      .limit(2);
    
    if (orgsError) throw orgsError;
    
    if (orgs.length < 2) {
      console.log('❌ Need at least 2 organizations for testing');
      return;
    }
    
    const primaryOrg = orgs[0];
    const collaboratingOrg = orgs[1];
    
    console.log(`   Primary Org: ${primaryOrg.name} (${primaryOrg.id})`);
    console.log(`   Collaborating Org: ${collaboratingOrg.name} (${collaboratingOrg.id})`);
    
    // Create collaboration with page precedence
    const { data: collaboration, error: collabError } = await supabase
      .from('organization_collaborations')
      .insert({
        primary_organization_id: primaryOrg.id,
        collaborating_organization_id: collaboratingOrg.id,
        shared_sections: ['00300', '00800'],
        agent_sharing_permissions: ['construction-agent'],
        page_precedence: 'host'
      })
      .select()
      .single();
    
    if (collabError) throw collabError;
    
    console.log('✅ Collaboration created with page_precedence = "host"');
    console.log(`   Collaboration ID: ${collaboration.id}`);
    console.log(`   Page Precedence: ${collaboration.page_precedence}`);
    
    // Test 2: Update collaboration to page_precedence = 'collaborator'
    console.log('\n2. Updating collaboration to page_precedence = "collaborator"');
    
    const { data: updatedCollaboration, error: updateError } = await supabase
      .from('organization_collaborations')
      .update({ page_precedence: 'collaborator' })
      .eq('id', collaboration.id)
      .select()
      .single();
    
    if (updateError) throw updateError;
    
    console.log('✅ Collaboration updated with page_precedence = "collaborator"');
    console.log(`   Updated Page Precedence: ${updatedCollaboration.page_precedence}`);
    
    // Test 3: Verify the page_precedence field is stored correctly
    console.log('\n3. Verifying page_precedence field in database');
    
    const { data: verifiedCollaboration, error: verifyError } = await supabase
      .from('organization_collaborations')
      .select('page_precedence')
      .eq('id', collaboration.id)
      .single();
    
    if (verifyError) throw verifyError;
    
    console.log(`✅ Page precedence verified: ${verifiedCollaboration.page_precedence}`);
    
    if (verifiedCollaboration.page_precedence === 'collaborator') {
      console.log('✅ Page precedence functionality working correctly');
    } else {
      console.log('❌ Page precedence not stored correctly');
    }
    
    // Test 4: Clean up - delete the test collaboration
    console.log('\n4. Cleaning up test collaboration');
    
    const { error: deleteError } = await supabase
      .from('organization_collaborations')
      .delete()
      .eq('id', collaboration.id);
    
    if (deleteError) {
      console.log('⚠️  Warning: Could not delete test collaboration');
    } else {
      console.log('✅ Test collaboration deleted');
    }
    
    console.log('\n=== Page Precedence Test Complete ===');
    
  } catch (error) {
    console.error('❌ Error testing page precedence:', error);
  }
}

// Run the test
testPagePrecedence().then(() => {
  console.log('\nTest completed');
  process.exit(0);
}).catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});

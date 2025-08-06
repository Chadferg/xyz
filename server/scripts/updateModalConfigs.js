import { getSupabaseClient } from '../src/utils/supabaseClient.js';

const supabase = getSupabaseClient();

async function updateModalConfigs() {
  try {
    // Get all 00435 modals
    const { data: modals, error } = await supabase
      .from('modal_configurations')
      .select('*')
      .or('component_path.like.%@pages/00435-contracts-post-award%');
    
    if (error) throw error;
    
    console.log(`Found ${modals.length} 00435 modals to update`);
    
    // Update each modal component_path
    for (const modal of modals) {
      const newPath = modal.component_path.replace(
        /@pages\/00435-contracts-post-award\/components\/modals\/(00435-)?/,
        '@pages/00435-contracts-post-award/components/modals/00435-01-'
      );
      
      const { error: updateError } = await supabase
        .from('modal_configurations')
        .update({ component_path: newPath })
        .eq('id', modal.id);
        
      if (updateError) throw updateError;
      console.log(`Updated modal ${modal.id}: ${modal.path} → ${newPath}`);
    }
    
    console.log('Successfully updated all modal configurations');
  } catch (err) {
    console.error('Error updating modal configurations:', err);
  }
}

updateModalConfigs();

import { getSupabase } from './server/src/utils/supabase-server-client.js';

async function testPromptRetrieval() {
  try {
    console.log('🧪 Testing prompt retrieval for contracts_drawing_comparison_default...');

    const supabase = getSupabase();

    const { data, error } = await supabase
      .from('prompts')
      .select('content')
      .eq('key', 'contracts_drawing_comparison_default')
      .single();

    if (error) {
      console.error('❌ Error fetching prompt:', error);
      return;
    }

    if (!data) {
      console.warn('⚠️ No prompt found with key contracts_drawing_comparison_default');
      return;
    }

    console.log('✅ Prompt found!');
    console.log('📝 Prompt content length:', data.content.length);
    console.log('📄 First 500 characters of prompt:');
    console.log(data.content.substring(0, 500) + '...');

    // Check if it contains the detailed room analysis structure
    const hasRoomAnalysis = /room.*alphabetical|doors.*windows.*positions|comparison.*drawings/i.test(data.content);
    console.log('🎯 Has detailed room analysis structure:', hasRoomAnalysis);

    if (hasRoomAnalysis) {
      console.log('✅ The existing prompt appears to be properly configured!');
    } else {
      console.log('⚠️ The prompt may need updating for detailed room analysis');
    }

  } catch (error) {
    console.error('💥 Error in test:', error);
  }
}

testPromptRetrieval();

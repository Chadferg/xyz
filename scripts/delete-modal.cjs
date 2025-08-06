const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function deleteModal() {
  const { data, error } = await supabase
    .from('modal_configurations')
    .delete()
    .eq('modal_key', 'A-0900-03-01-modal-summarize-doc-input');

  if (error) {
    console.error('Error deleting modal:', error);
  } else {
    console.log('Modal deleted successfully:', data);
  }
}

deleteModal();

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function checkProjectStages() {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      console.error('Missing Supabase environment variables');
      console.log('SUPABASE_URL:', supabaseUrl ? 'Set' : 'Missing');
      console.log('SUPABASE_ANON_KEY:', supabaseKey ? 'Set' : 'Missing');
      return;
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    console.log('Connected to Supabase');
    
    // Check what's in dropdown_options table
    const { data: allDropdownOptions, error: allError } = await supabase
      .from('dropdown_options')
      .select('*');
    
    if (allError) {
      console.error('Error fetching all dropdown options:', allError);
    } else {
      console.log('All dropdown options:', JSON.stringify(allDropdownOptions, null, 2));
    }
    
    // Check specifically for project_stage type
    const { data: projectStages, error: stageError } = await supabase
      .from('dropdown_options')
      .select('id, name, type')
      .eq('type', 'project_stage');
    
    if (stageError) {
      console.error('Error fetching project stages:', stageError);
    } else {
      console.log('Project stages found:', JSON.stringify(projectStages, null, 2));
      console.log('Number of project stages:', projectStages ? projectStages.length : 0);
    }
    
  } catch (error) {
    console.error('Connection error:', error);
  }
}

checkProjectStages();

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Supabase URL:', supabaseUrl);
console.log('Service Key exists:', !!supabaseServiceKey);

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

try {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  
  console.log('Attempting to connect to Supabase...');
  
  // Test connection by fetching projects
  const { data: projects, error: projectsError } = await supabase
    .from('projects')
    .select('id, name, project_code')
    .eq('status', 'active')
    .limit(5);
  
  if (projectsError) {
    console.error('Error fetching projects:', projectsError);
    process.exit(1);
  }
  
  console.log('Supabase connection successful!');
  console.log('Found projects:', projects.length);
  
  if (projects.length === 0) {
    console.log('No active projects found. Please create some projects first.');
    process.exit(0);
  }
  
  // Use the first project for sample data
  const firstProject = projects[0];
  console.log(`\nInserting sample timesheet descriptions for project: ${firstProject.name} (${firstProject.id})`);
  
  const sampleDescriptions = [
    {
      project_id: firstProject.id,
      code: 'ENG-001',
      description: 'Engineering Design Review',
      category: 'Engineering'
    },
    {
      project_id: firstProject.id,
      code: 'ENG-002',
      description: 'Structural Analysis',
      category: 'Engineering'
    },
    {
      project_id: firstProject.id,
      code: 'CON-001',
      description: 'Site Supervision',
      category: 'Construction'
    },
    {
      project_id: firstProject.id,
      code: 'PRO-001',
      description: 'Project Management',
      category: 'Project Management'
    }
  ];
  
  // Insert the sample data
  const { data: insertedData, error: insertError } = await supabase
    .from('timesheet_descriptions')
    .insert(sampleDescriptions)
    .select();
  
  if (insertError) {
    console.error('Error inserting sample data:', insertError);
    // Check if it's a duplicate key error (data might already exist)
    if (insertError.code === '23505') {
      console.log('Sample data may already exist. Trying to fetch existing data...');
      const { data: existingData, error: fetchError } = await supabase
        .from('timesheet_descriptions')
        .select('*')
        .eq('project_id', firstProject.id)
        .limit(5);
      
      if (fetchError) {
        console.error('Error fetching existing data:', fetchError);
      } else {
        console.log('Found existing timesheet descriptions:', existingData.length);
        console.log('Sample existing data:', existingData.slice(0, 3));
      }
    }
  } else {
    console.log('✅ Successfully inserted sample timesheet descriptions:', insertedData.length);
  }
  
  // Test querying the data
  console.log('\nTesting data retrieval...');
  const { data: testData, error: testError } = await supabase
    .from('timesheet_descriptions')
    .select('id, project_id, code, description, category, is_active')
    .eq('project_id', firstProject.id)
    .order('category')
    .order('code')
    .limit(10);
  
  if (testError) {
    console.error('Error testing data retrieval:', testError);
  } else {
    console.log('✅ Data retrieval successful!');
    console.log('Retrieved descriptions:', testData.length);
    testData.forEach(desc => {
      console.log(`  ${desc.code} - ${desc.description} (${desc.category})`);
    });
  }
  
  console.log('\n✅ Sample data insertion test completed successfully!');
  console.log('\nNext steps:');
  console.log('1. Open the timesheet page in your browser');
  console.log('2. You should see the project dropdown populated');
  console.log('3. Select a project to see the associated task descriptions');
  console.log('4. Test adding timesheet entries with the new functionality');
  
} catch (error) {
  console.error('Failed to connect to Supabase:', error);
  process.exit(1);
}

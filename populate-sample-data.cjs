const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function populateSampleData() {
  console.log('Populating sample data for entities tables...');
  
  try {
    // First, check if tables already have data
    const [companiesCheck, organisationsCheck, projectsCheck, projectPhasesCheck] = await Promise.all([
      supabase.from('companies').select('id').limit(1),
      supabase.from('organisations').select('id').limit(1),
      supabase.from('projects').select('id').limit(1),
      supabase.from('project_phases').select('id').limit(1)
    ]);

    // Populate companies if empty
    if (!companiesCheck.data || companiesCheck.data.length === 0) {
      console.log('Populating companies table...');
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .insert([
          { name: 'Simandou Iron Ore Project', description: 'Main project company' },
          { name: 'Rio Tinto', description: 'Mining company' },
          { name: 'Chalco Iron Ore Holdings', description: 'Chinese partner' },
          { name: 'Government of Guinea', description: 'Government entity' },
          { name: 'EPCM Contractor', description: 'Engineering, Procurement, Construction Management' }
        ])
        .select();
      
      if (companiesError) {
        console.error('Error inserting companies:', companiesError);
      } else {
        console.log(`✅ Inserted ${companiesData.length} companies`);
      }
    } else {
      console.log('✅ Companies table already has data');
    }

    // Populate organisations if empty
    if (!organisationsCheck.data || organisationsCheck.data.length === 0) {
      console.log('Populating organisations table...');
      const { data: organisationsData, error: organisationsError } = await supabase
        .from('organisations')
        .insert([
          { name: 'EPCM Contractor', description: 'Engineering, Procurement, Construction Management' },
          { name: 'Mining Operations', description: 'Mining operations team' },
          { name: 'Infrastructure Development', description: 'Infrastructure development team' },
          { name: 'Environmental & Social', description: 'Environmental and social compliance' },
          { name: 'Project Management Office', description: 'Central project coordination' }
        ])
        .select();
      
      if (organisationsError) {
        console.error('Error inserting organisations:', organisationsError);
      } else {
        console.log(`✅ Inserted ${organisationsData.length} organisations`);
      }
    } else {
      console.log('✅ Organisations table already has data');
    }

    // Populate projects if empty
    if (!projectsCheck.data || projectsCheck.data.length === 0) {
      console.log('Populating projects table...');
      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .insert([
          { name: 'Simandou Blocks 3&4', description: 'Main iron ore mining project', status: 'active' },
          { name: 'Infrastructure Development', description: 'Railway and port infrastructure', status: 'active' },
          { name: 'Community Development', description: 'Local community programs', status: 'active' },
          { name: 'Environmental Compliance', description: 'Environmental monitoring and compliance', status: 'active' },
          { name: 'Mine Development', description: 'Mine construction and development', status: 'planning' }
        ])
        .select();
      
      if (projectsError) {
        console.error('Error inserting projects:', projectsError);
      } else {
        console.log(`✅ Inserted ${projectsData.length} projects`);
      }
    } else {
      console.log('✅ Projects table already has data');
    }

    // Populate project_phases if empty
    if (!projectPhasesCheck.data || projectPhasesCheck.data.length === 0) {
      console.log('Populating project_phases table...');
      const { data: projectPhasesData, error: projectPhasesError } = await supabase
        .from('project_phases')
        .insert([
          { name: 'Pre-Development', description: 'Initial planning and feasibility studies', phase_order: 1 },
          { name: 'Development', description: 'Construction and development phase', phase_order: 2 },
          { name: 'Operations', description: 'Operational phase', phase_order: 3 },
          { name: 'Closure', description: 'Mine closure and rehabilitation', phase_order: 4 },
          { name: 'Feasibility Study', description: 'Detailed feasibility analysis', phase_order: 0 }
        ])
        .select();
      
      if (projectPhasesError) {
        console.error('Error inserting project_phases:', projectPhasesError);
      } else {
        console.log(`✅ Inserted ${projectPhasesData.length} project phases`);
      }
    } else {
      console.log('✅ Project phases table already has data');
    }

    // Verify data was inserted by checking counts
    console.log('\nVerifying data insertion...');
    const [companiesCount, organisationsCount, projectsCount, projectPhasesCount] = await Promise.all([
      supabase.from('companies').select('id', { count: 'exact' }),
      supabase.from('organisations').select('id', { count: 'exact' }),
      supabase.from('projects').select('id', { count: 'exact' }),
      supabase.from('project_phases').select('id', { count: 'exact' })
    ]);

    console.log(`Companies: ${companiesCount.count} records`);
    console.log(`Organisations: ${organisationsCount.count} records`);
    console.log(`Projects: ${projectsCount.count} records`);
    console.log(`Project Phases: ${projectPhasesCount.count} records`);

    console.log('\n✅ Sample data population completed successfully!');

  } catch (error) {
    console.error('❌ Error populating sample data:', error);
  }
}

populateSampleData().catch(console.error);

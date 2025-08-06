const { createClient } = require('@supabase/supabase-js')

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_KEY
const supabase = createClient(supabaseUrl, supabaseKey)

async function createCandidateEvaluationTable() {
  // First create the table
  const { data: createData, error: createError } = await supabase.rpc('create_table_if_not_exists', {
    table_name: 'a_01500_hr_candidate_evaluation',
    table_schema: `
      id uuid primary key default gen_random_uuid(),
      submission_date timestamp,
      first_name text,
      surname text,
      phone text,
      city text,
      province_state text,
      country text,
      job_reference_no text,
      discipline text,
      email text,
      educational text,
      job_history text,
      skills text,
      summarize text,
      vote numeric,
      consideration text
    `
  })

  if (createError) {
    console.error('Error creating table:', createError)
    return
  }

  // Then insert test data
  const { data: insertData, error: insertError } = await supabase
    .from('a_01500_hr_candidate_evaluation')
    .insert([
      {
        submission_date: new Date(),
        first_name: 'John',
        surname: 'Doe',
        phone: '1234567890',
        city: 'Johannesburg',
        province_state: 'Gauteng',
        country: 'South Africa',
        job_reference_no: 'REF001',
        discipline: 'Engineering',
        email: 'john.doe@example.com',
        educational: 'BSc Computer Science',
        job_history: '5 years software development',
        skills: 'JavaScript, React, Node.js',
        summarize: 'Experienced software engineer',
        vote: 1,
        consideration: 'Strong candidate'
      },
      {
        submission_date: new Date(),
        first_name: 'Jane',
        surname: 'Smith',
        phone: '0987654321',
        city: 'Cape Town',
        province_state: 'Western Cape',
        country: 'South Africa',
        job_reference_no: 'REF002',
        discipline: 'Design',
        email: 'jane.smith@example.com',
        educational: 'BA Graphic Design',
        job_history: '3 years UI/UX design',
        skills: 'Figma, Adobe Suite',
        summarize: 'Creative designer',
        vote: 1,
        consideration: 'Potential hire'
      },
      {
        submission_date: new Date(),
        first_name: 'Mike',
        surname: 'Johnson',
        phone: '5551234567',
        city: 'Durban',
        province_state: 'KwaZulu-Natal',
        country: 'South Africa',
        job_reference_no: 'REF003',
        discipline: 'Management',
        email: 'mike.johnson@example.com',
        educational: 'MBA',
        job_history: '10 years project management',
        skills: 'Leadership, Agile',
        summarize: 'Seasoned manager',
        vote: 0,
        consideration: 'Needs further review'
      }
    ])

  if (insertError) {
    console.error('Error inserting test data:', insertError)
    return
  }

  console.log('Successfully created table and inserted 3 test records')
}

createCandidateEvaluationTable()

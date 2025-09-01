import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

// Create Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Sample scope of work data from the CSV
const scopeOfWorkData = [
  {
    id: '880e8400-e29b-41d4-a716-446655440001',
    title: 'Heavy Mining Equipment Procurement',
    description: 'Purchase of 12 CAT 789C mining trucks, 4 CAT 6050 excavators, and supporting equipment for Phase 1 mining operations. Includes spare parts packages and maintenance contracts.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'active',
    priority: 'high',
    estimated_cost: 85000000.00,
    target_completion_date: '2024-12-31',
    assigned_to: '660e8400-e29b-41d4-a716-446655440003',
    scope_type: 'purchase_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440002',
    title: 'Port Jetty Construction Services',
    description: 'Marine construction work order for deep water jetty capable of handling 400m ore carriers. Includes dredging, pile driving, and concrete works.',
    project_id: '550e8400-e29b-41d4-a716-446655440002',
    status: 'draft',
    priority: 'high',
    estimated_cost: 125000000.00,
    target_completion_date: '2025-08-15',
    assigned_to: '660e8400-e29b-41d4-a716-446655440001',
    scope_type: 'work_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440003',
    title: 'Railway Track and Signaling System',
    description: 'Supply of 650km of railway track materials including rails, sleepers, ballast, and complete signaling system. Standard gauge heavy haul specification.',
    project_id: '550e8400-e29b-41d4-a716-446655440003',
    status: 'planning',
    priority: 'medium',
    estimated_cost: 420000000.00,
    target_completion_date: '2025-12-31',
    assigned_to: '660e8400-e29b-41d4-a716-446655440002',
    scope_type: 'purchase_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440004',
    title: 'Community Resettlement Services',
    description: 'Comprehensive village relocation services including new housing construction, school and clinic facilities, water and sanitation infrastructure.',
    project_id: '550e8400-e29b-41d4-a716-446655440004',
    status: 'active',
    priority: 'high',
    estimated_cost: 75000000.00,
    target_completion_date: '2025-06-30',
    assigned_to: '660e8400-e29b-41d4-a716-446655440004',
    scope_type: 'service_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440005',
    title: 'Power Generation Equipment',
    description: 'Supply and installation of 150MW thermal power plant including generators, transformers, switch gear, and control systems.',
    project_id: '550e8400-e29b-41d4-a716-446655440005',
    status: 'planning',
    priority: 'high',
    estimated_cost: 180000000.00,
    target_completion_date: '2026-09-30',
    assigned_to: '660e8400-e29b-41d4-a716-446655440003',
    scope_type: 'purchase_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440006',
    title: 'Mine Site Clearing and Preparation',
    description: 'Land clearing, topsoil removal and stockpiling, access road construction, and initial mine pit development works.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'completed',
    priority: 'medium',
    estimated_cost: 35000000.00,
    target_completion_date: '2024-06-30',
    assigned_to: '660e8400-e29b-41d4-a716-446655440005',
    scope_type: 'work_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440007',
    title: 'Ore Processing Plant Equipment',
    description: 'Complete ore processing facility including crushers, screens, conveyors, and beneficiation equipment. Target capacity 95Mtpa.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'active',
    priority: 'high',
    estimated_cost: 950000000.00,
    target_completion_date: '2026-03-31',
    assigned_to: '660e8400-e29b-41d4-a716-446655440001',
    scope_type: 'purchase_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440008',
    title: 'Environmental Impact Monitoring',
    description: 'Ongoing environmental monitoring services including air quality, water quality, noise levels, and biodiversity assessments.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'active',
    priority: 'medium',
    estimated_cost: 12000000.00,
    target_completion_date: '2027-12-31',
    assigned_to: '660e8400-e29b-41d4-a716-446655440008',
    scope_type: 'service_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440009',
    title: 'Mine Operations IT Systems',
    description: 'Complete IT infrastructure including mine planning software, fleet management systems, communications networks, and data centers.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'draft',
    priority: 'medium',
    estimated_cost: 25000000.00,
    target_completion_date: '2025-03-31',
    assigned_to: '660e8400-e29b-41d4-a716-446655440003',
    scope_type: 'purchase_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440010',
    title: 'Site Security and Access Control',
    description: 'Comprehensive security services including perimeter fencing, access control systems, security personnel, and emergency response.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'active',
    priority: 'high',
    estimated_cost: 18000000.00,
    target_completion_date: '2025-01-31',
    assigned_to: '660e8400-e29b-41d4-a716-446655440004',
    scope_type: 'service_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440011',
    title: 'Employee Accommodation Camp',
    description: 'Construction and operation of accommodation facilities for 2,500 mine workers including dormitories, dining facilities, recreation center, and medical clinic.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'active',
    priority: 'high',
    estimated_cost: 65000000.00,
    target_completion_date: '2024-11-30',
    assigned_to: '660e8400-e29b-41d4-a716-446655440002',
    scope_type: 'work_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440012',
    title: 'Heavy Equipment Maintenance Contract',
    description: '5-year maintenance service agreement for all mining fleet including preventive maintenance, repairs, and parts supply.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'draft',
    priority: 'medium',
    estimated_cost: 95000000.00,
    target_completion_date: '2025-06-30',
    assigned_to: '660e8400-e29b-41d4-a716-446655440006',
    scope_type: 'service_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440013',
    title: 'Access Road Upgrade and Maintenance',
    description: 'Upgrade existing access roads and construct new haul roads within mine site. Includes ongoing maintenance services.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'completed',
    priority: 'medium',
    estimated_cost: 28000000.00,
    target_completion_date: '2024-08-31',
    assigned_to: '660e8400-e29b-41d4-a716-446655440005',
    scope_type: 'work_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440014',
    title: 'Water Treatment and Management Systems',
    description: 'Water treatment facility, distribution systems, and waste water management for mine operations and accommodation camps.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'planning',
    priority: 'high',
    estimated_cost: 45000000.00,
    target_completion_date: '2025-09-30',
    assigned_to: '660e8400-e29b-41d4-a716-446655440008',
    scope_type: 'purchase_order'
  },
  {
    id: '880e8400-e29b-41d4-a716-446655440015',
    title: 'Operator Training and Certification',
    description: 'Comprehensive training program for equipment operators, safety personnel, and technical staff. Includes ongoing certification programs.',
    project_id: '550e8400-e29b-41d4-a716-446655440001',
    status: 'active',
    priority: 'medium',
    estimated_cost: 8500000.00,
    target_completion_date: '2025-12-31',
    assigned_to: '660e8400-e29b-41d4-a716-446655440004',
    scope_type: 'service_order'
  }
];

async function populateScopeOfWorkData() {
  console.log('=== Populating Scope of Work Data ===\n');

  try {
    // First, let's check if data already exists
    console.log('1. Checking if scope_of_work table has data...');
    const { data: existingData, error: countError } = await supabase
      .from('scope_of_work')
      .select('id')
      .limit(1);

    if (countError) {
      console.log('   ❌ Error checking existing data:', countError.message);
      return;
    }

    if (existingData && existingData.length > 0) {
      console.log('   ✅ Data already exists in scope_of_work table');
      console.log('   Found', existingData.length, 'existing records');
      return;
    }

    console.log('   📝 No existing data found, proceeding with population...');

    // Insert the scope of work data
    console.log('\n2. Inserting scope of work data...');
    
    // Add timestamps to each record
    const dataWithTimestamps = scopeOfWorkData.map(record => ({
      ...record,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));

    const { data: insertedData, error: insertError } = await supabase
      .from('scope_of_work')
      .insert(dataWithTimestamps)
      .select();

    if (insertError) {
      console.log('   ❌ Insert failed:', insertError.message);
      return;
    }

    console.log('   ✅ Successfully inserted', insertedData.length, 'scope of work records');
    
    // Verify the data was inserted
    console.log('\n3. Verifying inserted data...');
    const { data: verifiedData, error: verifyError } = await supabase
      .from('scope_of_work')
      .select('id, title, status, project_id')
      .order('created_at', { ascending: false })
      .limit(5);

    if (verifyError) {
      console.log('   ❌ Verification failed:', verifyError.message);
    } else {
      console.log('   ✅ Verification successful');
      console.log('   Retrieved', verifiedData.length, 'records');
      verifiedData.forEach((scope, index) => {
        console.log(`     ${index + 1}. ${scope.title} (${scope.status})`);
      });
    }

  } catch (error) {
    console.error('Fatal error:', error.message);
    console.error('Stack:', error.stack);
  }

  console.log('\n=== Data Population Complete ===');
}

populateScopeOfWorkData();

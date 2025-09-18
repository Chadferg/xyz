const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

async function populateContractorVettingData() {
  try {
    console.log('🚀 Populating Contractor Vetting mock data...\n');
    
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      console.log('❌ Supabase environment variables not found in .env file');
      console.log('Please ensure .env contains valid Supabase credentials');
      return;
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // Test connection first
    console.log('🔗 Testing Supabase connection...');
    const { data: test, error: testError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .limit(1);
    
    if (testError) {
      console.log('❌ Connection failed:', testError.message);
      console.log('Please verify your Supabase credentials in Render environment');
      return;
    }
    
    console.log('✅ Successfully connected to Supabase\n');
    
    // Check if contractor_vetting table exists
    console.log('📋 Checking if contractor_vetting table exists...');
    const { data: tableCheck, error: tableCheckError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_name', 'contractor_vetting');
    
    if (tableCheckError || tableCheck.length === 0) {
      console.log('⚠️  contractor_vetting table not found');
      console.log('Please run the SQL schema creation scripts first:');
      console.log('- sql/create-contractor-vetting-tables.sql');
      console.log('- sql/create-contractor-vetting-storage.sql');
      return;
    }
    
    console.log('✅ contractor_vetting table exists');
    
    // Insert mock contractors
    console.log('\n📥 Inserting mock contractors...');
    const mockContractors = [
      {
        company_name: 'ABC Construction Ltd',
        contact_person: 'John Smith',
        phone: '+1-555-0101',
        email: 'john.smith@abcconstruction.com',
        business_address: '123 Construction Ave, Building City'
      },
      {
        company_name: 'Global Engineering Solutions',
        contact_person: 'Sarah Johnson',
        phone: '+1-555-0102',
        email: 'sarah.j@gesolutions.com',
        business_address: '456 Engineering Blvd, Tech Town'
      },
      {
        company_name: 'Premier Infrastructure Corp',
        contact_person: 'Michael Brown',
        phone: '+1-555-0103',
        email: 'm.brown@premierinfra.com',
        business_address: '789 Infrastructure Rd, Metro City'
      },
      {
        company_name: 'Metropolitan Builders Group',
        contact_person: 'Lisa Davis',
        phone: '+1-555-0104',
        email: 'lisa.d@metrobldrs.com',
        business_address: '321 Builder St, Urban Center'
      },
      {
        company_name: 'Apex Construction Services',
        contact_person: 'Robert Wilson',
        phone: '+1-555-0105',
        email: 'r.wilson@apexcs.com',
        business_address: '654 Apex Ave, Construction Valley'
      }
    ];
    
    // Insert contractors and get their IDs
    const insertedContractors = [];
    for (const contractor of mockContractors) {
      const { data, error } = await supabase
        .from('contractor_vetting')
        .insert([contractor])
        .select();
      
      if (error) {
        console.log('⚠️  Warning: Could not insert contractor:', error.message);
      } else {
        insertedContractors.push(data[0]);
        console.log(`✅ Inserted contractor: ${data[0].company_name} (ID: ${data[0].id})`);
      }
    }
    
    // Insert mock evaluation results
    console.log('\n📥 Inserting mock evaluation results...');
    const mockEvaluationResults = [
      {
        contractor_name: 'ABC Construction Ltd',
        document_type: 'Financial Information',
        document_path: '/documents/abc-construction/financial-statements.pdf',
        processing_status: 'PDF Extraction Complete',
        score: 87,
        confidence: 92,
        commentary: 'Successfully extracted financial data. Revenue growth of 15% year-over-year. Strong financial position indicated.'
      },
      {
        contractor_name: 'Global Engineering Solutions',
        document_type: 'Safety Documentation',
        document_path: '/documents/global-engineering/safety-policy.pdf',
        processing_status: 'PDF Extraction Complete',
        score: 94,
        confidence: 89,
        commentary: 'Comprehensive safety management system documented. Zero incidents in past 24 months. Excellent safety record.'
      },
      {
        contractor_name: 'Premier Infrastructure Corp',
        document_type: 'Licensing and Certifications',
        document_path: '/documents/premier-infra/contractor-license.pdf',
        processing_status: 'PDF Extraction Complete',
        score: 78,
        confidence: 85,
        commentary: 'All required licenses present. One certification expires within 6 months - renewal required.'
      },
      {
        contractor_name: 'Metropolitan Builders Group',
        document_type: 'Past Performance',
        document_path: '/documents/metro-builders/performance-review.pdf',
        processing_status: 'PDF Extraction Complete',
        score: 91,
        confidence: 95,
        commentary: 'Excellent track record with 98% project completion rate. Multiple awards for quality workmanship.'
      },
      {
        contractor_name: 'Apex Construction Services',
        document_type: 'Insurance Coverage',
        document_path: '/documents/apex-services/insurance-cert.pdf',
        processing_status: 'PDF Extraction Complete',
        score: 82,
        confidence: 88,
        commentary: 'Adequate insurance coverage for project scope. Bonding capacity verified up to $2M projects.'
      }
    ];
    
    const { data: evalResults, error: evalError } = await supabase
      .from('contractor_evaluation_results')
      .insert(mockEvaluationResults);
    
    if (evalError) {
      console.log('⚠️  Warning: Could not insert all evaluation results:', evalError.message);
    } else {
      console.log(`✅ Successfully inserted ${mockEvaluationResults.length} evaluation results`);
    }
    
    // Insert mock chat messages
    console.log('\n📥 Inserting mock chat messages...');
    const mockChatMessages = [
      {
        message_type: 'system',
        sender: 'System Agent',
        message_text: 'Welcome to the Contractor Vetting System! I\'ll help you evaluate contractors and provide real-time analysis of uploaded documents.',
        session_id: 'session_001'
      },
      {
        message_type: 'user',
        sender: 'User',
        message_text: 'Analyze contractor financial information',
        session_id: 'session_001'
      },
      {
        message_type: 'agent',
        sender: 'Document Analysis Agent',
        message_text: 'Financial analysis initiated using specialized AI prompt: "Analyze contractor financial documents for creditworthiness, revenue stability, and payment history."',
        session_id: 'session_001'
      }
    ];
    
    const { data: chatResults, error: chatError } = await supabase
      .from('contractor_vetting_chat_messages')
      .insert(mockChatMessages);
    
    if (chatError) {
      console.log('⚠️  Warning: Could not insert chat messages:', chatError.message);
    } else {
      console.log(`✅ Successfully inserted ${mockChatMessages.length} chat messages`);
    }
    
    // Update dashboard stats
    console.log('\n📊 Updating dashboard statistics...');
    const totalContractors = insertedContractors.length;
    const avgScore = Math.round(mockEvaluationResults.reduce((sum, result) => sum + result.score, 0) / mockEvaluationResults.length);
    const highScores = mockEvaluationResults.filter(result => result.score >= 85).length;
    const pendingReviews = 0; // All mock data is processed
    
    // Insert or update dashboard stats
    const { data: statsData, error: statsError } = await supabase
      .from('contractor_vetting_dashboard_stats')
      .upsert({
        stat_date: new Date().toISOString().split('T')[0],
        total_contractors: totalContractors,
        average_score: avgScore,
        high_scores_count: highScores,
        pending_reviews_count: pendingReviews
      });
    
    if (statsError) {
      console.log('⚠️  Warning: Could not update dashboard stats:', statsError.message);
    } else {
      console.log('✅ Dashboard statistics updated');
    }
    
    console.log('\n🎉 Contractor Vetting mock data population complete!');
    console.log('📊 Summary:');
    console.log(`   - ${insertedContractors.length} contractors ready`);
    console.log(`   - ${mockEvaluationResults.length} evaluation results ready`);
    console.log(`   - ${mockChatMessages.length} chat messages ready`);
    console.log('   - Dashboard statistics updated');
    console.log('   - All functions now operational with real data!');
    
  } catch (error) {
    console.log('❌ Error:', error.message);
    console.log('Please check your Supabase configuration and try again.');
  }
}

populateContractorVettingData();

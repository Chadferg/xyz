const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

async function createMockSuppliers() {
  try {
    console.log('Creating mock suppliers data...');
    
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      console.log('❌ Supabase environment variables not found');
      console.log('Creating mock data in local arrays instead...');
      
      // Generate mock suppliers data
      const mockSuppliers = [
        {
          id: 'sup_001',
          name: 'ABC Construction Ltd',
          contact_person: 'John Smith',
          email: 'john.smith@abcconstruction.com',
          phone: '+1-555-0101',
          website: 'www.abcconstruction.com',
          supplier_type: 'contractor',
          goods_services: 'General construction services',
          approval_status: 'approved',
          project_id: 'proj_001',
          project_name: 'Office Complex Alpha',
          registration_date: '2024-01-15',
          last_activity: new Date().toISOString(),
          rating: 4.8,
          completed_projects: 15,
          address: '123 Construction Ave, Building City',
          tax_number: 'TX-123456789',
          compliance_status: 'compliant'
        },
        {
          id: 'sup_002',
          name: 'Global Engineering Solutions',
          contact_person: 'Sarah Johnson',
          email: 'sarah.j@gesolutions.com',
          phone: '+1-555-0102',
          website: 'www.gesolutions.com',
          supplier_type: 'contractor',
          goods_services: 'Engineering and design services',
          approval_status: 'approved',
          project_id: 'proj_002',
          project_name: 'Residential Tower Beta',
          registration_date: '2024-02-20',
          last_activity: new Date().toISOString(),
          rating: 4.9,
          completed_projects: 22,
          address: '456 Engineering Blvd, Tech Town',
          tax_number: 'TX-987654321',
          compliance_status: 'compliant'
        },
        {
          id: 'sup_003',
          name: 'Premier Infrastructure Corp',
          contact_person: 'Michael Brown',
          email: 'm.brown@premierinfra.com',
          phone: '+1-555-0103',
          website: 'www.premierinfra.com',
          supplier_type: 'contractor',
          goods_services: 'Infrastructure development',
          approval_status: 'pending',
          project_id: null,
          project_name: 'Unassigned',
          registration_date: '2024-03-10',
          last_activity: new Date().toISOString(),
          rating: 4.5,
          completed_projects: 8,
          address: '789 Infrastructure Rd, Metro City',
          tax_number: 'TX-456789123',
          compliance_status: 'pending_review'
        },
        {
          id: 'sup_004',
          name: 'Metropolitan Builders Group',
          contact_person: 'Lisa Davis',
          email: 'lisa.d@metrobldrs.com',
          phone: '+1-555-0104',
          website: 'www.metrobuilders.com',
          supplier_type: 'contractor',
          goods_services: 'Commercial building construction',
          approval_status: 'approved',
          project_id: 'proj_004',
          project_name: 'Shopping Center Delta',
          registration_date: '2024-01-30',
          last_activity: new Date().toISOString(),
          rating: 4.7,
          completed_projects: 12,
          address: '321 Builder St, Urban Center',
          tax_number: 'TX-321654987',
          compliance_status: 'compliant'
        },
        {
          id: 'sup_005',
          name: 'Apex Construction Services',
          contact_person: 'Robert Wilson',
          email: 'r.wilson@apexcs.com',
          phone: '+1-555-0105',
          website: 'www.apexcs.com',
          supplier_type: 'contractor',
          goods_services: 'Specialized construction services',
          approval_status: 'under_review',
          project_id: null,
          project_name: 'Unassigned',
          registration_date: '2024-04-05',
          last_activity: new Date().toISOString(),
          rating: 4.3,
          completed_projects: 6,
          address: '654 Apex Ave, Construction Valley',
          tax_number: 'TX-789456123',
          compliance_status: 'under_review'
        },
        {
          id: 'sup_006',
          name: 'Quality Materials Supply Co',
          contact_person: 'Jennifer Lee',
          email: 'j.lee@qualitymaterials.com',
          phone: '+1-555-0106',
          website: 'www.qualitymaterials.com',
          supplier_type: 'materials',
          goods_services: 'Construction materials and supplies',
          approval_status: 'approved',
          project_id: 'proj_001',
          project_name: 'Office Complex Alpha',
          registration_date: '2024-02-15',
          last_activity: new Date().toISOString(),
          rating: 4.6,
          completed_projects: 18,
          address: '987 Materials Way, Supply Town',
          tax_number: 'TX-654321789',
          compliance_status: 'compliant'
        },
        {
          id: 'sup_007',
          name: 'Tech Equipment Rentals',
          contact_person: 'David Miller',
          email: 'd.miller@techequip.com',
          phone: '+1-555-0107',
          website: 'www.techequip.com',
          supplier_type: 'equipment',
          goods_services: 'Heavy equipment rental services',
          approval_status: 'approved',
          project_id: 'proj_003',
          project_name: 'Industrial Park Gamma',
          registration_date: '2024-03-22',
          last_activity: new Date().toISOString(),
          rating: 4.4,
          completed_projects: 9,
          address: '147 Equipment Dr, Industrial Zone',
          tax_number: 'TX-147258369',
          compliance_status: 'compliant'
        }
      ];
      
      console.log('✅ Generated 7 mock suppliers:');
      mockSuppliers.forEach(supplier => {
        console.log(`- ${supplier.name} (${supplier.supplier_type}) - ${supplier.approval_status}`);
      });
      
      // Also generate mock evaluation results for contractor vetting
      const mockEvaluationResults = [
        {
          id: 'eval_001',
          contractor: 'ABC Construction Ltd',
          documentType: 'Financial Information',
          path: '/documents/abc-construction/financial-statements.pdf',
          processing: 'PDF Extraction Complete',
          score: 87,
          confidence: 92,
          commentary: 'Successfully extracted financial data. Revenue growth of 15% year-over-year. Strong financial position indicated.'
        },
        {
          id: 'eval_002',
          contractor: 'Global Engineering Solutions',
          documentType: 'Safety Documentation',
          path: '/documents/global-engineering/safety-policy.pdf',
          processing: 'PDF Extraction Complete',
          score: 94,
          confidence: 89,
          commentary: 'Comprehensive safety management system documented. Zero incidents in past 24 months. Excellent safety record.'
        },
        {
          id: 'eval_003',
          contractor: 'Premier Infrastructure Corp',
          documentType: 'Licensing and Certifications',
          path: '/documents/premier-infra/contractor-license.pdf',
          processing: 'PDF Extraction Complete',
          score: 78,
          confidence: 85,
          commentary: 'All required licenses present. One certification expires within 6 months - renewal required.'
        },
        {
          id: 'eval_004',
          contractor: 'Metropolitan Builders Group',
          documentType: 'Past Performance',
          path: '/documents/metro-builders/performance-review.pdf',
          processing: 'PDF Extraction Complete',
          score: 91,
          confidence: 95,
          commentary: 'Excellent track record with 98% project completion rate. Multiple awards for quality workmanship.'
        },
        {
          id: 'eval_005',
          contractor: 'Apex Construction Services',
          documentType: 'Insurance Coverage',
          path: '/documents/apex-services/insurance-cert.pdf',
          processing: 'PDF Extraction Complete',
          score: 82,
          confidence: 88,
          commentary: 'Adequate insurance coverage for project scope. Bonding capacity verified up to $2M projects.'
        }
      ];
      
      console.log('\n✅ Generated 5 mock evaluation results:');
      mockEvaluationResults.forEach(result => {
        console.log(`- ${result.contractor}: ${result.documentType} (${result.score}%)`);
      });
      
      console.log('\n📋 Mock data structure ready for implementation:');
      console.log('- Suppliers table with 7 sample contractors and suppliers');
      console.log('- Evaluation results for contractor vetting system');
      console.log('- Data includes all fields needed by both pages');
      
      return { suppliers: mockSuppliers, evaluations: mockEvaluationResults };
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // Try to create suppliers table if it doesn't exist
    console.log('Attempting to create suppliers table...');
    
    const { error: tableError } = await supabase.rpc('create_suppliers_table');
    
    if (tableError) {
      console.log('Note: Could not create suppliers table automatically');
    }
    
    // Insert mock suppliers
    const mockSuppliers = [
      {
        name: 'ABC Construction Ltd',
        contact_person: 'John Smith',
        email: 'john.smith@abcconstruction.com',
        phone: '+1-555-0101',
        website: 'www.abcconstruction.com',
        supplier_type: 'contractor',
        goods_services: 'General construction services',
        approval_status: 'approved',
        project_id: 'proj_001',
        project_name: 'Office Complex Alpha',
        registration_date: '2024-01-15',
        last_activity: new Date().toISOString(),
        rating: 4.8,
        completed_projects: 15,
        address: '123 Construction Ave, Building City',
        tax_number: 'TX-123456789',
        compliance_status: 'compliant'
      }
      // Add more suppliers as needed
    ];
    
    const { data, error } = await supabase
      .from('suppliers')
      .insert(mockSuppliers);
    
    if (error) {
      console.log('Error inserting mock data:', error.message);
    } else {
      console.log('✅ Successfully inserted mock suppliers data');
    }
    
  } catch (error) {
    console.log('Error:', error.message);
  }
}

createMockSuppliers();

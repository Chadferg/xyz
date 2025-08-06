const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.REACT_APP_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSchema() {
  try {
    const { data, error } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable, column_default')
      .eq('table_schema', 'public')
      .eq('table_name', 'modal_configurations')
      .order('ordinal_position');
    
    if (error) {
      console.error('Error:', error);
      return;
    }
    
    console.log('Current modal_configurations table schema:');
    console.log('==========================================');
    data.forEach((col, index) => {
      console.log(`${index + 1}. ${col.column_name} (${col.data_type}) - Nullable: ${col.is_nullable} - Default: ${col.column_default || 'None'}`);
    });
    console.log(`\nTotal columns in database: ${data.length}`);
    
    // Compare with expected columns from CSV
    const expectedColumns = [
      'id', 'modal_key', 'display_name', 'component_path', 'description', 
      'target_page_prefix', 'chatbot_id', 'integration_type', 'interaction_style', 
      'is_legacy', 'created_at', 'updated_at', 'target_state', 'sector', 
      'sector_id', 'created_by', 'updated_by', 'is_active', 'is_deleted', 
      'sort_order', 'tags', 'metadata', 'modal_type'
    ];
    
    const currentColumns = data.map(col => col.column_name);
    const missingColumns = expectedColumns.filter(col => !currentColumns.includes(col));
    
    if (missingColumns.length > 0) {
      console.log('\n❌ MISSING COLUMNS:');
      console.log('===================');
      missingColumns.forEach(col => console.log(`- ${col}`));
    } else {
      console.log('\n✅ All expected columns are present!');
    }
    
    // Test modal creation payload
    console.log('\n🧪 TESTING MODAL CREATION PAYLOAD:');
    console.log('==================================');
    
    const testPayload = {
      modal_key: 'test_modal_key',
      display_name: 'Test Modal',
      description: 'Test modal description',
      component_path: '/components/modal/test-modal.js',
      target_page_prefix: '00180',
      integration_type: 'standard',
      interaction_style: 'modal',
      target_state: 'active',
      modal_type: 'agent',
      is_active: true,
      is_deleted: false,
      sort_order: 0,
      tags: [],
      metadata: {},
      created_by: null, // This will be set by the API
      updated_by: null  // This will be set by the API
    };
    
    console.log('Test payload structure:');
    Object.keys(testPayload).forEach(key => {
      const hasColumn = currentColumns.includes(key);
      console.log(`${hasColumn ? '✅' : '❌'} ${key}: ${JSON.stringify(testPayload[key])}`);
    });
    
  } catch (error) {
    console.error('Connection error:', error.message);
  }
}

checkSchema();

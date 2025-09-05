/**
 * Database Tables Check Script
 * Verifies database connection and lists available tables
 * Helps debug routing template population issues
 */

import { getSupabaseClient } from '../src/utils/supabaseClient.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function checkDatabaseTables() {
  console.log('🔍 Checking database connection and available tables...\n');

  try {
    const supabase = getSupabaseClient();

    if (!supabase) {
      console.error('❌ Unable to get Supabase client. Check your environment variables:');
      console.log('   - SUPABASE_URL:', process.env.SUPABASE_URL ? '✅ Set' : '❌ Missing');
      console.log('   - SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ Set' : '❌ Missing');
      console.log('   - DEV_UI_ONLY_BYPASS:', process.env.DEV_UI_ONLY_BYPASS || 'not set');
      return;
    }

    // Test basic connection
    console.log('🔗 Testing database connection...');
    const { data: testData, error: testError } = await supabase
      .from('user_management')
      .select('user_id, email')
      .limit(1);

    if (testError) {
      console.error('❌ Database connection test failed:', testError.message);

      // Try a simpler table that should always exist
      console.log('\n🔄 Trying simpler table...');
      const { data: simpleTest, error: simpleError } = await supabase
        .from('sectors')
        .select('sector_id, sector_name')
        .limit(1);

      if (simpleError) {
        console.error('❌ Basic table check failed:', simpleError.message);
        return;
      } else {
        console.log('✅ Basic connection successful');
      }
    } else {
      console.log('✅ Database connection successful');
      console.log('📊 User management table accessible');
    }

    // Check routing system tables
    console.log('\n📋 Checking routing system tables...');

    const routingTables = [
      'document_routing_templates',
      'routing_template_steps',
      'routing_step_participants',
      'document_routing_workflows',
      'workflow_routing_steps',
      'routing_step_actions',
      'document_routing_history',
      'routing_notifications'
    ];

    for (const table of routingTables) {
      try {
        const { count, error } = await supabase
          .from(table)
          .select('*', { count: 'exact', head: true });

        if (error) {
          console.log(`❌ ${table}: ${error.message}`);
        } else {
          console.log(`✅ ${table}: ${count || 0} records`);
        }
      } catch (e) {
        console.log(`❓ ${table}: Unable to check (${e.message})`);
      }
    }

    // Check user management table
    console.log('\n👤 Checking user management...');
    try {
      const { count, error } = await supabase
        .from('user_management')
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.log(`❌ user_management: ${error.message}`);
      } else {
        console.log(`✅ user_management: ${count || 0} users`);
      }
    } catch (e) {
      console.log(`❓ user_management: Unable to check (${e.message})`);
    }

    // Check if sample data needs to be inserted
    console.log('\n📝 Checking if sample data is needed...');
    try {
      const { count, error } = await supabase
        .from('document_routing_templates')
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.log(`❌ Cannot check template data: ${error.message}`);
      } else if (count === 0 || count === null) {
        console.log('💡 No routing templates found!');
        console.log('\n📋 To populate with sample data, run:');
        console.log('   psql -f server/sql/enhanced_routing_system_schema.sql');
        console.log('   psql -f server/sql/sample_routing_data.sql');
      } else {
        console.log(`✅ Found ${count} existing routing templates`);

        // Show some template data
        const { data: templates, error: templatesError } = await supabase
          .from('document_routing_templates')
          .select('id, template_name, document_type, is_active')
          .limit(5);

        if (!templatesError && templates) {
          console.log('\n📝 Sample templates:');
          templates.forEach(template => {
            console.log(`   • ${template.template_name} (${template.document_type})`);
          });
        }
      }
    } catch (e) {
      console.log(`❓ Cannot determine if sample data exists (${e.message})`);
    }

  } catch (error) {
    console.error('\n❌ Database check failed:', error);
  }
}

// Environment info
console.log('🌍 Environment Info:');
console.log('   Node.js:', process.version);
console.log('   DEV Environment:', process.env.NODE_ENV === 'development' ? '✅' : '❌');
console.log('   Bypass Mode:', process.env.DEV_UI_ONLY_BYPASS === 'true' ? '✅ ON' : '❌ OFF');
console.log('');

// Run the check
checkDatabaseTables().then(() => {
  console.log('\n✨ Database check complete!');
  process.exit(0);
}).catch((error) => {
  console.error('\n💥 Database check failed with error:', error);
  process.exit(1);
});

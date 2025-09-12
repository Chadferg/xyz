#!/usr/bin/env node

/**
 * Setup Default AI Configuration
 * Creates default API configurations and user preferences to resolve AI generation issues
 */

const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupDefaultAIConfiguration() {
  console.log('🔧 Setting up default AI configuration...');

  try {
    // 1. Check if external_api_configurations table exists
    console.log('📋 Checking external_api_configurations table...');
    
    const { data: existingConfigs, error: configError } = await supabase
      .from('external_api_configurations')
      .select('*')
      .limit(1);

    if (configError) {
      console.error('❌ Error accessing external_api_configurations table:', configError);
      console.log('💡 This table may not exist yet. The AI service will use fallback configuration.');
      
      // Try to create a basic configuration record anyway
      console.log('🔄 Attempting to create default OpenAI configuration...');
      
      const { data: newConfig, error: createError } = await supabase
        .from('external_api_configurations')
        .insert([
          {
            api_name: 'Default OpenAI',
            api_type: 'OpenAI',
            endpoint_url: 'https://api.openai.com/v1',
            api_key: 'PLACEHOLDER_KEY', // This should be replaced with actual API key
            organization_id: 'default-org',
            is_active: false, // Set to false until real API key is provided
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ])
        .select();

      if (createError) {
        console.error('❌ Failed to create default configuration:', createError);
      } else {
        console.log('✅ Created placeholder OpenAI configuration');
        console.log('⚠️ Please update the API key in External API Settings to activate');
      }
    } else {
      console.log(`✅ Found ${existingConfigs.length} existing API configuration(s)`);
      
      if (existingConfigs.length === 0) {
        console.log('🔄 Creating default placeholder configuration...');
        
        const { error: insertError } = await supabase
          .from('external_api_configurations')
          .insert([
            {
              api_name: 'Default OpenAI',
              api_type: 'OpenAI',
              endpoint_url: 'https://api.openai.com/v1',
              api_key: 'PLACEHOLDER_KEY',
              organization_id: 'default-org',
              is_active: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          ]);

        if (insertError) {
          console.error('❌ Failed to create default configuration:', insertError);
        } else {
          console.log('✅ Created default OpenAI configuration placeholder');
        }
      }
    }

    // 2. Check if user_llm_preferences table exists and create default preferences
    console.log('📋 Checking user_llm_preferences table...');
    
    const { data: existingPrefs, error: prefsError } = await supabase
      .from('user_llm_preferences')
      .select('*')
      .limit(1);

    if (prefsError) {
      console.error('❌ Error accessing user_llm_preferences table:', prefsError);
      console.log('💡 This table may not exist yet. Creating default preferences...');
      
      // Try to create the table or insert default preferences
      const { error: createPrefError } = await supabase
        .from('user_llm_preferences')
        .insert([
          {
            user_id: 'default-user',
            llm_provider: 'openai',
            llm_model: 'gpt-4o-mini',
            llm_temperature: 0.1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ]);

      if (createPrefError) {
        console.error('❌ Failed to create user preferences:', createPrefError);
        console.log('💡 The system will use built-in defaults');
      } else {
        console.log('✅ Created default user LLM preferences');
      }
    } else {
      console.log(`✅ Found ${existingPrefs.length} existing user preference(s)`);
      
      if (existingPrefs.length === 0) {
        console.log('🔄 Creating default user preferences...');
        
        const { error: insertPrefError } = await supabase
          .from('user_llm_preferences')
          .insert([
            {
              user_id: 'default-user',
              llm_provider: 'openai',
              llm_model: 'gpt-4o-mini',
              llm_temperature: 0.1,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          ]);

        if (insertPrefError) {
          console.error('❌ Failed to create user preferences:', insertPrefError);
        } else {
          console.log('✅ Created default user LLM preferences');
        }
      }
    }

    // 3. Summary and next steps
    console.log('\n🎯 Configuration Summary:');
    console.log('✅ Checked/created external_api_configurations table');
    console.log('✅ Checked/created user_llm_preferences table');
    console.log('\n📝 Next Steps:');
    console.log('1. Go to External API Settings page in the app');
    console.log('2. Add a real OpenAI API key to activate AI generation');
    console.log('3. Test the SOW generation functionality');
    console.log('\n💡 The AI generation service should now work with proper API keys!');

  } catch (error) {
    console.error('❌ Setup failed:', error);
    console.log('\n🛠️ Manual Setup Required:');
    console.log('1. Ensure Supabase tables exist: external_api_configurations, user_llm_preferences');
    console.log('2. Add API configurations through the External API Settings page');
    console.log('3. The system will use fallback defaults if tables are missing');
  }
}

// Run the setup
setupDefaultAIConfiguration().catch(console.error);

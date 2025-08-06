import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function diagnoseFlowiseConfigSettings() {
  console.log('🔍 DIAGNOSING FLOWISE CONFIGURATION SETTINGS');
  console.log('=' .repeat(60));
  
  try {
    // Step 1: Check our current environment configuration
    console.log('\n📋 Step 1: Current Environment Configuration...');
    console.log('🌐 FLOWISE_URL:', process.env.FLOWISE_API_URL || 'Not set');
    console.log('🔑 FLOWISE_API_KEY:', process.env.FLOWISE_API_KEY ? 'Set (hidden)' : 'Not set');
    console.log('🗄️ SUPABASE_URL:', process.env.SUPABASE_URL || 'Not set');
    console.log('🔐 SUPABASE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Set (hidden)' : 'Not set');
    
    console.log('\n📊 Record Manager Configuration:');
    console.log('🏠 HOST:', process.env.RECORD_MANAGER_HOST || 'Not set');
    console.log('🚪 PORT:', process.env.RECORD_MANAGER_PORT || 'Not set');
    console.log('💾 DATABASE:', process.env.RECORD_MANAGER_DATABASE || 'Not set');
    console.log('👤 USER:', process.env.RECORD_MANAGER_USER || 'Not set');
    console.log('🔒 PASSWORD:', process.env.RECORD_MANAGER_PASSWORD ? 'Set (hidden)' : 'Not set');
    console.log('🏊 POOL_MODE:', process.env.RECORD_MANAGER_POOL_MODE || 'Not set');
    
    // Step 2: Test Flowise API connectivity
    console.log('\n📡 Step 2: Testing Flowise API Connectivity...');
    
    try {
      const healthResponse = await fetch(`${FLOWISE_URL}/api/v1/ping`, {
        headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
      });
      
      console.log(`🏥 Health check status: ${healthResponse.status}`);
      
      if (healthResponse.ok) {
        const healthData = await healthResponse.text();
        console.log('✅ Flowise API is accessible');
        console.log('📄 Response:', healthData);
      } else {
        console.log('❌ Flowise API health check failed');
      }
    } catch (error) {
      console.log('❌ Flowise API connection error:', error.message);
    }
    
    // Step 3: Check document stores configuration
    console.log('\n🏪 Step 3: Checking Document Stores Configuration...');
    
    try {
      const storesResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
        headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
      });
      
      console.log(`📊 Stores response status: ${storesResponse.status}`);
      
      if (storesResponse.ok) {
        const stores = await storesResponse.json();
        console.log(`✅ Found ${stores.length} document stores`);
        
        if (stores.length > 0) {
          const targetStore = stores.find(s => s.id === '977a0660-2843-4ea0-bcd0-37e3194ceb1f');
          if (targetStore) {
            console.log('\n🎯 Target Store Configuration:');
            console.log('📋 ID:', targetStore.id);
            console.log('📝 Name:', targetStore.name);
            console.log('📊 Status:', targetStore.status);
            console.log('🔧 Vector Store Config:', !!targetStore.vectorStoreConfig);
            console.log('🧠 Embedding Config:', !!targetStore.embeddingConfig);
            console.log('📚 Record Manager Config:', !!targetStore.recordManagerConfig);
            
            // Parse and display configurations
            if (targetStore.vectorStoreConfig) {
              try {
                const vectorConfig = JSON.parse(targetStore.vectorStoreConfig);
                console.log('\n🔧 Vector Store Configuration:');
                console.log('  Type:', vectorConfig.name || 'Unknown');
                console.log('  Config keys:', Object.keys(vectorConfig.config || {}));
                
                if (vectorConfig.config) {
                  // Check for database-related settings
                  const dbKeys = ['host', 'port', 'database', 'user', 'password', 'connectionString'];
                  dbKeys.forEach(key => {
                    if (vectorConfig.config[key]) {
                      console.log(`  ${key}:`, key.includes('password') ? 'Set (hidden)' : vectorConfig.config[key]);
                    }
                  });
                }
              } catch (e) {
                console.log('❌ Failed to parse vector store config');
              }
            }
            
            if (targetStore.recordManagerConfig) {
              try {
                const recordConfig = JSON.parse(targetStore.recordManagerConfig);
                console.log('\n📚 Record Manager Configuration:');
                console.log('  Type:', recordConfig.name || 'Unknown');
                console.log('  Config keys:', Object.keys(recordConfig.config || {}));
                
                if (recordConfig.config) {
                  // Check for database-related settings
                  const dbKeys = ['host', 'port', 'database', 'user', 'password', 'connectionString'];
                  dbKeys.forEach(key => {
                    if (recordConfig.config[key]) {
                      console.log(`  ${key}:`, key.includes('password') ? 'Set (hidden)' : recordConfig.config[key]);
                    }
                  });
                }
              } catch (e) {
                console.log('❌ Failed to parse record manager config');
              }
            }
          } else {
            console.log('❌ Target store not found');
          }
        }
      } else {
        console.log('❌ Failed to get document stores');
      }
    } catch (error) {
      console.log('❌ Document stores check error:', error.message);
    }
    
    // Step 4: Test database connectivity patterns
    console.log('\n🔍 Step 4: Database Configuration Analysis...');
    
    console.log('\n📊 Expected PostgreSQL Configuration for Supabase:');
    console.log('✅ Host should be: aws-0-eu-central-1.pooler.supabase.com');
    console.log('✅ Port should be: 6543 (transaction pooler)');
    console.log('✅ Database should be: postgres');
    console.log('✅ User should be: postgres.mseizswoiwyewsidknta');
    console.log('✅ SSL should be: required or prefer');
    console.log('✅ Pool mode should be: transaction');
    
    console.log('\n⚠️ Common SASL Authentication Issues:');
    console.log('❌ Incorrect password or user format');
    console.log('❌ SSL configuration mismatch');
    console.log('❌ Connection pooler vs direct connection confusion');
    console.log('❌ Missing or incorrect SSL certificates');
    console.log('❌ Firewall or network connectivity issues');
    
    // Step 5: Suggest configuration checks
    console.log('\n🔧 Step 5: Configuration Checks to Perform...');
    
    console.log('\n📋 Render Environment Variables to Verify:');
    console.log('1. DATABASE_URL or POSTGRES_URL');
    console.log('2. RECORD_MANAGER_* variables');
    console.log('3. SSL_MODE or SSL_REQUIRE settings');
    console.log('4. Vector store database configuration');
    console.log('5. Record manager database configuration');
    
    console.log('\n🔍 Specific Settings to Check in Render:');
    console.log('✅ POSTGRES_HOST=aws-0-eu-central-1.pooler.supabase.com');
    console.log('✅ POSTGRES_PORT=6543');
    console.log('✅ POSTGRES_DB=postgres');
    console.log('✅ POSTGRES_USER=postgres.mseizswoiwyewsidknta');
    console.log('✅ POSTGRES_PASSWORD=[your-supabase-password]');
    console.log('✅ POSTGRES_SSL=true or POSTGRES_SSL_MODE=require');
    
    console.log('\n🎯 Most Likely Issues:');
    console.log('1. 🔒 SSL configuration mismatch');
    console.log('2. 👤 User format incorrect (should include project reference)');
    console.log('3. 🌐 Using direct connection instead of pooler');
    console.log('4. 🔑 Password encoding or special characters');
    console.log('5. 🏊 Pool mode configuration');
    
  } catch (error) {
    console.error('\n❌ Diagnosis failed:', error.message);
  }
}

diagnoseFlowiseConfigSettings()
  .then(() => {
    console.log('\n✅ Flowise configuration diagnosis complete!');
    console.log('💡 Check the identified configuration issues in your Render environment.');
    console.log('🎯 Focus on PostgreSQL connection settings and SSL configuration.');
  })
  .catch(console.error);

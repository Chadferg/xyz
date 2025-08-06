import { createClient } from '@supabase/supabase-js';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const flowiseUrl = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const flowiseApiKey = process.env.FLOWISE_API_KEY;

/**
 * Sync Flowise document stores with Supabase for centralized monitoring
 */
async function syncFlowiseStores() {
  console.log('🔄 Syncing Flowise Document Stores with Supabase...\n');

  try {
    // 1. Fetch all document stores from Flowise API
    console.log('📡 Fetching document stores from Flowise API...');
    const response = await fetch(`${flowiseUrl}/api/v1/document-store/store`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${flowiseApiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Flowise API error: ${response.status} ${response.statusText}`);
    }

    const flowiseStores = await response.json();
    console.log(`✅ Found ${flowiseStores.length} document stores in Flowise`);

    // 2. Create/update document_stores table with discipline mapping
    for (const store of flowiseStores) {
      console.log(`\n📋 Processing store: ${store.name} (${store.id})`);
      
      // Extract discipline from store name (e.g., "00435-Contracts post-award" -> "00435")
      const disciplineMatch = store.name.match(/^(\d{5})/);
      const disciplineCode = disciplineMatch ? disciplineMatch[1] : null;
      
      // Determine security level based on discipline
      const securityLevel = getSecurityLevel(disciplineCode, store.name);
      
      // Determine access roles based on discipline
      const accessRoles = getAccessRoles(disciplineCode, store.name);

      const storeData = {
        id: store.id,
        name: store.name,
        description: store.description || 'Flowise document store',
        flowise_id: store.id,
        discipline_code: disciplineCode,
        security_level: securityLevel,
        access_roles: accessRoles,
        is_active: true,
        store_type: 'flowise',
        metadata: {
          source: 'flowise',
          total_chunks: store.totalChunks || 0,
          total_chars: store.totalChars || 0,
          created_date: store.createdDate,
          updated_date: store.updatedDate,
          workspace_id: store.workspaceId,
          embedding_config: store.embeddingConfig,
          vector_store_config: store.vectorStoreConfig,
          synced_at: new Date().toISOString()
        }
      };

      // Upsert to document_stores table
      const { data, error } = await supabase
        .from('document_stores')
        .upsert(storeData, { 
          onConflict: 'flowise_id',
          ignoreDuplicates: false 
        })
        .select();

      if (error) {
        console.error(`❌ Error upserting store ${store.name}:`, error);
      } else {
        console.log(`✅ Synced store: ${store.name}`);
        console.log(`   - Discipline: ${disciplineCode || 'general'}`);
        console.log(`   - Security: ${securityLevel}`);
        console.log(`   - Access: ${accessRoles.join(', ')}`);
      }
    }

    // 3. Generate discipline mapping report
    console.log('\n📊 DISCIPLINE MAPPING REPORT');
    console.log('=' .repeat(60));
    
    const { data: mappedStores, error: queryError } = await supabase
      .from('document_stores')
      .select('*')
      .eq('store_type', 'flowise')
      .eq('is_active', true)
      .order('discipline_code');

    if (queryError) {
      console.error('Error querying mapped stores:', queryError);
      return;
    }

    const disciplineGroups = {};
    mappedStores.forEach(store => {
      const discipline = store.discipline_code || 'general';
      if (!disciplineGroups[discipline]) {
        disciplineGroups[discipline] = [];
      }
      disciplineGroups[discipline].push(store);
    });

    Object.keys(disciplineGroups).forEach(discipline => {
      const stores = disciplineGroups[discipline];
      console.log(`\n🏷️  ${discipline.toUpperCase()}: ${stores.length} store(s)`);
      stores.forEach(store => {
        console.log(`   📁 ${store.name}`);
        console.log(`      ID: ${store.flowise_id}`);
        console.log(`      Security: ${store.security_level}`);
        console.log(`      Access: ${store.access_roles.join(', ')}`);
      });
    });

    console.log('\n✅ Flowise store sync completed successfully!');

  } catch (error) {
    console.error('❌ Error syncing Flowise stores:', error);
  }
}

/**
 * Determine security level based on discipline code and store name
 */
function getSecurityLevel(disciplineCode, storeName) {
  const criticalDisciplines = ['00880', '01200']; // Board, Finance
  const highSecurityDisciplines = ['00425', '00435', '01900', '02075']; // Contracts, Procurement, Inspection
  
  if (criticalDisciplines.includes(disciplineCode)) {
    return 'critical';
  } else if (highSecurityDisciplines.includes(disciplineCode)) {
    return 'high';
  } else if (storeName.toLowerCase().includes('safety') || disciplineCode === '02400') {
    return 'critical';
  } else {
    return 'medium';
  }
}

/**
 * Determine access roles based on discipline code and store name
 */
function getAccessRoles(disciplineCode, storeName) {
  const roleMapping = {
    '00425': ['contracts-team', 'legal-team', 'procurement-team'], // Contracts Pre Award
    '00435': ['contracts-team', 'legal-team', 'project-managers'], // Contracts Post Award
    '00835': ['chemical-engineers', 'engineering-managers'], // Chemical Engineering
    '00850': ['civil-engineers', 'engineering-managers'], // Civil Engineering
    '00860': ['electrical-engineers', 'engineering-managers'], // Electrical Engineering
    '00870': ['mechanical-engineers', 'engineering-managers'], // Mechanical Engineering
    '02400': ['safety-officers', 'hse-team', 'management'], // Safety
    '02075': ['inspectors', 'quality-team', 'engineering-managers'], // Inspection
    '01200': ['finance-team', 'executives', 'auditors'], // Finance
    '00880': ['board-members', 'executives', 'legal-team'], // Board of Directors
    '01800': ['operations-team', 'project-managers'], // Operations
    '01900': ['procurement-team', 'contracts-team', 'finance-team'] // Procurement
  };

  return roleMapping[disciplineCode] || ['general-users'];
}

/**
 * Create the enhanced document_stores table if it doesn't exist
 */
async function createDocumentStoresTable() {
  console.log('🏗️  Creating/updating document_stores table...');
  
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS document_stores (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      description TEXT,
      flowise_id VARCHAR(255) UNIQUE,
      discipline_code VARCHAR(10),
      security_level VARCHAR(20) DEFAULT 'medium',
      access_roles JSONB DEFAULT '[]'::jsonb,
      is_active BOOLEAN DEFAULT true,
      store_type VARCHAR(50) DEFAULT 'flowise',
      metadata JSONB DEFAULT '{}'::jsonb,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    -- Create indexes for performance
    CREATE INDEX IF NOT EXISTS idx_document_stores_discipline ON document_stores(discipline_code);
    CREATE INDEX IF NOT EXISTS idx_document_stores_security ON document_stores(security_level);
    CREATE INDEX IF NOT EXISTS idx_document_stores_flowise_id ON document_stores(flowise_id);
    CREATE INDEX IF NOT EXISTS idx_document_stores_active ON document_stores(is_active);

    -- Create updated_at trigger
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
    END;
    $$ language 'plpgsql';

    DROP TRIGGER IF EXISTS update_document_stores_updated_at ON document_stores;
    CREATE TRIGGER update_document_stores_updated_at
        BEFORE UPDATE ON document_stores
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
  `;

  try {
    const { error } = await supabase.rpc('exec_sql', { sql: createTableSQL });
    if (error) {
      console.error('Error creating table:', error);
    } else {
      console.log('✅ Document stores table ready');
    }
  } catch (error) {
    console.error('Error executing SQL:', error);
  }
}

// Main execution
async function main() {
  console.log('🚀 Flowise Document Store Sync & Monitoring Setup');
  console.log('=' .repeat(60));
  
  await createDocumentStoresTable();
  await syncFlowiseStores();
  
  console.log('\n🎯 Next Steps:');
  console.log('1. Review the discipline mapping above');
  console.log('2. Update FlowiseService to use dynamic store selection');
  console.log('3. Implement access control based on user roles');
  console.log('4. Set up periodic sync (daily/weekly)');
}

main().catch(console.error);

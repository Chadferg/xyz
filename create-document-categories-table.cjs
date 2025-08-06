const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function createTable() {
  try {
    console.log('Creating document_categories table manually...');
    
    // First, let's check if the table already exists
    const { data: existingTable, error: checkError } = await supabase
      .from('document_categories')
      .select('*')
      .limit(1);
    
    if (!checkError) {
      console.log('Table already exists, proceeding with data migration...');
    } else {
      console.log('Table does not exist. Please create it manually in Supabase dashboard with this SQL:');
      console.log(`
CREATE TABLE document_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  page_number TEXT,
  is_specialist_only BOOLEAN DEFAULT false,
  storage_type TEXT NOT NULL CHECK (storage_type IN ('flowise', 'supabase', 'hybrid')) DEFAULT 'supabase',
  flowise_store_id TEXT,
  security_level TEXT DEFAULT 'medium',
  access_roles JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  is_active BOOLEAN DEFAULT true
);

-- Create indexes
CREATE INDEX idx_document_categories_name ON document_categories(name);
CREATE INDEX idx_document_categories_page ON document_categories(page_number);
CREATE INDEX idx_document_categories_specialist ON document_categories(is_specialist_only);
CREATE INDEX idx_document_categories_storage_type ON document_categories(storage_type);
      `);
      return;
    }
    
    // Now proceed with data migration
    console.log('Starting data migration...');
    
    // Step 1: Migrate data from document_stores
    console.log('Migrating data from document_stores...');
    const { data: stores, error: storesError } = await supabase
      .from('document_stores')
      .select('*');
    
    if (storesError) {
      console.error('Error fetching document stores:', storesError);
      return;
    }
    
    console.log(`Found ${stores.length} document stores to migrate`);
    
    // Clear existing data first
    const { error: clearError } = await supabase
      .from('document_categories')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
    
    if (clearError) {
      console.log('Note: Could not clear existing data:', clearError.message);
    }
    
    // Migrate stores in batches
    const batchSize = 10;
    for (let i = 0; i < stores.length; i += batchSize) {
      const batch = stores.slice(i, i + batchSize);
      const categoryBatch = batch.map(store => {
        const categoryData = {
          name: store.name,
          description: store.description,
          storage_type: 'flowise',
          flowise_store_id: store.flowise_id,
          security_level: store.security_level || 'medium',
          access_roles: store.access_roles || [],
          metadata: store.metadata || {},
          is_active: store.is_active !== false
        };
        
        // Extract page number from name if it follows the pattern
        const pageMatch = store.name.match(/^(\d{5})-/);
        if (pageMatch) {
          categoryData.page_number = pageMatch[1];
        }
        
        return categoryData;
      });
      
      const { error: insertError } = await supabase
        .from('document_categories')
        .insert(categoryBatch);
      
      if (insertError) {
        console.error(`Error inserting batch ${i / batchSize + 1}:`, insertError);
      } else {
        console.log(`Migrated batch ${i / batchSize + 1} (${batch.length} stores)`);
      }
    }
    
    // Step 2: Add standard discipline categories
    console.log('Adding standard discipline categories...');
    const standardCategories = [
      { name: 'Administration', description: 'Administrative documents and procedures', page_number: '00102', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Commercial', description: 'Commercial documents and contracts', page_number: '00200', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Construction', description: 'Construction management documents', page_number: '00300', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Contracts Pre-award', description: 'Pre-award contract documents', page_number: '00425', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Document Control', description: 'Document control and management', page_number: '00900', storage_type: 'hybrid', is_specialist_only: true },
      { name: 'Environmental', description: 'Environmental compliance documents', page_number: '01000', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Ethics', description: 'Ethics and compliance documents', page_number: '01100', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Finance', description: 'Financial documents and reports', page_number: '01200', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Health', description: 'Health and medical documents', page_number: '01400', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Human Resources', description: 'HR policies and procedures', page_number: '01500', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Local Content', description: 'Local content compliance', page_number: '01600', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Logistics', description: 'Logistics and supply chain', page_number: '01700', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Legal', description: 'Legal documents and contracts', page_number: '01750', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Operations', description: 'Operational procedures', page_number: '01800', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Other Parties', description: 'Third party documents', page_number: '01850', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Procurement', description: 'Procurement documents', page_number: '01900', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Scheduling', description: 'Project scheduling documents', page_number: '02035', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Information Technology', description: 'IT policies and procedures', page_number: '02050', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Public Relations', description: 'PR and communications', page_number: '02100', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Quality Assurance', description: 'QA procedures and reports', page_number: '02200', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Quality Control', description: 'QC procedures and reports', page_number: '02250', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Security', description: 'Security policies and procedures', page_number: '02500', storage_type: 'supabase', is_specialist_only: false },
      { name: 'Landscaping', description: 'Landscaping and environmental', page_number: '03000', storage_type: 'supabase', is_specialist_only: false }
    ];
    
    // Insert standard categories in batches
    const stdBatchSize = 5;
    for (let i = 0; i < standardCategories.length; i += stdBatchSize) {
      const batch = standardCategories.slice(i, i + stdBatchSize);
      
      const { error: insertError } = await supabase
        .from('document_categories')
        .insert(batch);
      
      if (insertError) {
        console.error(`Error inserting standard categories batch ${i / stdBatchSize + 1}:`, insertError);
      } else {
        console.log(`Added standard categories batch ${i / stdBatchSize + 1} (${batch.length} categories)`);
      }
    }
    
    // Step 3: Update existing categories that have Flowise stores to hybrid storage
    console.log('Updating storage types for Flowise-enabled categories...');
    const { error: updateError } = await supabase
      .from('document_categories')
      .update({ storage_type: 'hybrid' })
      .not('flowise_store_id', 'is', null)
      .eq('storage_type', 'supabase');
    
    if (updateError) {
      console.error('Error updating storage types:', updateError);
    } else {
      console.log('Updated storage types for Flowise-enabled categories');
    }
    
    // Final verification
    console.log('Verifying migration results...');
    const { data: finalCategories, error: finalError } = await supabase
      .from('document_categories')
      .select('*');
    
    if (finalError) {
      console.error('Error in final verification:', finalError);
    } else {
      console.log(`Migration completed successfully!`);
      console.log(`Total categories: ${finalCategories.length}`);
      console.log(`Flowise categories: ${finalCategories.filter(c => c.storage_type === 'flowise').length}`);
      console.log(`Supabase categories: ${finalCategories.filter(c => c.storage_type === 'supabase').length}`);
      console.log(`Hybrid categories: ${finalCategories.filter(c => c.storage_type === 'hybrid').length}`);
      console.log(`Specialist-only categories: ${finalCategories.filter(c => c.is_specialist_only).length}`);
      
      // Show sample categories
      console.log('\nSample categories:');
      finalCategories.slice(0, 5).forEach(cat => {
        console.log(`- ${cat.name} (${cat.page_number}) - ${cat.storage_type}`);
      });
    }
    
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

createTable();

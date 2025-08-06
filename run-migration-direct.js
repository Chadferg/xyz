const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function runMigration() {
  try {
    console.log('Starting document system rationalization migration...');
    
    // Step 1: Create document_categories table
    console.log('Step 1: Creating document_categories table...');
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS document_categories (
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
    `;
    
    const { error: createError } = await supabase.rpc('exec_sql', { sql_query: createTableSQL });
    if (createError) {
      console.error('Error creating table:', createError);
    } else {
      console.log('Table created successfully');
    }
    
    // Step 2: Create indexes
    console.log('Step 2: Creating indexes...');
    const indexSQL = `
      CREATE INDEX IF NOT EXISTS idx_document_categories_name ON document_categories(name);
      CREATE INDEX IF NOT EXISTS idx_document_categories_page ON document_categories(page_number);
      CREATE INDEX IF NOT EXISTS idx_document_categories_specialist ON document_categories(is_specialist_only);
      CREATE INDEX IF NOT EXISTS idx_document_categories_storage_type ON document_categories(storage_type);
    `;
    
    const { error: indexError } = await supabase.rpc('exec_sql', { sql_query: indexSQL });
    if (indexError) {
      console.error('Error creating indexes:', indexError);
    } else {
      console.log('Indexes created successfully');
    }
    
    // Step 3: Migrate data from document_stores
    console.log('Step 3: Migrating data from document_stores...');
    const { data: stores, error: storesError } = await supabase
      .from('document_stores')
      .select('*');
    
    if (storesError) {
      console.error('Error fetching document stores:', storesError);
    } else {
      console.log(`Found ${stores.length} document stores to migrate`);
      
      for (const store of stores) {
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
        
        const { error: insertError } = await supabase
          .from('document_categories')
          .upsert(categoryData, { onConflict: 'name' });
        
        if (insertError) {
          console.error(`Error inserting category ${store.name}:`, insertError);
        } else {
          console.log(`Migrated store: ${store.name}`);
        }
      }
    }
    
    // Step 4: Add standard discipline categories
    console.log('Step 4: Adding standard discipline categories...');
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
    
    for (const category of standardCategories) {
      const { error: insertError } = await supabase
        .from('document_categories')
        .upsert(category, { onConflict: 'name' });
      
      if (insertError) {
        console.error(`Error inserting category ${category.name}:`, insertError);
      } else {
        console.log(`Added standard category: ${category.name}`);
      }
    }
    
    // Step 5: Update existing categories that have Flowise stores to hybrid storage
    console.log('Step 5: Updating storage types for Flowise-enabled categories...');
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
    
    // Step 6: Add category_id column to documents table
    console.log('Step 6: Adding category_id column to documents table...');
    const addColumnSQL = `
      ALTER TABLE a_00900_doccontrol_documents 
      ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES document_categories(id);
    `;
    
    const { error: columnError } = await supabase.rpc('exec_sql', { sql_query: addColumnSQL });
    if (columnError) {
      console.error('Error adding category_id column:', columnError);
    } else {
      console.log('Added category_id column successfully');
    }
    
    // Step 7: Backfill category_id for existing documents
    console.log('Step 7: Backfilling category_id for existing documents...');
    const { data: documents, error: docsError } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('id, discipline, page_number, category_id')
      .is('category_id', null);
    
    if (docsError) {
      console.error('Error fetching documents:', docsError);
    } else {
      console.log(`Found ${documents.length} documents to update`);
      
      for (const doc of documents) {
        // Try to find matching category by page_number first, then by discipline
        const { data: categories, error: catError } = await supabase
          .from('document_categories')
          .select('id')
          .or(`page_number.eq.${doc.page_number},name.ilike.%${doc.discipline}%`)
          .limit(1);
        
        if (!catError && categories.length > 0) {
          const { error: updateDocError } = await supabase
            .from('a_00900_doccontrol_documents')
            .update({ category_id: categories[0].id })
            .eq('id', doc.id);
          
          if (updateDocError) {
            console.error(`Error updating document ${doc.id}:`, updateDocError);
          } else {
            console.log(`Updated document ${doc.id} with category ${categories[0].id}`);
          }
        } else {
          console.warn(`No matching category found for document ${doc.id} (discipline: ${doc.discipline}, page: ${doc.page_number})`);
        }
      }
    }
    
    // Step 8: Final verification
    console.log('Step 8: Verifying migration results...');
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
    }
    
    // Check document mapping
    const { data: mappedDocs, error: mappedError } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('id, category_id')
      .not('category_id', 'is', null);
    
    const { data: unmappedDocs, error: unmappedError } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('id, category_id')
      .is('category_id', null);
    
    if (!mappedError && !unmappedError) {
      console.log(`Documents with categories: ${mappedDocs.length}`);
      console.log(`Documents without categories: ${unmappedDocs.length}`);
    }
    
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

runMigration();

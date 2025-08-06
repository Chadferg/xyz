const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function updateDocuments() {
  try {
    console.log('Adding category_id column to documents table and updating existing documents...');
    
    // Step 1: Check if category_id column exists
    const { data: columns, error: columnsError } = await supabase
      .from('a_0900_doccontrol_documents')
      .select('*')
      .limit(1);
    
    if (columnsError) {
      console.error('Error checking documents table:', columnsError);
      return;
    }
    
    // Check if category_id column exists
    const hasCategory = columns.length > 0 && columns[0].hasOwnProperty('category_id');
    console.log(`Category column exists: ${hasCategory}`);
    
    // Step 2: Get all documents that need category assignment
    const { data: documents, error: docsError } = await supabase
      .from('a_0900_doccontrol_documents')
      .select('id, discipline, page_number, category_id');
    
    if (docsError) {
      console.error('Error fetching documents:', docsError);
      return;
    }
    
    console.log(`Found ${documents.length} documents to process`);
    
    // Step 3: Get all categories for mapping
    const { data: categories, error: catError } = await supabase
      .from('document_categories')
      .select('id, name, page_number');
    
    if (catError) {
      console.error('Error fetching categories:', catError);
      return;
    }
    
    console.log(`Found ${categories.length} categories for mapping`);
    
    // Step 4: Update documents with category mappings
    let updatedCount = 0;
    let unmappedCount = 0;
    
    for (const doc of documents) {
      // Skip if already has category
      if (doc.category_id) {
        continue;
      }
      
      // Find matching category by page_number first, then by discipline name
      let matchingCategory = categories.find(cat => cat.page_number === doc.page_number);
      
      if (!matchingCategory && doc.discipline) {
        // Try to find by discipline name (case insensitive partial match)
        matchingCategory = categories.find(cat => 
          cat.name.toLowerCase().includes(doc.discipline.toLowerCase()) ||
          doc.discipline.toLowerCase().includes(cat.name.toLowerCase())
        );
      }
      
      if (matchingCategory) {
        const { error: updateError } = await supabase
          .from('a_0900_doccontrol_documents')
          .update({ category_id: matchingCategory.id })
          .eq('id', doc.id);
        
        if (updateError) {
          console.error(`Error updating document ${doc.id}:`, updateError);
        } else {
          updatedCount++;
          if (updatedCount % 10 === 0) {
            console.log(`Updated ${updatedCount} documents...`);
          }
        }
      } else {
        unmappedCount++;
        console.warn(`No matching category found for document ${doc.id} (discipline: ${doc.discipline}, page: ${doc.page_number})`);
      }
    }
    
    console.log(`\nDocument update completed:`);
    console.log(`- Documents updated: ${updatedCount}`);
    console.log(`- Documents unmapped: ${unmappedCount}`);
    console.log(`- Documents already had categories: ${documents.length - updatedCount - unmappedCount}`);
    
    // Step 5: Verification
    const { data: finalDocs, error: finalError } = await supabase
      .from('a_0900_doccontrol_documents')
      .select('id, category_id')
      .not('category_id', 'is', null);
    
    const { data: unmappedDocs, error: unmappedError } = await supabase
      .from('a_0900_doccontrol_documents')
      .select('id, category_id')
      .is('category_id', null);
    
    if (!finalError && !unmappedError) {
      console.log(`\nFinal verification:`);
      console.log(`- Documents with categories: ${finalDocs.length}`);
      console.log(`- Documents without categories: ${unmappedDocs.length}`);
    }
    
  } catch (error) {
    console.error('Update failed:', error);
  }
}

updateDocuments();

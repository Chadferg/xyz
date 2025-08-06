#!/usr/bin/env node

/**
 * Supabase Vector Search Test Script
 * Tests the contracts_post_award_search_match_documents_with_json_filters function
 * with OpenAI embeddings for document similarity search
 * Simplified to search by reference_id only
 */

const fs = require('fs');
const path = require('path');

// Test Configuration
const testConfig = {
    // Search parameters
    matchCount: 10,
    
    // Filter criteria - simplified to reference_id only
    targetDocumentValue: "VI-003",
    
    // Database configuration (template - replace with actual values)
    supabaseConfig: {
        url: 'YOUR_SUPABASE_URL',
        key: 'YOUR_SUPABASE_ANON_KEY',
        projectRef: 'YOUR_PROJECT_REF'
    }
};

// Load the query embedding from the JSON file
function loadQueryEmbedding() {
    try {
        const embeddingPath = '/Users/alistairtennant/Downloads/SI-003_simulated_embedding.json';
        const embeddingData = fs.readFileSync(embeddingPath, 'utf8');
        const embedding = JSON.parse(embeddingData);
        
        console.log(`✓ Loaded embedding with ${embedding.length} dimensions`);
        return embedding;
    } catch (error) {
        console.error('❌ Error loading embedding:', error.message);
        return null;
    }
}

// Main execution
function main() {
    console.log('🚀 Supabase Vector Search Test');
    console.log('================================');
    
    // Load embedding data
    const queryEmbedding = loadQueryEmbedding();
    if (!queryEmbedding) {
        console.error('❌ Cannot proceed without embedding data');
        return;
    }
    
    // Generate SQL query
    const embeddingVector = `[${queryEmbedding.join(',')}]`;
    const filterJson = JSON.stringify({ "reference_id": testConfig.targetDocumentValue });
    
    const sqlQuery = `
SELECT * FROM public.contracts_post_award_search_match_documents_with_json_filters(
    '${embeddingVector}'::vector,
    ${testConfig.matchCount},
    '${filterJson}'::jsonb
);`;

    console.log('\n=== SQL Query ===');
    console.log(sqlQuery);
    
    // Generate CLI command
    const cleanQuery = sqlQuery.replace(/\s+/g, ' ').trim();
    const cliCommand = `supabase db query --project-ref ${testConfig.supabaseConfig.projectRef} --sql "${cleanQuery}"`;
    
    console.log('\n=== Supabase CLI Command ===');
    console.log(cliCommand);
    
    // Generate alternative direct query (for debugging)
    const directQuery = `
SELECT 
    id, 
    content, 
    metadata,
    1 - (embedding <=> '${embeddingVector}'::vector) AS similarity
FROM public.a_00435_contracts_post_vector 
WHERE metadata->>'reference_id' = '${testConfig.targetDocumentValue}'
ORDER BY similarity DESC 
LIMIT ${testConfig.matchCount};`;

    console.log('\n=== Alternative Direct Query ===');
    console.log(directQuery);
    
    // Generate Node.js client code
    console.log('\n=== Node.js Client Code ===');
    console.log(`
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
    '${testConfig.supabaseConfig.url}',
    '${testConfig.supabaseConfig.key}'
);

async function testVectorSearch() {
    try {
        const queryEmbedding = ${JSON.stringify(queryEmbedding)};
        const filter = { "reference_id": "${testConfig.targetDocumentValue}" };
        
        console.log('🔍 Testing vector search for reference_id: ${testConfig.targetDocumentValue}');
        
        const { data, error } = await supabase.rpc(
            'contracts_post_award_search_match_documents_with_json_filters',
            {
                query_embedding: queryEmbedding,
                match_count: ${testConfig.matchCount},
                filter: filter
            }
        );
        
        if (error) {
            console.error('❌ Error:', error);
            return;
        }
        
        console.log(\`✓ Found \${data.length} matching documents\`);
        data.forEach((doc, index) => {
            console.log(\`\${index + 1}. ID: \${doc.id}\`);
            console.log(\`   Similarity: \${doc.similarity.toFixed(4)}\`);
            console.log(\`   Reference ID: \${doc.metadata?.reference_id || 'N/A'}\`);
            console.log(\`   Content Preview: \${doc.content?.substring(0, 100)}...\`);
            console.log('');
        });
        
    } catch (err) {
        console.error('❌ Unexpected error:', err);
    }
}

// Run the test
testVectorSearch();
`);
    
    console.log('\n=== Test Configuration ===');
    console.log(`Target Reference ID: ${testConfig.targetDocumentValue}`);
    console.log(`Match Count: ${testConfig.matchCount}`);
    console.log(`Embedding Dimensions: ${queryEmbedding.length}`);
    
    console.log('\n=== Instructions ===');
    console.log('1. Replace YOUR_SUPABASE_URL, YOUR_SUPABASE_ANON_KEY, and YOUR_PROJECT_REF with actual values');
    console.log('2. Run the SQL query directly in Supabase SQL Editor, or');
    console.log('3. Use the CLI command if you have Supabase CLI installed, or');
    console.log('4. Use the Node.js client code in a separate script');
    console.log('5. Make sure the table name matches your actual table (currently set to a_00435_contracts_post_vector)');
}

// Run the script
if (require.main === module) {
    main();
}

module.exports = {
    loadQueryEmbedding,
    testConfig
};

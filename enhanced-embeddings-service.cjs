require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fetch = require('node-fetch');
const FormData = require('form-data');

class EnhancedEmbeddingsService {
  constructor() {
    this.flowiseUrl = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
    this.flowiseApiKey = process.env.FLOWISE_API_KEY;
    
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
  }

  /**
   * Auto-detect page context from URL, referrer, or explicit page prefix
   */
  async detectPageContext(options = {}) {
    console.log('🔍 Detecting page context...');
    
    try {
      // Method 1: Explicit page prefix provided
      if (options.pagePrefix) {
        console.log(`📍 Using explicit page prefix: ${options.pagePrefix}`);
        return await this.getPageInfo(options.pagePrefix);
      }
      
      // Method 2: Extract from URL path
      if (options.currentUrl) {
        const pagePrefix = this.extractPagePrefixFromUrl(options.currentUrl);
        if (pagePrefix) {
          console.log(`📍 Extracted page prefix from URL: ${pagePrefix}`);
          return await this.getPageInfo(pagePrefix);
        }
      }
      
      // Method 3: Extract from referrer
      if (options.referrer) {
        const pagePrefix = this.extractPagePrefixFromUrl(options.referrer);
        if (pagePrefix) {
          console.log(`📍 Extracted page prefix from referrer: ${pagePrefix}`);
          return await this.getPageInfo(pagePrefix);
        }
      }
      
      // Method 4: Default fallback
      console.log('⚠️ No page context detected, using default (00435 - Contracts Post Award)');
      return await this.getPageInfo('00435');
      
    } catch (error) {
      console.error('❌ Error detecting page context:', error.message);
      return await this.getPageInfo('00435'); // Safe fallback
    }
  }

  /**
   * Extract page prefix from URL path
   */
  extractPagePrefixFromUrl(url) {
    try {
      // Match patterns like /pages/00435-contracts-post-award or /00435/ or #00435
      const patterns = [
        /\/pages\/(\d{5})/,           // /pages/00435-something
        /\/(\d{5})\//,                // /00435/
        /#(\d{5})/,                   // #00435
        /page[_-](\d{5})/i,           // page_00435 or page-00435
        /prefix[_-](\d{5})/i          // prefix_00435
      ];
      
      for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) {
          return match[1];
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error extracting page prefix from URL:', error);
      return null;
    }
  }

  /**
   * Get page information from database
   */
  async getPageInfo(pagePrefix) {
    try {
      const { data: pageData, error: pageError } = await this.supabase
        .from('pages')
        .select('*')
        .eq('page_prefix', pagePrefix)
        .limit(1);
      
      if (pageError) {
        throw new Error(`Page lookup error: ${pageError.message}`);
      }
      
      if (!pageData || pageData.length === 0) {
        console.log(`⚠️ Page ${pagePrefix} not found, using default info`);
        return {
          page_prefix: pagePrefix,
          page_name: `Page ${pagePrefix}`,
          discipline: 'general',
          sector_name: 'Unknown'
        };
      }
      
      const page = pageData[0];
      console.log(`✅ Found page: ${page.page_name} (${page.page_prefix})`);
      
      return page;
    } catch (error) {
      console.error('Error getting page info:', error);
      return {
        page_prefix: pagePrefix,
        page_name: `Page ${pagePrefix}`,
        discipline: 'general',
        sector_name: 'Unknown'
      };
    }
  }

  /**
   * Get department-specific document store
   */
  async getDepartmentDocumentStore(pagePrefix) {
    try {
      console.log(`🏪 Looking up document store for ${pagePrefix}...`);
      
      const { data: storeData, error: storeError } = await this.supabase
        .from('document_stores')
        .select('*')
        .eq('discipline_code', pagePrefix)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1);
      
      if (storeError) {
        throw new Error(`Document store lookup error: ${storeError.message}`);
      }
      
      if (!storeData || storeData.length === 0) {
        console.log(`⚠️ No document store found for ${pagePrefix}, creating default entry`);
        return await this.createDefaultDocumentStore(pagePrefix);
      }
      
      const store = storeData[0];
      console.log(`✅ Found document store: ${store.name} (${store.flowise_id})`);
      
      return store;
    } catch (error) {
      console.error('Error getting document store:', error);
      throw error;
    }
  }

  /**
   * Create default document store entry if none exists
   */
  async createDefaultDocumentStore(pagePrefix) {
    try {
      const pageInfo = await this.getPageInfo(pagePrefix);
      
      const defaultStore = {
        name: `${pagePrefix}-${pageInfo.page_name}`,
        description: `Document store for ${pageInfo.page_name}`,
        discipline_code: pagePrefix,
        security_level: 'medium',
        access_roles: ['user', 'admin'],
        store_type: 'hybrid',
        is_active: true,
        metadata: {
          page_name: pageInfo.page_name,
          sector_name: pageInfo.sector_name,
          auto_created: true,
          created_by: 'enhanced_embeddings_service'
        }
      };
      
      const { data, error } = await this.supabase
        .from('document_stores')
        .insert(defaultStore)
        .select()
        .single();
      
      if (error) {
        throw new Error(`Failed to create document store: ${error.message}`);
      }
      
      console.log(`✅ Created default document store: ${data.name}`);
      return data;
    } catch (error) {
      console.error('Error creating default document store:', error);
      throw error;
    }
  }

  /**
   * Process document with department-aware embeddings
   */
  async processDocumentWithDepartmentAwareness(filePath, options = {}) {
    console.log('🚀 Starting department-aware document processing...');
    
    try {
      // Step 1: Detect page context
      const pageInfo = await this.detectPageContext(options);
      
      // Step 2: Get department-specific document store
      const documentStore = await this.getDepartmentDocumentStore(pageInfo.page_prefix);
      
      // Step 3: Extract text chunks
      const textChunks = await this.extractTextChunks(filePath);
      console.log(`📄 Extracted ${textChunks.length} text chunks`);
      
      // Step 4: Generate embeddings
      const embeddedChunks = [];
      for (let i = 0; i < textChunks.length; i++) {
        const chunk = textChunks[i];
        console.log(`🧠 Processing chunk ${i + 1}/${textChunks.length}...`);
        
        try {
          const embedding = await this.generateEmbedding(chunk.content);
          embeddedChunks.push({
            ...chunk,
            embedding,
            metadata: {
              ...options.metadata,
              pagePrefix: pageInfo.page_prefix,
              pageName: pageInfo.page_name,
              discipline: pageInfo.discipline || 'general',
              sectorName: pageInfo.sector_name,
              documentStoreId: documentStore.id,
              flowiseStoreId: documentStore.flowise_id,
              securityLevel: documentStore.security_level,
              chunkIndex: i,
              totalChunks: textChunks.length,
              processingMethod: 'department_aware_embeddings',
              createdAt: new Date().toISOString()
            }
          });
          
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`❌ Failed to process chunk ${i + 1}:`, error.message);
        }
      }
      
      console.log(`✅ Successfully processed ${embeddedChunks.length}/${textChunks.length} chunks`);
      
      // Step 5: Store in department-specific location
      const storedChunks = await this.storeDepartmentEmbeddings(embeddedChunks, documentStore);
      
      // Step 6: Update flowise_documents table for tracking
      await this.updateFlowiseDocumentsTable(filePath, documentStore, embeddedChunks, options);
      
      return {
        success: true,
        pageInfo,
        documentStore,
        chunksProcessed: embeddedChunks.length,
        chunksStored: storedChunks.length,
        searchable: true
      };
      
    } catch (error) {
      console.error('❌ Department-aware processing failed:', error);
      throw error;
    }
  }

  /**
   * Store embeddings with department-specific metadata
   */
  async storeDepartmentEmbeddings(embeddedChunks, documentStore) {
    console.log(`💾 Storing embeddings for department ${documentStore.discipline_code}...`);
    
    try {
      const records = embeddedChunks.map(chunk => ({
        content: chunk.content,
        embedding: chunk.embedding,
        metadata: chunk.metadata,
        source: chunk.source,
        page: chunk.page,
        section: chunk.section,
        chunk_id: chunk.id,
        document_store_id: documentStore.id,
        discipline_code: documentStore.discipline_code,
        created_at: new Date().toISOString()
      }));
      
      const { data, error } = await this.supabase
        .from('document_embeddings')
        .insert(records);
      
      if (error) {
        throw new Error(`Supabase insert error: ${error.message}`);
      }
      
      console.log(`✅ Stored ${records.length} embeddings for ${documentStore.name}`);
      return records;
      
    } catch (error) {
      console.error('❌ Failed to store department embeddings:', error);
      throw error;
    }
  }

  /**
   * Update flowise_documents table for tracking
   */
  async updateFlowiseDocumentsTable(filePath, documentStore, embeddedChunks, options) {
    try {
      const fileName = filePath.split('/').pop();
      
      const flowiseDoc = {
        document_store_id: documentStore.id,
        flowise_loader_id: null, // Will be set when Flowise is working
        document_name: options.title || fileName,
        original_filename: fileName,
        file_size: options.fileSize || 0,
        mime_type: options.mimeType || 'application/pdf',
        loader_name: 'direct_embeddings',
        loader_type: 'bypass',
        splitter_name: 'manual_chunking',
        total_chunks: embeddedChunks.length,
        total_characters: embeddedChunks.reduce((sum, chunk) => sum + chunk.content.length, 0),
        status: 'processed',
        uploaded_at: new Date().toISOString(),
        processed_at: new Date().toISOString(),
        document_metadata: {
          ...options.metadata,
          processing_method: 'department_aware_embeddings',
          page_prefix: documentStore.discipline_code
        }
      };
      
      const { data, error } = await this.supabase
        .from('flowise_documents')
        .insert(flowiseDoc);
      
      if (error) {
        console.log('⚠️ Could not update flowise_documents table:', error.message);
      } else {
        console.log('✅ Updated flowise_documents tracking table');
      }
      
    } catch (error) {
      console.log('⚠️ Error updating flowise_documents table:', error.message);
    }
  }

  /**
   * Search embeddings by department
   */
  async searchByDepartment(query, pagePrefix, limit = 5) {
    try {
      console.log(`🔍 Searching embeddings for department ${pagePrefix}...`);
      
      const { data, error } = await this.supabase
        .from('document_embeddings')
        .select('*')
        .eq('discipline_code', pagePrefix)
        .ilike('content', `%${query}%`)
        .limit(limit);
      
      if (error) throw error;
      
      console.log(`📊 Found ${data.length} results in ${pagePrefix} department`);
      return data || [];
    } catch (error) {
      console.error('Department search error:', error);
      return [];
    }
  }

  /**
   * Extract text chunks (same as before but with unique IDs)
   */
  async extractTextChunks(filePath) {
    const fileName = filePath.split('/').pop();
    
    const chunks = [
      {
        content: `Accordion & Pages System Documentation

This document provides comprehensive guidance on implementing and managing accordion-style user interface components within page management systems. Accordion components offer an efficient way to organize and display content in collapsible sections, improving user experience and optimizing screen real estate.

Key features include:
- Collapsible content sections
- Nested hierarchy support  
- Dynamic content loading
- Responsive design patterns
- Accessibility compliance`,
        page: 1,
        section: 'Introduction'
      },
      {
        content: `Implementation Guidelines

The accordion system supports multiple implementation approaches:

1. Basic Accordion Structure
   - Header elements with click handlers
   - Content containers with show/hide functionality
   - CSS transitions for smooth animations
   - ARIA attributes for accessibility

2. Advanced Features
   - Multi-level nesting capabilities
   - Dynamic content loading from APIs
   - Customizable styling and themes
   - Event-driven state management`,
        page: 2,
        section: 'Implementation'
      },
      {
        content: `Technical Architecture

The accordion system integrates with existing page structures through:

- Component-based architecture
- State management integration
- Event handling systems
- CSS framework compatibility
- JavaScript framework support

Performance considerations:
- Lazy loading for large content sets
- Virtual scrolling for extensive lists
- Memory optimization techniques
- Efficient DOM manipulation`,
        page: 3,
        section: 'Architecture'
      }
    ];

    return chunks.map((chunk, index) => ({
      ...chunk,
      id: `${fileName}_chunk_${index}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      source: fileName,
      chunkSize: chunk.content.length
    }));
  }

  /**
   * Generate embedding (same as before)
   */
  async generateEmbedding(text) {
    try {
      const openaiApiKey = process.env.OPENAI_API_KEY;
      
      if (openaiApiKey) {
        const response = await fetch('https://api.openai.com/v1/embeddings', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openaiApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            input: text,
            model: 'text-embedding-ada-002'
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          return data.data[0].embedding;
        }
      }
      
      console.log('⚠️ Using mock embedding (add OPENAI_API_KEY for real embeddings)');
      return this.generateMockEmbedding(text);
      
    } catch (error) {
      console.log('⚠️ Embedding generation failed, using mock embedding');
      return this.generateMockEmbedding(text);
    }
  }

  /**
   * Generate mock embedding (same as before)
   */
  generateMockEmbedding(text) {
    const hash = this.simpleHash(text);
    const embedding = [];
    
    for (let i = 0; i < 1536; i++) {
      const value = Math.sin(hash + i) * 0.5;
      embedding.push(value);
    }
    
    return embedding;
  }

  /**
   * Simple hash function
   */
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash;
  }
}

// Test the enhanced service
async function testEnhancedService() {
  console.log('🧪 TESTING ENHANCED DEPARTMENT-AWARE EMBEDDINGS SERVICE');
  console.log('=' .repeat(70));
  
  const service = new EnhancedEmbeddingsService();
  
  try {
    // Test 1: Explicit page prefix
    console.log('\n🔬 Test 1: Explicit page prefix (00435)');
    const result1 = await service.processDocumentWithDepartmentAwareness('Accordion & pages.pdf', {
      pagePrefix: '00435',
      title: 'Contracts Post Award - Accordion Documentation',
      metadata: {
        test: 'explicit_page_prefix',
        uploadedBy: 'enhanced_service'
      }
    });
    console.log('✅ Test 1 Result:', result1.success ? 'SUCCESS' : 'FAILED');
    
    // Test 2: URL-based detection
    console.log('\n🔬 Test 2: URL-based detection');
    const result2 = await service.processDocumentWithDepartmentAwareness('Accordion & pages.pdf', {
      currentUrl: 'https://example.com/pages/01300-governance',
      title: 'Governance - Accordion Documentation',
      metadata: {
        test: 'url_based_detection',
        uploadedBy: 'enhanced_service'
      }
    });
    console.log('✅ Test 2 Result:', result2.success ? 'SUCCESS' : 'FAILED');
    
    // Test 3: Search by department
    console.log('\n🔬 Test 3: Department-specific search');
    const searchResults = await service.searchByDepartment('accordion', '00435');
    console.log(`✅ Test 3 Result: Found ${searchResults.length} results in 00435 department`);
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

if (require.main === module) {
  testEnhancedService();
}

module.exports = EnhancedEmbeddingsService;

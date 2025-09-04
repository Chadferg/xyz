/**
 * Vector Search Configuration
 * Environment-driven configuration for vector search service
 */

export const vectorSearchConfig = {
  // Search table configurations - order matters (best first)
  searchableTables: {
    documents: [
      'a_00900_doccontrol_documents',  // Schema-specific priority
      'doccontrol',                    // Legacy naming
      'documents',                     // Standard naming
      'document_control',              // Alternative naming
      'files'                          // Generic naming
    ],
    emails: [
      'emails',                        // Standard table
      'email_messages',                // Alternative naming
      'mail_items'                     // Legacy naming
    ],
    projects: [
      'projects',
      'construction_projects'
    ],
    organizations: [
      'organizations',
      'organisations'                  // British spelling
    ]
  },

  // Column mappings for different table schemas
  columnMappings: {
    'a_00900_doccontrol_documents': {
      id: 'id',
      title: 'title',
      description: 'description',
      content: 'content',
      keywords: 'keywords',
      tags: 'tags',
      author: 'created_by',
      status: 'status',
      created_at: 'created_at',
      organization_id: 'organization_id'
    },
    'documents': {
      id: 'id',
      title: 'title',
      description: 'description',
      content: 'content',
      keywords: 'keywords',
      tags: 'tags',
      author: 'author',
      status: 'status',
      created_at: 'created_at',
      organization_id: 'organization_id'
    },
    'doccontrol': {
      id: 'id',
      title: 'title',
      description: 'description',
      content: 'content',
      keywords: 'keywords',
      tags: 'tags',
      author: 'author',
      status: 'status',
      created_at: 'created_at',
      organization_id: 'organization_id'
    }
  },

  // Performance and optimization settings
  performance: {
    defaultLimit: 100,
    similarityThreshold: 0.7,
    chunkSize: 1000,    // For pagination
    timeout: 30000,     // 30 second timeout
    retries: 2          // Number of retries for failed queries
  },

  // Caching settings
  caching: {
    enabled: true,
    ttl: 300000,        // 5 minutes TTL
    maxSize: 1000       // Maximum cache entries
  },

  // Scoring weights for hybrid search
  scoringWeights: {
    titleExact: 3.0,
    descriptionExact: 2.0,
    contentRelevant: 1.5,
    keywordMatch: 1.2,
    tagMatch: 1.0,
    userContext: 1.5,
    recentCreation: 0.5
  },

  // Feature flags
  features: {
    hybridSearch: true,
    caching: true,
    userContext: true,
    organizationFilter: true,
    multiTableSearch: true,
    relevanceRanking: true
  },

  // Environment variable overrides
  environmentOverrides: {
    searchTables: process.env.VECTOR_SEARCH_TABLES,
    defaultLimit: process.env.VECTOR_SEARCH_LIMIT,
    similarityThreshold: process.env.VECTOR_SEARCH_SIMILARITY_THRESHOLD,
    enableHybridSearch: process.env.ENABLE_HYBRID_SEARCH,
    enableCaching: process.env.ENABLE_VECTOR_CACHING
  }
};

// Helper function to get active configuration
export function getActiveVectorSearchConfig() {
  const config = { ...vectorSearchConfig };

  // Apply environment overrides
  if (config.environmentOverrides.searchTables) {
    config.searchableTables.documents = config.environmentOverrides.searchTables
      .split(',')
      .map(table => table.trim());
  }

  if (config.environmentOverrides.defaultLimit) {
    config.performance.defaultLimit = parseInt(config.environmentOverrides.defaultLimit);
  }

  if (config.environmentOverrides.similarityThreshold) {
    config.performance.similarityThreshold = parseFloat(config.environmentOverrides.similarityThreshold);
  }

  if (config.environmentOverrides.enableHybridSearch !== undefined) {
    config.features.hybridSearch = config.environmentOverrides.enableHybridSearch === 'true';
  }

  if (config.environmentOverrides.enableCaching !== undefined) {
    config.caching.enabled = config.environmentOverrides.enableCaching === 'true';
  }

  return config;
}

// Export specific configuration sections
export { vectorSearchConfig as default };

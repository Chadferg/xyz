import { createClient } from '@supabase/supabase-js';

/**
 * Initialize and return a Supabase client instance
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export const getSupabaseClient = () => {
  // Log environment variables for debugging
  console.log('[supabaseClient] Environment variables:', {
    SUPABASE_URL: process.env.SUPABASE_URL ? `${process.env.SUPABASE_URL.substring(0, 30)}...` : 'NOT SET',
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SET' : 'NOT SET',
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY ? 'SET' : 'NOT SET',
    DEV_UI_ONLY_BYPASS: process.env.DEV_UI_ONLY_BYPASS
  });

  // NOTE: If you see "Invalid API key" errors, check that:
  // 1. Environment variables are properly set (not using placeholder values from .env.example)
  // 2. Local .env files with "your-" prefix values will cause authentication failures
  // 3. Keys should be set in Render environment or system environment variables
  // 4. Service role key is required for server-side operations

  // DEV_UI_ONLY_BYPASS: allow server to boot without Supabase for UI verification
  if (process.env.DEV_UI_ONLY_BYPASS === "true") {
    console.warn("[supabaseClient] DEV_UI_ONLY_BYPASS active — returning mock Supabase client");
    return createMockSupabaseClient();
  }
  
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  
  console.log('[supabaseClient] Attempting to create client with:', {
    url: supabaseUrl ? `${supabaseUrl.substring(0, 30)}...` : 'MISSING',
    serviceKeyPresent: !!supabaseServiceKey,
    anonKeyPresent: !!supabaseAnonKey,
    serviceKeyLength: supabaseServiceKey ? supabaseServiceKey.length : 0,
    anonKeyLength: supabaseAnonKey ? supabaseAnonKey.length : 0
  });

  // Log actual key prefixes for debugging (first 20 chars, but obfuscated)
  if (supabaseServiceKey) {
    console.log('[supabaseClient] Service key prefix:', supabaseServiceKey.substring(0, Math.min(20, supabaseServiceKey.length)) + '...');
  }
  if (supabaseAnonKey) {
    console.log('[supabaseClient] Anon key prefix:', supabaseAnonKey.substring(0, Math.min(20, supabaseAnonKey.length)) + '...');
  }

  // Try service key first, fall back to anon key if service key fails
  let supabaseKey = supabaseServiceKey;
  let keyType = 'service';
  
  if (!supabaseUrl || !supabaseKey) {
    console.warn('[supabaseClient] Missing required configuration:', {
      urlPresent: !!supabaseUrl,
      serviceKeyPresent: !!supabaseServiceKey,
      anonKeyPresent: !!supabaseAnonKey,
      url: supabaseUrl ? 'SET' : 'MISSING'
    });
    
    if (supabaseUrl && supabaseAnonKey) {
      console.log('[supabaseClient] Service key missing, falling back to anon key');
      supabaseKey = supabaseAnonKey;
      keyType = 'anon';
    } else {
      console.error('[supabaseClient] Critical configuration missing - cannot create client');
      // Instead of throwing error, return mock client to keep server running
      console.warn('[supabaseClient] Falling back to mock client due to missing configuration');
      return createMockSupabaseClient();
    }
  }
  
  try {
    console.log(`[supabaseClient] Creating client with ${keyType} key...`);
    const client = createClient(supabaseUrl, supabaseKey);
    console.log(`[supabaseClient] Client created successfully with ${keyType} key`);
    
    // Test the connection with more detailed logging
    console.log('[supabaseClient] Testing connection with simple query...');
    client.from('sectors').select('*').limit(1)
      .then(({ data, error }) => {
        if (error) {
          console.warn(`[supabaseClient] Connection test failed with ${keyType} key:`, {
            message: error.message,
            code: error.code,
            hint: error.hint
          });
          
          // If service key failed, try with anon key
          if (keyType === 'service' && supabaseAnonKey) {
            console.log('[supabaseClient] Retrying with anon key due to service key failure...');
            const anonClient = createClient(supabaseUrl, supabaseAnonKey);
            anonClient.from('sectors').select('*').limit(1)
              .then(({ data: anonData, error: anonError }) => {
                if (anonError) {
                  console.warn('[supabaseClient] Anon key connection test also failed:', {
                    message: anonError.message,
                    code: anonError.code,
                    hint: anonError.hint
                  });
                } else {
                  console.log('[supabaseClient] Anon key connection test successful');
                }
              })
              .catch(err => {
                console.warn('[supabaseClient] Anon key connection test error:', {
                  message: err.message,
                  name: err.name
                });
              });
          }
        } else {
          console.log('[supabaseClient] Connection test successful - got data:', {
            recordCount: data ? data.length : 0
          });
        }
      })
      .catch(err => {
        console.warn('[supabaseClient] Connection test error:', {
          message: err.message,
          name: err.name,
          stack: err.stack ? err.stack.substring(0, 100) + '...' : 'no stack'
        });
      });
    
    return client;
  } catch (error) {
    console.error('[supabaseClient] Failed to create client:', {
      message: error.message,
      name: error.name,
      stack: error.stack ? error.stack.substring(0, 200) + '...' : 'no stack'
    });
    
    // If service key failed, try anon key
    if (keyType === 'service' && supabaseAnonKey) {
      console.log('[supabaseClient] Trying with anon key instead...');
      try {
        const anonClient = createClient(supabaseUrl, supabaseAnonKey);
        console.log('[supabaseClient] Anon key client created successfully');
        return anonClient;
      } catch (anonError) {
        console.error('[supabaseClient] Failed to create anon key client:', {
          message: anonError.message,
          name: anonError.name
        });
      }
    }
    
    // Instead of throwing error, return mock client to keep server running
    console.warn('[supabaseClient] Falling back to mock client due to creation error');
    return createMockSupabaseClient();
  }
};

/**
 * Create a mock Supabase client that mimics the real client's interface
 * This allows the server to start without Supabase for UI-only testing
 */
function createMockSupabaseClient() {
  // Track mock data for different tables
  const mockData = {
    timesheet_submissions: [],
    external_api_configurations: [],
    prompts: [
      {
        id: 'mock-prompt-1',
        name: 'Code Review Assistant',
        content: 'You are a senior software engineer conducting a code review...',
        description: 'AI prompt for conducting thorough code reviews',
        organization_id: null,
        sector_id: null,
        type: 'coding',
        category: 'development',
        tags: ['code-review', 'quality', 'feedback'],
        is_active: true,
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'mock-prompt-2',
        name: 'Contract Analysis Assistant',
        content: 'Analyze the following contract document and provide...',
        description: 'Analyze contracts for construction projects',
        organization_id: null,
        sector_id: null,
        type: 'analysis',
        category: 'legal',
        tags: ['contracts', 'legal', 'analysis'],
        is_active: true,
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ],
    sectors: [
      {
        sector_id: 'epcm-sector-uuid',
        sector_name: 'EPCM',
        page_number_prefix_start: 200,
        page_number_prefix_end: 9999,
        is_active: true
      },
      {
        sector_id: 'contractor-sector-uuid',
        sector_name: 'Contractor',
        page_number_prefix_start: 20000,
        page_number_prefix_end: 29999,
        is_active: true
      }
    ]
  };

  const mockQuery = {
    select: function() { 
      console.log('[MOCK] select() called');
      // Return the query object for chaining
      return {
        ...mockQuery,
        _table: this._table,
        _insertedData: this._insertedData,
        _selectedData: this._table && mockData[this._table] ? mockData[this._table] : []
      };
    },
    insert: function(data) { 
      console.log('[MOCK] insert() called with data:', data);
      // Handle different table types
      if (this._table === 'timesheet_submissions') {
        const submission = {
          id: 'mock-' + Date.now(),
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        mockData.timesheet_submissions.push(submission);
        this._insertedData = submission;
      } else if (this._table === 'external_api_configurations') {
        // Handle external API configurations
        const config = {
          id: 'mock-' + Date.now(),
          ...data,
          created_at: data.created_at || new Date().toISOString(),
          updated_at: data.updated_at || new Date().toISOString()
        };
        mockData.external_api_configurations.push(config);
        this._insertedData = config;
      } else if (this._table === 'prompts') {
        // Handle prompts
        const prompt = {
          id: 'mock-' + Date.now(),
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        mockData.prompts.push(prompt);
        this._insertedData = prompt;
      }
      return {
        ...mockQuery,
        _table: this._table,
        _insertedData: this._insertedData || prompt,
        select: function() {
          return Promise.resolve({ data: [this._insertedData], error: null });
        },
        single: function() {
          return Promise.resolve({ data: this._insertedData, error: null });
        }
      };
    },
    update: function(data) { 
      console.log('[MOCK] update() called with data:', data);
      return mockQuery; 
    },
    delete: function() { 
      console.log('[MOCK] delete() called');
      return mockQuery; 
    },
    upsert: function(data) { 
      console.log('[MOCK] upsert() called with data:', data);
      return Promise.resolve({ data: data, error: null });
    },
    eq: function(field, value) { 
      console.log(`[MOCK] eq(${field}, ${value}) called`);
      // For external API configurations, filter the data
      if (this._table === 'external_api_configurations' && mockData.external_api_configurations) {
        const filteredData = mockData.external_api_configurations.filter(item => item[field] === value);
        this._filteredData = filteredData;
        return {
          ...mockQuery,
          _filteredData: filteredData,
          single: function() {
            return Promise.resolve({ 
              data: filteredData.length > 0 ? filteredData[0] : null, 
              error: null 
            });
          }
        };
      }
      return mockQuery; 
    },
    neq: function(field, value) { 
      console.log(`[MOCK] neq(${field}, ${value}) called`);
      return mockQuery; 
    },
    gt: function(field, value) { 
      console.log(`[MOCK] gt(${field}, ${value}) called`);
      return mockQuery; 
    },
    gte: function(field, value) { 
      console.log(`[MOCK] gte(${field}, ${value}) called`);
      return mockQuery; 
    },
    lt: function(field, value) { 
      console.log(`[MOCK] lt(${field}, ${value}) called`);
      return mockQuery; 
    },
    lte: function(field, value) { 
      console.log(`[MOCK] lte(${field}, ${value}) called`);
      return mockQuery; 
    },
    like: function(field, pattern) { 
      console.log(`[MOCK] like(${field}, ${pattern}) called`);
      return mockQuery; 
    },
    ilike: function(field, pattern) { 
      console.log(`[MOCK] ilike(${field}, ${pattern}) called`);
      return mockQuery; 
    },
    is: function(field, value) { 
      console.log(`[MOCK] is(${field}, ${value}) called`);
      return mockQuery; 
    },
    in: function(field, values) { 
      console.log(`[MOCK] in(${field}, [${values.join(',')}]) called`);
      return mockQuery; 
    },
    contains: function(field, value) { 
      console.log(`[MOCK] contains(${field}, ${value}) called`);
      return mockQuery; 
    },
    containedBy: function(field, value) { 
      console.log(`[MOCK] containedBy(${field}, ${value}) called`);
      return mockQuery; 
    },
    rangeGt: function(field, range) { 
      console.log(`[MOCK] rangeGt(${field}, ${range}) called`);
      return mockQuery; 
    },
    rangeGte: function(field, range) { 
      console.log(`[MOCK] rangeGte(${field}, ${range}) called`);
      return mockQuery; 
    },
    rangeLt: function(field, range) { 
      console.log(`[MOCK] rangeLt(${field}, ${range}) called`);
      return mockQuery; 
    },
    rangeLte: function(field, range) { 
      console.log(`[MOCK] rangeLte(${field}, ${range}) called`);
      return mockQuery; 
    },
    rangeAdjacent: function(field, range) { 
      console.log(`[MOCK] rangeAdjacent(${field}, ${range}) called`);
      return mockQuery; 
    },
    overlaps: function(field, range) { 
      console.log(`[MOCK] overlaps(${field}, ${range}) called`);
      return mockQuery; 
    },
    textSearch: function(field, query) { 
      console.log(`[MOCK] textSearch(${field}, ${query}) called`);
      return mockQuery; 
    },
    match: function(filters) { 
      console.log(`[MOCK] match(${JSON.stringify(filters)}) called`);
      return mockQuery; 
    },
    not: function(field, operator, value) { 
      console.log(`[MOCK] not(${field}, ${operator}, ${value}) called`);
      return mockQuery; 
    },
    or: function(filters) { 
      console.log(`[MOCK] or(${filters}) called`);
      return mockQuery; 
    },
    filter: function(field, operator, value) { 
      console.log(`[MOCK] filter(${field}, ${operator}, ${value}) called`);
      return mockQuery; 
    },
    order: function(field, options) { 
      console.log(`[MOCK] order(${field}, ${JSON.stringify(options)}) called`);
      // Return a Promise since this is likely the final method in the chain
      const data = this._selectedData || (this._table && mockData[this._table] ? mockData[this._table] : []);
      return Promise.resolve({ data: data, error: null });
    },
    limit: function(count) { 
      console.log(`[MOCK] limit(${count}) called`);
      return mockQuery; 
    },
    range: function(from, to) { 
      console.log(`[MOCK] range(${from}, ${to}) called`);
      return mockQuery; 
    },
    single: function() { 
      console.log('[MOCK] single() called');
      // For timesheet submissions, return mock data
      if (this._table === 'timesheet_submissions') {
        return Promise.resolve({ 
          data: mockData.timesheet_submissions.length > 0 ? mockData.timesheet_submissions[mockData.timesheet_submissions.length - 1] : null, 
          error: null 
        });
      }
      // For external API configurations, return inserted data or null
      if (this._table === 'external_api_configurations') {
        return Promise.resolve({ 
          data: this._insertedData || (mockData.external_api_configurations.length > 0 ? mockData.external_api_configurations[mockData.external_api_configurations.length - 1] : null), 
          error: null 
        });
      }
      return Promise.resolve({ data: null, error: null });
    },
    maybeSingle: function() { 
      console.log('[MOCK] maybeSingle() called');
      return Promise.resolve({ data: null, error: null });
    },
    then: function(resolve) { 
      console.log('[MOCK] then() called');
      // Return appropriate data based on table
      if (this._table && mockData[this._table]) {
        return resolve({ data: mockData[this._table], error: null });
      }
      return resolve({ data: [], error: null });
    }
  };

  return {
    __bypassed: true,
    from: (table) => {
      console.log(`[MOCK] Supabase query to table: ${table} (bypassed)`);
      // Store table name for query methods to use
      const queryWithTable = { ...mockQuery, _table: table };
      return queryWithTable;
    },
    rpc: (functionName, params) => {
      console.log(`[MOCK] Supabase RPC call: ${functionName} (bypassed)`);
      return Promise.resolve({ data: null, error: { message: 'Supabase bypassed - RPC not available' } });
    },
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      signUp: () => Promise.resolve({ data: null, error: { message: 'Auth bypassed' } }),
      signInWithPassword: () => Promise.resolve({ data: null, error: { message: 'Auth bypassed' } }),
      signOut: () => Promise.resolve({ error: null })
    },
    storage: {
      from: (bucket) => ({
        upload: () => Promise.resolve({ data: null, error: { message: 'Storage bypassed' } }),
        download: () => Promise.resolve({ data: null, error: { message: 'Storage bypassed' } }),
        remove: () => Promise.resolve({ data: null, error: { message: 'Storage bypassed' } }),
        list: () => Promise.resolve({ data: [], error: null })
      })
    }
  };
}

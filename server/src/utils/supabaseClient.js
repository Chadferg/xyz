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
    hasServiceKey: !!supabaseServiceKey,
    hasAnonKey: !!supabaseAnonKey
  });

  // Try service key first, fall back to anon key if service key fails
  let supabaseKey = supabaseServiceKey;
  let keyType = 'service';
  
  if (!supabaseUrl || !supabaseKey) {
    if (supabaseUrl && supabaseAnonKey) {
      console.log('[supabaseClient] Service key missing, falling back to anon key');
      supabaseKey = supabaseAnonKey;
      keyType = 'anon';
    } else {
      console.error('[supabaseClient] Missing configuration:', {
        hasUrl: !!supabaseUrl,
        hasServiceKey: !!supabaseServiceKey,
        hasAnonKey: !!supabaseAnonKey,
        urlValue: supabaseUrl
      });
      // Instead of throwing error, return mock client to keep server running
      console.warn('[supabaseClient] Falling back to mock client due to missing configuration');
      return createMockSupabaseClient();
    }
  }
  
  try {
    const client = createClient(supabaseUrl, supabaseKey);
    console.log(`[supabaseClient] Client created successfully with ${keyType} key`);
    
    // Test the connection
    client.from('sectors').select('*').limit(1)
      .then(({ data, error }) => {
        if (error) {
          console.warn(`[supabaseClient] Connection test failed with ${keyType} key:`, error.message);
          // If service key failed, try with anon key
          if (keyType === 'service' && supabaseAnonKey) {
            console.log('[supabaseClient] Retrying with anon key...');
            const anonClient = createClient(supabaseUrl, supabaseAnonKey);
            anonClient.from('sectors').select('*').limit(1)
              .then(({ data: anonData, error: anonError }) => {
                if (anonError) {
                  console.warn('[supabaseClient] Anon key connection test also failed:', anonError.message);
                } else {
                  console.log('[supabaseClient] Anon key connection test successful');
                }
              })
              .catch(err => {
                console.warn('[supabaseClient] Anon key connection test error:', err.message);
              });
          }
        } else {
          console.log('[supabaseClient] Connection test successful');
        }
      })
      .catch(err => {
        console.warn('[supabaseClient] Connection test error, but continuing with client:', err.message);
      });
    
    return client;
  } catch (error) {
    console.error('[supabaseClient] Failed to create client:', error);
    // If service key failed, try anon key
    if (keyType === 'service' && supabaseAnonKey) {
      console.log('[supabaseClient] Trying with anon key instead...');
      try {
        const anonClient = createClient(supabaseUrl, supabaseAnonKey);
        console.log('[supabaseClient] Anon key client created successfully');
        return anonClient;
      } catch (anonError) {
        console.error('[supabaseClient] Failed to create anon key client:', anonError);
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
  const mockQuery = {
    select: () => mockQuery,
    insert: () => mockQuery,
    update: () => mockQuery,
    delete: () => mockQuery,
    upsert: () => mockQuery,
    eq: () => mockQuery,
    neq: () => mockQuery,
    gt: () => mockQuery,
    gte: () => mockQuery,
    lt: () => mockQuery,
    lte: () => mockQuery,
    like: () => mockQuery,
    ilike: () => mockQuery,
    is: () => mockQuery,
    in: () => mockQuery,
    contains: () => mockQuery,
    containedBy: () => mockQuery,
    rangeGt: () => mockQuery,
    rangeGte: () => mockQuery,
    rangeLt: () => mockQuery,
    rangeLte: () => mockQuery,
    rangeAdjacent: () => mockQuery,
    overlaps: () => mockQuery,
    textSearch: () => mockQuery,
    match: () => mockQuery,
    not: () => mockQuery,
    or: () => mockQuery,
    filter: () => mockQuery,
    order: () => mockQuery,
    limit: () => mockQuery,
    range: () => mockQuery,
    single: () => Promise.resolve({ data: null, error: { message: 'Supabase bypassed - no data available' } }),
    maybeSingle: () => Promise.resolve({ data: null, error: null }),
    then: (resolve) => resolve({ data: [], error: null })
  };

  return {
    __bypassed: true,
    from: (table) => {
      console.log(`[MOCK] Supabase query to table: ${table} (bypassed)`);
      return mockQuery;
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

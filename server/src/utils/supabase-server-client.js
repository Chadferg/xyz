import { createClient } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabaseClient.js';

/**
 * Get Supabase client for server-side operations
 * @returns {import('@supabase/supabase-js').SupabaseClient} Supabase client instance
 */
export const getSupabase = () => {
  return getSupabaseClient();
};

// Export the function with the old name for backward compatibility
export { getSupabase as getSupabaseServerClient };

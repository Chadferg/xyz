import { createClient } from '@supabase/supabase-js';

/**
 * Initialize and return a Supabase client instance
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export const getSupabaseClient = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;
  
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase configuration. Ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY/SUPABASE_SERVICE_KEY/SUPABASE_KEY are set.');
  }
  
  return createClient(supabaseUrl, supabaseServiceKey);
};

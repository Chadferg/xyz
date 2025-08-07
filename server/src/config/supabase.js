import { getSupabaseClient } from '../utils/supabaseClient.js';

// Use the centralized Supabase client utility (supports bypass mode)
const supabase = getSupabaseClient();

export const getSupabase = () => supabase;

export default supabase;

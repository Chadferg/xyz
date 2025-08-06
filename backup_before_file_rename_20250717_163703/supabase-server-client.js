import { createClient } from '@supabase/supabase-js';
import { getCustomerConfig, getCustomerId } from '../../app.js'; // Import getCustomerConfig and getCustomerId from app.js

let supabaseInstance = null;

/**
 * Initializes and returns a Supabase client instance for server-side operations.
 * This client uses environment variables directly and does not rely on browser-specific globals.
 * It also supports multi-tenancy by using customer-specific Supabase configurations.
 * @param {object} req - The Express request object, used to determine the customer ID from the hostname.
 * @returns {object} The Supabase client instance.
 */
export const getSupabaseServerClient = (req) => {
    // For simplicity in a single-tenant setup, we can use a global instance.
    // For multi-tenant, we might need to create a new client per request based on customerId.
    // For now, let's assume a single instance is sufficient or that getCustomerConfig handles it.

    const customerId = getCustomerId(req.hostname || req.get('host') || 'localhost');
    const customerConfig = getCustomerConfig(customerId, req);

    if (!customerConfig.url || !customerConfig.anonKey) {
        console.error("Supabase URL or Anon Key is missing in server-side configuration.");
        // Fallback to process.env if customerConfig is incomplete, for robustness
        if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
            throw new Error("Critical: Supabase environment variables are not set for server-side client.");
        }
        console.warn("Falling back to default SUPABASE_URL and SUPABASE_ANON_KEY from .env for server-side client.");
        return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
    }

    // If a client instance already exists and its URL matches the current customer's URL, reuse it.
    // This is a basic optimization for single-tenant or sticky-session multi-tenant.
    if (supabaseInstance && supabaseInstance.supabaseUrl === customerConfig.url) {
        return supabaseInstance;
    }

    // Create a new Supabase client instance
    supabaseInstance = createClient(customerConfig.url, customerConfig.anonKey);
    console.log(`Supabase server client initialized for URL: ${customerConfig.url.substring(0, 20)}...`);
    return supabaseInstance;
};

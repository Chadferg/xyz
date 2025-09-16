import { createClient } from "@supabase/supabase-js";
import csv from 'csv-parser';
import fs from 'fs';

const environment = {
  environment: "development",
  apiUrl: "http://localhost:3001",
  apiHost: "http://localhost:3001",
  isLocal: true,
  debug: false,
  google: {
    clientId: "568426014014-a1tob5iatjb3terhj2tc2rmnp2cqpce4.apps.googleusercontent.com",
    clientSecret: "",
    scopes: ["profile", "email"],
    redirectUri: typeof window !== 'undefined' ? window.location.origin : '',
  },
  supabase: {
    url: "https://mseizswoiwyewsidknta.supabase.co",
    anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU"
  },
  flowise: {
    endpoint: "https://flowise-l8hx.onrender.com",
    chatflowId: "68d0aed3-0e29-4f79-a0c0-41507423d913",
    apiKey: "OH/B2Q3LuEryNcP1ogl4x1aF9yWWxP6eBP64/93hjWw="
  }
};

const authConfig = {
    publicPaths: [
        '/00100-user-login/',
        '/00150-user-signup/',
        '/00175-auth-callback/',
        '/pages/02025-quantity-surveying/',
        '/pages/01850-other-parties/',
    ],
    isPublic: (path) => {
        if (environment.isLocal && path.includes('/modal-management')) {
            console.warn("[Auth Config] DEV MODE: Treating " + path + " as public for review.");
            return true;
        }
        return authConfig.publicPaths.some(publicPath => path.includes(publicPath));
    },
    getRedirectUrl: () => {
        const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
        return origin + "/auth-callback";
    },
    getLoginUrl: () => {
        return '/login';
    },
    defaultLoginPath: '/login',
    defaultHomePath: '/home',
    sessionCheckInterval: 5000,
    maxSessionCheckAttempts: 3,
    sessionCheckRetryDelay: 1000,
    passwordRequirements: {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: true
    },
    isLocal: environment.isLocal,
    debug: environment.debug,
    supabase: environment.supabase,
    google: environment.google
};

async function getSupabase() {
    const supabaseUrl = environment.supabase.url;
    const supabaseAnonKey = environment.supabase.anonKey;

    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Supabase URL and anon key are required.');
    }

    return createClient(supabaseUrl, supabaseAnonKey);
}

async function insertPagesFromCSV(csvFilePath) {
  try {
    const supabase = await getSupabase();
    if (!supabase) {
      throw new Error('Supabase client not initialized.');
    }

    const results = [];
    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (data) => {
        // Format date and handle missing page_id
        const createdAt = new Date(data.created_at);
        const updatedAt = new Date(data.updated_at);

        const row = {
          page_prefix: data.page_prefix,
          page_name: data.page_name,
          page_slug: data.page_slug,
          sector_id: data.sector_id,
          created_at: createdAt.toISOString().slice(0, 19).replace('T', ' '),
          updated_at: updatedAt.toISOString().slice(0, 19).replace('T', ' '),
          parent_page_id: data.parent_page_id === '' ? null : null,
          organisation_name: data.organisation_name,
          sector_name: data.sector_name,
          organization_id: data.organization_id
        };

        if (data.page_id !== '') {
          row.page_id = data.page_id;
        }

        results.push(row);
      })
      .on('end', async () => {
        try {
          const { data, error } = await supabase
            .from('pages')
            .insert(results);

          if (error) {
            console.error('Error inserting data:', error);
          } else {
            console.log('Data inserted successfully:', data);
          }
        } catch (error) {
          console.error('Error during insertion:', error);
        }
      });
  } catch (error) {
    console.error('Error:', error);
  }
}

const csvFilePath = '/Users/alistairtennant/Downloads/pages_rows (7).csv';
insertPagesFromCSV(csvFilePath);

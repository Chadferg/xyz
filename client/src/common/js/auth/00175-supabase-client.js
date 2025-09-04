import { createClient } from "@supabase/supabase-js";

console.log("[SUPABASE] Ultra-minimal single instance client");

const SUPABASE_KEY = "__construct_ai_final__";
let client = null;

if (client === null) {
  client = createClient(
    "https://mseizswoiwyewsidknta.supabase.co",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU",
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storage: localStorage,
        storageKey: "construct.ai.single"
      }
    }
  );
  
  if (typeof window !== "undefined") {
    window[SUPABASE_KEY] = client;
  }
}

export function getSupabase() {
  return client;
}

export default { getSupabase };
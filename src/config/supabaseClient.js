import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// SAFETY GUARD: frontend mein secret / service_role key kabhi nahi chalni chahiye.
function looksLikeSecretKey(key = "") {
  if (key.startsWith("sb_secret_")) return true;
  try {
    const payload = JSON.parse(atob(key.split(".")[1]));
    return payload.role === "service_role";
  } catch {
    return false;
  }
}

if (looksLikeSecretKey(supabaseAnonKey)) {
  throw new Error(
    "A SECRET Supabase key was found in the frontend .env. Remove it now and rotate it in the Supabase dashboard. Only the public (anon / publishable) key is allowed here."
  );
}

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;
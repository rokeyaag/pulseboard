import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl?.includes("your-project-id");

/**
 * Shared Supabase client when environment variables are configured.
 * Returns null in local demo mode so the app works without setup friction.
 */
export const supabase: SupabaseClient | null = isConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null;

export const isSupabaseEnabled = Boolean(supabase);

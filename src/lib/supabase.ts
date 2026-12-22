import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

const isConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseKey) &&
  !supabaseUrl?.includes("your-project-id");

/**
 * Shared Supabase client when environment variables are configured.
 * Supports both legacy anon keys and new Supabase publishable keys.
 * Returns null in local demo mode so the app works without setup friction.
 */
export const supabase: SupabaseClient | null = isConfigured
  ? createClient(supabaseUrl as string, supabaseKey as string)
  : null;

export const isSupabaseEnabled = Boolean(supabase);

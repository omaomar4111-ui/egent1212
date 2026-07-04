// ============================================================================
// EGENT – Supabase Client
// ============================================================================
// Provides a singleton browser client for client components.
//
// NOTE: The Database generic is not passed to createBrowserClient due to a
// type inference issue in @supabase/ssr 0.12.x + @supabase/supabase-js 2.110.x
// where from() returns never[] for typed clients. Type safety is enforced
// at the hook layer (use-clients, use-deals, etc.) via explicit return types.
// RLS policies handle row-level security on the server side.
// ============================================================================

import { createBrowserClient } from "@supabase/ssr";

// ---------------------------------------------------------------------------
// Environment helpers
// ---------------------------------------------------------------------------
const getSupabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const getSupabaseAnonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// ---------------------------------------------------------------------------
// Browser (client-side) client singleton
// ---------------------------------------------------------------------------
let browserClient: ReturnType<typeof createBrowserClient> | null = null;

/**
 * Returns a singleton Supabase browser client.
 * Returns null in development if env vars are not set (mock mode).
 */
export function getSupabaseClient() {
  if (browserClient) return browserClient;

  const supabaseUrl = getSupabaseUrl();
  const supabaseAnonKey = getSupabaseAnonKey();

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
      "[Supabase] Missing env vars. Running without database connection. " +
      "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local"
    );
    return null;
  }

  browserClient = createBrowserClient(supabaseUrl, supabaseAnonKey);
  return browserClient;
}

// ---------------------------------------------------------------------------
// Convenience re-export
// ---------------------------------------------------------------------------
export const supabase = getSupabaseClient();

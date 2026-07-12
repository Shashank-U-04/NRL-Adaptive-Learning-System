import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/**
 * Whether auth is actually wired. When the app ships de-wired (blank env),
 * this is false and auth calls will fail gracefully instead of crashing the
 * whole app — the public landing still renders. See CONNECT.md.
 */
export const isAuthConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let _client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (!_client) {
    // Fall back to harmless placeholders when de-wired so createClient does
    // not throw at first access; real auth requires the values from CONNECT.md.
    _client = createClient(
      SUPABASE_URL || "https://placeholder.supabase.co",
      SUPABASE_ANON_KEY || "placeholder-anon-key",
    );
  }
  return _client;
}

export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getClient() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

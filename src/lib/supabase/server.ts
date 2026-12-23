import { createClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client, used in Server Components and Route Handlers.
 * Content tables are public-read (see migration RLS policies), so this uses
 * the anon key — never the service-role key, which is reserved for the
 * one-off migration scripts run from a developer machine/CI.
 */
export function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill them in."
    );
  }
  return createClient(url, anonKey, {
    auth: { persistSession: false },
  });
}

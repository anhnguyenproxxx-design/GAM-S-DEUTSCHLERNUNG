"use client";
import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client, used in Client Components (e.g. marking a
 * word as "known"/"hard", saving lesson progress). Uses the public anon key;
 * writes are restricted to the learner_progress / learner_bookmarks tables
 * by the RLS policies in 0001_init.sql.
 */
export function supabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createBrowserClient(url, anonKey);
}

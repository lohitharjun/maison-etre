import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";

const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

// Anonymous client: can only do what the `anon` role is allowed to (read the public catalogue).
export const anonClient = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, options);

// Per-request client that acts AS the signed-in user: every query carries their JWT,
// so Postgres Row Level Security decides what they may see and change.
// This API never uses the service-role key, so a bug here cannot bypass RLS.
export const createUserClient = (accessToken) =>
  createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    ...options,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });

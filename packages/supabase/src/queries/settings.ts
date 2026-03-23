import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types";

type Client = SupabaseClient<Database>;

export async function getSettings(supabase: Client) {
  return supabase
    .from("hackathon_settings")
    .select("*")
    .eq("id", 1)
    .single();
}

export async function updateSettings(
  supabase: Client,
  updates: Database["public"]["Tables"]["hackathon_settings"]["Update"]
) {
  return supabase
    .from("hackathon_settings")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", 1)
    .select()
    .single();
}

export async function isPortalOpen(supabase: Client) {
  const { data, error } = await supabase.rpc("is_portal_open");
  if (error) return false;
  return data as boolean;
}

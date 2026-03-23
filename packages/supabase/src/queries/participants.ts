import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types";

type Client = SupabaseClient<Database>;

export async function getProfile(supabase: Client, userId: string) {
  return supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
}

export async function getAllParticipants(supabase: Client) {
  return supabase
    .from("profiles")
    .select("*")
    .eq("role", "participant")
    .order("created_at", { ascending: false });
}

export async function checkInParticipant(
  supabase: Client,
  userId: string,
  checkedIn: boolean
) {
  return supabase
    .from("profiles")
    .update({
      is_checked_in: checkedIn,
      checked_in_at: checkedIn ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
}

export async function getParticipantCount(supabase: Client) {
  return supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "participant");
}

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types";

type Client = SupabaseClient<Database>;

export async function getActiveTimer(supabase: Client) {
  return supabase
    .from("timers")
    .select("*")
    .eq("is_active", true)
    .single();
}

export async function getTimer(supabase: Client, timerId: string) {
  return supabase
    .from("timers")
    .select("*")
    .eq("id", timerId)
    .single();
}

export async function getAllTimers(supabase: Client) {
  return supabase
    .from("timers")
    .select("*")
    .order("created_at", { ascending: false });
}

export async function createTimer(
  supabase: Client,
  title: string,
  deadline: string,
  createdBy: string
) {
  return supabase
    .from("timers")
    .insert({ title, deadline, created_by: createdBy })
    .select()
    .single();
}

export async function updateTimer(
  supabase: Client,
  timerId: string,
  updates: Database["public"]["Tables"]["timers"]["Update"]
) {
  return supabase
    .from("timers")
    .update(updates)
    .eq("id", timerId)
    .select()
    .single();
}

export async function deleteTimer(supabase: Client, timerId: string) {
  return supabase.from("timers").delete().eq("id", timerId);
}

export async function setActiveTimer(supabase: Client, timerId: string) {
  // Deactivate all timers first
  await supabase.from("timers").update({ is_active: false }).neq("id", "");
  // Activate the chosen one
  return supabase
    .from("timers")
    .update({ is_active: true })
    .eq("id", timerId)
    .select()
    .single();
}

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types";

type Client = SupabaseClient<Database>;

export async function getActiveCustomFields(supabase: Client) {
  return supabase
    .from("custom_fields")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
}

export async function getAllCustomFields(supabase: Client) {
  return supabase
    .from("custom_fields")
    .select("*")
    .order("sort_order", { ascending: true });
}

export async function createCustomField(
  supabase: Client,
  field: Database["public"]["Tables"]["custom_fields"]["Insert"]
) {
  return supabase
    .from("custom_fields")
    .insert(field)
    .select()
    .single();
}

export async function updateCustomField(
  supabase: Client,
  fieldId: string,
  updates: Database["public"]["Tables"]["custom_fields"]["Update"]
) {
  return supabase
    .from("custom_fields")
    .update(updates)
    .eq("id", fieldId)
    .select()
    .single();
}

export async function deleteCustomField(supabase: Client, fieldId: string) {
  return supabase.from("custom_fields").delete().eq("id", fieldId);
}

export async function getResponsesForProfile(
  supabase: Client,
  profileId: string
) {
  return supabase
    .from("custom_field_responses")
    .select("*")
    .eq("profile_id", profileId);
}

export async function getAllResponses(supabase: Client) {
  return supabase
    .from("custom_field_responses")
    .select("*");
}

export async function upsertResponse(
  supabase: Client,
  profileId: string,
  fieldId: string,
  value: string,
  selectedOptions: string[]
) {
  return supabase
    .from("custom_field_responses")
    .upsert(
      {
        profile_id: profileId,
        field_id: fieldId,
        value,
        selected_options: selectedOptions,
      },
      { onConflict: "profile_id,field_id" }
    )
    .select()
    .single();
}

"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase-browser";
import type { CustomField } from "@hatch/types";

export function useParticipants() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["participants"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCurrentAdminUser() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["current-admin-user"],
    queryFn: async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      if (error) throw error;
      return user;
    },
  });
}

export function useCustomFields() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["custom-fields"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("custom_fields")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return data as unknown as CustomField[];
    },
  });
}

export function useCustomFieldResponses() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["custom-field-responses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("custom_field_responses")
        .select("*");
      if (error) throw error;
      return data;
    },
  });
}

export function useCheckInMutation() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ profileId, checked }: { profileId: string; checked: boolean }) => {
      const { error } = await supabase
        .from("profiles")
        .update({
          is_checked_in: checked,
          checked_in_at: checked ? new Date().toISOString() : null,
        })
        .eq("id", profileId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participants"] });
    },
  });
}

export function useRoleMutation() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      profileId,
      role,
    }: {
      profileId: string;
      role: "admin" | "participant";
    }) => {
      const { error } = await supabase
        .from("profiles")
        .update({ role })
        .eq("id", profileId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participants"] });
    },
  });
}

export function useCreateAdminMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      full_name,
      email,
      password,
    }: {
      full_name: string;
      email: string;
      password: string;
    }) => {
      const response = await fetch("/api/admins", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ full_name, email, password }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to create admin account.");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participants"] });
    },
  });
}

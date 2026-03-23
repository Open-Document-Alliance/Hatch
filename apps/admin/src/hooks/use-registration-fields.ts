"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase-browser";
import type { CustomField } from "@hatch/types";

export function useRegistrationFields() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["registration-fields"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("custom_fields")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return data as unknown as CustomField[];
    },
  });
}

export function useCreateField() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (field: {
      label: string;
      description: string;
      field_type: "text" | "multiselect";
      options: string[];
      required: boolean;
      sort_order: number;
    }) => {
      const { error } = await supabase.from("custom_fields").insert({
        ...field,
        is_active: true,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registration-fields"] });
    },
  });
}

export function useUpdateField() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<{
      label: string;
      description: string;
      field_type: "text" | "multiselect";
      options: string[];
      required: boolean;
      sort_order: number;
      is_active: boolean;
    }>) => {
      const { error } = await supabase
        .from("custom_fields")
        .update({ ...updates, updated_at: new Date().toISOString() } as any)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registration-fields"] });
    },
  });
}

export function useDeleteField() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("custom_fields").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registration-fields"] });
    },
  });
}

"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase-browser";

export function useTimers() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["timers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("timers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateTimer() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ title, deadline, userId }: { title: string; deadline: string; userId: string }) => {
      const { error } = await supabase.from("timers").insert({
        title,
        deadline,
        created_by: userId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timers"] });
    },
  });
}

export function useDeleteTimer() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (timerId: string) => {
      const { error } = await supabase.from("timers").delete().eq("id", timerId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timers"] });
    },
  });
}

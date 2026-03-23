"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase-browser";

export function useTeams() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["teams"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teams")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useTeamMembers() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["team-members"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, team_id, is_checked_in")
        .not("team_id", "is", null);
      if (error) throw error;
      return data;
    },
  });
}

export function useToggleTeamComplete() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ teamId, complete }: { teamId: string; complete: boolean }) => {
      const { error } = await supabase
        .from("teams")
        .update({ is_complete: complete })
        .eq("id", teamId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams"] });
    },
  });
}

import { z } from "zod";
import type { Profile } from "./participant";

export const createTeamSchema = z.object({
  name: z.string().min(2, "Team name must be at least 2 characters").max(50),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;

export const joinTeamSchema = z.object({
  code: z
    .string()
    .length(6, "Join code must be exactly 6 characters")
    .toUpperCase(),
});

export type JoinTeamInput = z.infer<typeof joinTeamSchema>;

export interface Team {
  id: string;
  name: string;
  join_code: string;
  created_by: string;
  is_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface TeamWithMembers extends Team {
  members: Profile[];
}

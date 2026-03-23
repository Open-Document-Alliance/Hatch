import { z } from "zod";

export const updateSettingsSchema = z.object({
  is_initialized: z.boolean().optional(),
  portal_active: z.boolean().optional(),
  portal_active_from: z.string().datetime().nullable().optional(),
  portal_active_until: z.string().datetime().nullable().optional(),
  max_signups: z.number().int().min(1).optional(),
  max_teams: z.number().int().min(1).optional(),
  min_team_size: z.number().int().min(1).optional(),
  max_team_size: z.number().int().min(1).optional(),
  hackathon_name: z.string().min(1).optional(),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;

export const bootstrapAdminSchema = z.object({
  hackathon_name: z.string().min(2, "Event name must be at least 2 characters"),
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type BootstrapAdminInput = z.infer<typeof bootstrapAdminSchema>;

export const createAdminSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type CreateAdminInput = z.infer<typeof createAdminSchema>;

export interface HackathonSettings {
  id: number;
  is_initialized: boolean;
  initialized_at: string | null;
  initialized_by: string | null;
  portal_active: boolean;
  portal_active_from: string | null;
  portal_active_until: string | null;
  max_signups: number;
  max_teams: number;
  min_team_size: number;
  max_team_size: number;
  hackathon_name: string;
  updated_at: string;
}

import { z } from "zod";

export const FieldType = {
  TEXT: "text",
  MULTISELECT: "multiselect",
} as const;

export type FieldType = (typeof FieldType)[keyof typeof FieldType];

export const createCustomFieldSchema = z.object({
  label: z.string().min(1, "Label is required").max(100),
  description: z.string().max(500).optional().default(""),
  field_type: z.enum(["text", "multiselect"]),
  options: z.array(z.string().min(1)).optional().default([]),
  required: z.boolean().optional().default(false),
  sort_order: z.number().int().optional().default(0),
});

export type CreateCustomFieldInput = z.infer<typeof createCustomFieldSchema>;

export interface CustomField {
  id: string;
  label: string;
  description: string;
  field_type: FieldType;
  options: string[];
  required: boolean;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomFieldResponse {
  id: string;
  profile_id: string;
  field_id: string;
  value: string;
  selected_options: string[];
  created_at: string;
  updated_at: string;
}

/** A profile with its custom field responses attached */
export interface ProfileWithResponses {
  id: string;
  email: string;
  full_name: string;
  role: string;
  team_id: string | null;
  is_checked_in: boolean;
  checked_in_at: string | null;
  created_at: string;
  updated_at: string;
  responses: Record<string, CustomFieldResponse>;
}

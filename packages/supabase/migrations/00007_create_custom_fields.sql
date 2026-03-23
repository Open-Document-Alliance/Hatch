-- Custom registration fields defined by admins
CREATE TABLE public.custom_fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  description text DEFAULT '',
  field_type text NOT NULL CHECK (field_type IN ('text', 'multiselect')),
  options jsonb DEFAULT '[]'::jsonb,  -- for multiselect: ["Vegetarian", "Vegan", "Gluten-free"]
  required boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_custom_fields_active ON public.custom_fields(is_active, sort_order);

CREATE TRIGGER custom_fields_updated_at
  BEFORE UPDATE ON public.custom_fields
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Participant responses to custom fields
CREATE TABLE public.custom_field_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  field_id uuid NOT NULL REFERENCES public.custom_fields(id) ON DELETE CASCADE,
  value text NOT NULL DEFAULT '',           -- for text fields
  selected_options jsonb DEFAULT '[]'::jsonb, -- for multiselect: ["Vegetarian", "Vegan"]
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(profile_id, field_id)
);

CREATE INDEX idx_custom_field_responses_profile ON public.custom_field_responses(profile_id);
CREATE INDEX idx_custom_field_responses_field ON public.custom_field_responses(field_id);

CREATE TRIGGER custom_field_responses_updated_at
  BEFORE UPDATE ON public.custom_field_responses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS
ALTER TABLE public.custom_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_field_responses ENABLE ROW LEVEL SECURITY;

-- Custom fields: anyone can read (registration form needs them), admins can write
CREATE POLICY "Anyone can read active custom fields"
  ON public.custom_fields FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert custom fields"
  ON public.custom_fields FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update custom fields"
  ON public.custom_fields FOR UPDATE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can delete custom fields"
  ON public.custom_fields FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Custom field responses: users can insert/update their own, admins can read all
CREATE POLICY "Users can read own responses"
  ON public.custom_field_responses FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

CREATE POLICY "Admins can read all responses"
  ON public.custom_field_responses FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Users can insert own responses"
  ON public.custom_field_responses FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Users can update own responses"
  ON public.custom_field_responses FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid());

-- Enable realtime for custom fields (admin changes show on registration form)
ALTER PUBLICATION supabase_realtime ADD TABLE public.custom_fields;

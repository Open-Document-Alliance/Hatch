-- Hackathon settings (singleton row)
CREATE TABLE public.hackathon_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  portal_active boolean NOT NULL DEFAULT false,
  portal_active_from timestamptz NULL,
  portal_active_until timestamptz NULL,
  max_signups int NOT NULL DEFAULT 200,
  max_teams int NOT NULL DEFAULT 50,
  min_team_size int NOT NULL DEFAULT 2,
  max_team_size int NOT NULL DEFAULT 5,
  hackathon_name text NOT NULL DEFAULT 'Hackathon',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Insert the singleton settings row
INSERT INTO public.hackathon_settings (id) VALUES (1);

-- Helper: check if portal is currently open
CREATE OR REPLACE FUNCTION public.is_portal_open()
RETURNS boolean AS $$
DECLARE
  s public.hackathon_settings%ROWTYPE;
BEGIN
  SELECT * INTO s FROM public.hackathon_settings WHERE id = 1;
  IF NOT s.portal_active THEN RETURN false; END IF;
  IF s.portal_active_from IS NOT NULL AND now() < s.portal_active_from THEN RETURN false; END IF;
  IF s.portal_active_until IS NOT NULL AND now() > s.portal_active_until THEN RETURN false; END IF;
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

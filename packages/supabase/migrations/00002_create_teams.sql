-- Create teams table
CREATE TABLE public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  join_code text UNIQUE NOT NULL DEFAULT '',
  created_by uuid NOT NULL REFERENCES public.profiles(id),
  is_complete boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_teams_join_code ON public.teams(join_code);

-- Add foreign key from profiles.team_id → teams.id
ALTER TABLE public.profiles
  ADD CONSTRAINT fk_profiles_team
  FOREIGN KEY (team_id) REFERENCES public.teams(id) ON DELETE SET NULL;

-- Generate unique 6-character join code
CREATE OR REPLACE FUNCTION public.generate_join_code()
RETURNS trigger AS $$
DECLARE
  code text;
  exists_already boolean;
BEGIN
  LOOP
    code := upper(substr(md5(random()::text), 1, 6));
    SELECT EXISTS(SELECT 1 FROM public.teams WHERE join_code = code) INTO exists_already;
    EXIT WHEN NOT exists_already;
  END LOOP;
  NEW.join_code := code;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER teams_generate_join_code
  BEFORE INSERT ON public.teams
  FOR EACH ROW EXECUTE FUNCTION public.generate_join_code();

CREATE TRIGGER teams_updated_at
  BEFORE UPDATE ON public.teams
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Atomic join team function (called via RPC)
CREATE OR REPLACE FUNCTION public.join_team(code text)
RETURNS uuid AS $$
DECLARE
  target_team public.teams%ROWTYPE;
  member_count int;
  max_size int;
BEGIN
  SELECT * INTO target_team FROM public.teams WHERE join_code = upper(code);
  IF target_team IS NULL THEN
    RAISE EXCEPTION 'Team not found';
  END IF;
  IF target_team.is_complete THEN
    RAISE EXCEPTION 'Team is finalized and not accepting members';
  END IF;

  SELECT count(*) INTO member_count FROM public.profiles WHERE team_id = target_team.id;
  SELECT max_team_size INTO max_size FROM public.hackathon_settings WHERE id = 1;
  IF member_count >= max_size THEN
    RAISE EXCEPTION 'Team is full';
  END IF;

  -- Check caller is not already on a team
  IF (SELECT team_id FROM public.profiles WHERE id = auth.uid()) IS NOT NULL THEN
    RAISE EXCEPTION 'You are already on a team. Leave your current team first.';
  END IF;

  UPDATE public.profiles
  SET team_id = target_team.id, updated_at = now()
  WHERE id = auth.uid();

  RETURN target_team.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

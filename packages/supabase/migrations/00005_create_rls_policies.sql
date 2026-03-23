-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hackathon_settings ENABLE ROW LEVEL SECURITY;

-- Helper: check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ============================================================
-- PROFILES policies
-- ============================================================
-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Admins can read all profiles
CREATE POLICY "Admins can read all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Users can update their own name
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Admins can update any profile (check-in, team assignment, etc.)
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- ============================================================
-- TEAMS policies
-- ============================================================
-- Authenticated users can read teams (needed after joining)
CREATE POLICY "Authenticated users can read teams"
  ON public.teams FOR SELECT
  TO authenticated
  USING (true);

-- Participants can create teams (portal must be open)
CREATE POLICY "Participants can create teams"
  ON public.teams FOR INSERT
  TO authenticated
  WITH CHECK (
    created_by = auth.uid()
    AND public.is_portal_open()
  );

-- Team creator can update name
CREATE POLICY "Team creator can update own team"
  ON public.teams FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid());

-- Admins can update any team
CREATE POLICY "Admins can update any team"
  ON public.teams FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Admins can delete teams
CREATE POLICY "Admins can delete teams"
  ON public.teams FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================
-- TIMERS policies
-- ============================================================
-- Anyone can read timers (public castable display)
CREATE POLICY "Anyone can read timers"
  ON public.timers FOR SELECT
  TO anon, authenticated
  USING (true);

-- Admins can create timers
CREATE POLICY "Admins can create timers"
  ON public.timers FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- Admins can update timers
CREATE POLICY "Admins can update timers"
  ON public.timers FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Admins can delete timers
CREATE POLICY "Admins can delete timers"
  ON public.timers FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================
-- HACKATHON_SETTINGS policies
-- ============================================================
-- Anyone can read settings (participant app needs portal status)
CREATE POLICY "Anyone can read settings"
  ON public.hackathon_settings FOR SELECT
  TO anon, authenticated
  USING (true);

-- Admins can update settings
CREATE POLICY "Admins can update settings"
  ON public.hackathon_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Enable realtime for settings and timers
ALTER PUBLICATION supabase_realtime ADD TABLE public.hackathon_settings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.timers;

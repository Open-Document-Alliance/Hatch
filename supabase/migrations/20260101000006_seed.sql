-- Seed data for development
-- NOTE: In production, create your first admin by running:
--   UPDATE profiles SET role = 'admin' WHERE email = 'your@email.com';
--
-- For local development with Supabase CLI, test users are created via
-- the Supabase dashboard or auth API. This seed ensures the settings row exists.

-- Ensure settings row exists (idempotent)
INSERT INTO public.hackathon_settings (id, portal_active, hackathon_name)
VALUES (1, true, 'Hatch Demo Hackathon')
ON CONFLICT (id) DO UPDATE SET
  portal_active = true,
  hackathon_name = 'Hatch Demo Hackathon';

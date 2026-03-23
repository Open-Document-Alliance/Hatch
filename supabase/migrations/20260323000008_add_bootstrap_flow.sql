ALTER TABLE public.hackathon_settings
  ADD COLUMN is_initialized boolean NOT NULL DEFAULT false,
  ADD COLUMN initialized_at timestamptz NULL,
  ADD COLUMN initialized_by uuid NULL REFERENCES public.profiles(id) ON DELETE SET NULL;

UPDATE public.hackathon_settings
SET
  is_initialized = true,
  initialized_at = COALESCE(initialized_at, now())
WHERE EXISTS (
  SELECT 1
  FROM public.profiles
  WHERE role = 'admin'
);

CREATE OR REPLACE FUNCTION public.is_hackathon_initialized()
RETURNS boolean AS $$
DECLARE
  s public.hackathon_settings%ROWTYPE;
BEGIN
  SELECT * INTO s FROM public.hackathon_settings WHERE id = 1;
  RETURN COALESCE(s.is_initialized, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.prevent_last_admin_demotion()
RETURNS trigger AS $$
BEGIN
  IF OLD.role = 'admin' AND NEW.role <> 'admin' THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE role = 'admin' AND id <> OLD.id
    ) THEN
      RAISE EXCEPTION 'At least one admin must remain on the event.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS prevent_last_admin_demotion_trigger ON public.profiles;

CREATE TRIGGER prevent_last_admin_demotion_trigger
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_last_admin_demotion();

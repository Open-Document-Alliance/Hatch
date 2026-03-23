-- Create timers table
CREATE TABLE public.timers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  deadline timestamptz NOT NULL,
  started_at timestamptz NULL,
  is_active boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Only one timer can be active at a time
CREATE UNIQUE INDEX idx_timers_single_active
  ON public.timers (is_active)
  WHERE is_active = true;

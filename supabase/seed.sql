-- Seed data for local development
-- Ensures the singleton settings row exists
INSERT INTO public.hackathon_settings (id, portal_active, hackathon_name)
VALUES (1, true, 'Hatch Demo Hackathon')
ON CONFLICT (id) DO UPDATE SET
  portal_active = true,
  hackathon_name = 'Hatch Demo Hackathon';

-- Sample custom registration fields
INSERT INTO public.custom_fields (label, description, field_type, options, required, sort_order, is_active)
VALUES
  ('Dietary Requirements', 'Let us know about any dietary needs', 'multiselect', '["Vegetarian", "Vegan", "Gluten-free", "Halal", "Kosher", "None"]', true, 1, true),
  ('T-Shirt Size', 'For your swag bag', 'multiselect', '["XS", "S", "M", "L", "XL", "XXL"]', false, 2, true),
  ('Skills / Interests', 'What are you excited to work on?', 'text', '[]', false, 3, true);

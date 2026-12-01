-- Baseline categories only (no MVP dummy creators / datacuts).
-- House inventory: paste seed-marketplace migration + seed-heroes.sql
-- Remove leftovers already in a project: supabase/delete-mvp-dummy-catalog.sql

insert into public.categories (id, name, slug, count, icon, color, blurb) values
  ('finance', 'Finance', 'finance', '0', 'finance', '#c6ff4a', 'Market signals, credit risk, and institutional research sets.'),
  ('healthcare', 'Healthcare', 'healthcare', '0', 'healthcare', '#82d8ff', 'Clinical, outcomes, and care-delivery datasets from practitioners.'),
  ('engineering', 'Engineering', 'engineering', '0', 'engineering', '#ffc873', 'Materials, systems, and applied engineering observations.'),
  ('food-culinary', 'Food & Culinary', 'food-culinary', '0', 'culinary', '#ff9b8a', 'Sensory profiles, recipes science, and food supply observations.'),
  ('energy', 'Energy', 'energy', '0', 'energy', '#a9a2ff', 'Grid load, renewables, and residential usage patterns.'),
  ('sports-fitness', 'Sports & Fitness', 'sports-fitness', '0', 'fitness', '#7ce6ba', 'Biomechanics, training load, and human performance data.')
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  count = excluded.count,
  icon = excluded.icon,
  color = excluded.color,
  blurb = excluded.blurb;

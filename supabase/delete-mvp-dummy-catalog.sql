-- Remove Phase-1 MVP dummy catalog rows from a live project.
-- Does NOT touch house seed heroes (ids 101–120, ledgerline / voltcap / …).
-- Paste in Supabase SQL Editor after seed-heroes.sql if dummies are still visible.
-- Safe to re-run (no-op when rows are already gone).
--
-- Order matters: reports.datacut_id / creator_id are ON DELETE SET NULL, but
-- reports_target_present requires the matching id — so DELETE reports first
-- (23514 if you skip this). purchases/entitlements are ON DELETE RESTRICT.

-- Known MVP seed creators (packages/core mock + former supabase/seed.sql)
-- Known MVP datacut ids 1–5 / slugs below (id 5 was mock-only; include by slug).

with doomed_cuts as (
  select d.id
  from public.datacuts d
  where d.id in (1, 2, 3, 4, 5)
     or d.slug in (
       'global-coffee-flavor-roast-profiles',
       'residential-energy-usage-patterns',
       'human-movement-biomechanics',
       'market-sentiment-signal-archive',
       'origin-cacao-bean-scores'
     )
)
delete from public.reports r
using doomed_cuts
where r.datacut_id = doomed_cuts.id;

delete from public.reports
where creator_id in ('meridian', 'kinetic', 'sensory', 'gridworks');

with doomed as (
  select d.id
  from public.datacuts d
  where d.id in (1, 2, 3, 4, 5)
     or d.slug in (
       'global-coffee-flavor-roast-profiles',
       'residential-energy-usage-patterns',
       'human-movement-biomechanics',
       'market-sentiment-signal-archive',
       'origin-cacao-bean-scores'
     )
)
delete from public.purchases p
using doomed
where p.datacut_id = doomed.id;

with doomed as (
  select d.id
  from public.datacuts d
  where d.id in (1, 2, 3, 4, 5)
     or d.slug in (
       'global-coffee-flavor-roast-profiles',
       'residential-energy-usage-patterns',
       'human-movement-biomechanics',
       'market-sentiment-signal-archive',
       'origin-cacao-bean-scores'
     )
)
delete from public.entitlements e
using doomed
where e.datacut_id = doomed.id;

delete from public.datacuts
where id in (1, 2, 3, 4, 5)
   or slug in (
     'global-coffee-flavor-roast-profiles',
     'residential-energy-usage-patterns',
     'human-movement-biomechanics',
     'market-sentiment-signal-archive',
     'origin-cacao-bean-scores'
   );

delete from public.creators
where id in ('meridian', 'kinetic', 'sensory', 'gridworks')
   or slug in (
     'meridian-analytics',
     'kinetic-intelligence',
     'the-sensory-lab',
     'gridworks-research'
   );

-- Keep sequence above remaining rows (heroes 101–120, real listings, …)
select setval(
  pg_get_serial_sequence('public.datacuts', 'id'),
  (select coalesce(max(id), 1) from public.datacuts)
);

-- Seed marketplace: vertical categories, seeded-review kill-switch columns,
-- source_url on listings. Paste after sample/reviews migrations.

-- Verticals for hero inventory (icons reuse existing IndustryIconName values)
insert into public.categories (id, name, slug, count, icon, color, blurb) values
  ('climate', 'Climate', 'climate', '0', 'energy', '#7ce6ba',
   'Open climate indicators, emissions aggregates, and weather normals.'),
  ('ecommerce', 'Ecommerce', 'ecommerce', '0', 'finance', '#ffc873',
   'Category benchmarks, basket indices, and retail traffic aggregates.'),
  ('geospatial', 'Geospatial', 'geospatial', '0', 'engineering', '#82d8ff',
   'Boundaries, place indices, and open geographic reference tables.'),
  ('labor', 'Labor', 'labor', '0', 'fitness', '#ff9b8a',
   'Public wage bands, employment aggregates, and workforce tables.')
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  icon = excluded.icon,
  color = excluded.color,
  blurb = excluded.blurb;

-- Optional provenance URL (LICENSE + source also ship inside downloadable README)
alter table public.datacuts
  add column if not exists source_url text;

comment on column public.datacuts.source_url is
  'Upstream open-data or methodology URL shown in listing README artifacts.';

-- Seeded anonymous reviews: no auth user; kill-switch via visible=false
alter table public.reviews
  add column if not exists is_seeded boolean not null default false,
  add column if not exists display_name text;

alter table public.reviews
  alter column user_id drop not null;

-- Replace unique(user_id, datacut_id) so multiple seeded rows can share null user_id
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'reviews_user_id_datacut_id_key'
      and conrelid = 'public.reviews'::regclass
  ) then
    alter table public.reviews drop constraint reviews_user_id_datacut_id_key;
  end if;
end $$;

create unique index if not exists reviews_user_datacut_uidx
  on public.reviews (user_id, datacut_id)
  where user_id is not null;

alter table public.reviews drop constraint if exists reviews_seeded_xor_user;
alter table public.reviews
  add constraint reviews_seeded_xor_user check (
    (is_seeded = true and user_id is null)
    or (is_seeded = false and user_id is not null)
  );

comment on column public.reviews.is_seeded is
  'Platform-seeded anonymous review. Kill-switch: update reviews set visible=false where is_seeded;';
comment on column public.reviews.display_name is
  'Public label for seeded rows (e.g. Anonymous). Ignored for real purchasers.';

-- Soft env hide also exists (NEXT_PUBLIC_SHOW_SEEDED_REVIEWS=0). Hard kill:
--   update public.reviews set visible = false where is_seeded = true;

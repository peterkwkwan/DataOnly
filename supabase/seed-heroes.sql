-- Hand-crafted ~20 hero marketplace listings (DataOnly house brands).
-- Paste AFTER migrations including 20260331000000_seed_marketplace.sql
-- Then run: npm run seed:heroes -- --upload
-- (uploads sample + full ZIP with LICENSE+README into private datacuts bucket)
-- Safe to re-run: upserts by id / unique slug.

-- House creators (user_id null — curated / shared Connect)
insert into public.creators (
  id, user_id, name, slug, specialty, cuts, followers, initials, color, verified, verified_at, bio
) values
  ('ledgerline', null, 'Ledgerline Research', 'ledgerline-research', 'Financial Intelligence', 2, '2.1K', 'LR', '#c6ff4a', true, now(), 'House brand packaging open market and credit aggregates for builders.'),
  ('voltcap', null, 'Volt Capital Data', 'volt-capital-data', 'Markets & Credit', 2, '1.8K', 'VC', '#8fd8ff', true, now(), 'Curated equity and rate features from public filings and open series.'),
  ('pubhealth', null, 'Public Health Aggregates', 'public-health-aggregates', 'Population Health Stats', 2, '3.4K', 'PH', '#82d8ff', true, now(), 'Aggregate-only public health tables — never person-level records.'),
  ('clinicmetrics', null, 'ClinicMetrics Lab', 'clinicmetrics-lab', 'Care Delivery Stats', 1, '1.2K', 'CM', '#7ce6ba', false, null, 'Facility- and region-level care delivery benchmarks from open sources.'),
  ('atmosledger', null, 'Atmosphere Ledger', 'atmosphere-ledger', 'Climate Indicators', 2, '2.7K', 'AL', '#7ce6ba', true, now(), 'Open climate normals and emissions aggregates, reformatted for product use.'),
  ('carbonatlas', null, 'Carbon Atlas Co', 'carbon-atlas-co', 'Emissions & Energy', 1, '1.5K', 'CA', '#a9a2ff', false, null, 'Synthetic + open emissions panels for climate product prototypes.'),
  ('shelfsignal', null, 'ShelfSignal', 'shelfsignal', 'Retail Category Data', 2, '2.9K', 'SS', '#ffc873', true, now(), 'Category benchmarks and basket indices for ecommerce teams.'),
  ('basketindex', null, 'Basket Index', 'basket-index', 'Ecommerce Benchmarks', 2, '1.6K', 'BI', '#ff9b8a', false, null, 'Synthetic retail traffic and conversion ladders for merchandising tests.'),
  ('parcelgrid', null, 'Parcel Gridworks', 'parcel-gridworks', 'Place & Boundaries', 2, '2.2K', 'PG', '#82d8ff', true, now(), 'Open geospatial reference tables and place indices.'),
  ('placeframe', null, 'Placeframe Data', 'placeframe-data', 'Geospatial Indices', 1, '980', 'PF', '#ffc873', false, null, 'Lightweight place frames for mapping and logistics prototypes.'),
  ('workforcetables', null, 'Workforce Tables', 'workforce-tables', 'Labor Aggregates', 2, '2.4K', 'WT', '#ff9b8a', true, now(), 'Public employment and wage-band aggregates — no person-level rows.'),
  ('wageband', null, 'Wageband Research', 'wageband-research', 'Wage & Occupation Stats', 1, '1.1K', 'WR', '#c6ff4a', false, null, 'Occupation wage bands and labor force participation aggregates.')
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  specialty = excluded.specialty,
  cuts = excluded.cuts,
  followers = excluded.followers,
  initials = excluded.initials,
  color = excluded.color,
  verified = excluded.verified,
  verified_at = excluded.verified_at,
  bio = excluded.bio;

-- Hero datacuts (storage paths filled by seed:heroes --upload)
insert into public.datacuts (
  id, slug, title, creator_id, category_id, price, rating, reviews, size, records,
  accent, art, updated_label, format, license, description, status, source_url
) values
  (101, 'us-equity-daily-factor-panel', 'US Equity Daily Factor Panel', 'ledgerline', 'finance', 29, 4.8, 3, '4.2 MB', '12.5K', '#d8ff78', 'finance', 'Updated recently', 'ZIP', 'commercial', 'Synthetic daily factor features for liquid US names (momentum, value, size proxies). Head-row sample free; full panel paid.', 'published', 'https://www.sec.gov/data'),
  (102, 'municipal-bond-yield-spreads', 'Municipal Bond Yield Spreads', 'ledgerline', 'finance', 19, 4.7, 2, '1.8 MB', '6.2K', '#c6ff4a', 'finance', 'Updated recently', 'ZIP', 'commercial', 'State-level muni yield spreads vs Treasuries (synthetic panel grounded in public rate shapes).', 'published', 'https://fiscaldata.treasury.gov/'),
  (103, 'credit-card-delinquency-rates-by-region', 'Credit Card Delinquency Rates by Region', 'voltcap', 'finance', 24, 4.9, 3, '890 KB', '3.1K', '#8fd8ff', 'finance', 'Updated recently', 'ZIP', 'commercial', 'Regional credit-card delinquency rate aggregates (synthetic). No account-level rows.', 'published', 'https://www.federalreserve.gov/data.htm'),
  (104, 'fx-pair-volatility-surface-snapshot', 'FX Pair Volatility Surface Snapshot', 'voltcap', 'finance', 49, 4.6, 2, '2.1 MB', '8.4K', '#b9b2ff', 'finance', 'Updated recently', 'ZIP', 'commercial', 'Mid-tier synthetic FX implied-vol surface snapshots across major pairs and tenors.', 'published', 'https://www.bis.org/statistics/index.htm'),
  (105, 'county-vaccination-coverage-aggregates', 'County Vaccination Coverage Aggregates', 'pubhealth', 'healthcare', 15, 4.8, 3, '1.4 MB', '5.0K', '#82d8ff', 'data', 'Updated recently', 'ZIP', 'commercial', 'County-level vaccination coverage percentages (synthetic aggregates). No person-level health data.', 'published', 'https://data.cdc.gov/'),
  (106, 'hospital-capacity-weekly-aggregates', 'Hospital Capacity Weekly Aggregates', 'pubhealth', 'healthcare', 22, 4.7, 2, '2.6 MB', '9.8K', '#89eac2', 'data', 'Updated recently', 'ZIP', 'commercial', 'Weekly hospital bed occupancy aggregates by state (synthetic). Facility IDs only — no patients.', 'published', 'https://healthdata.gov/'),
  (107, 'clinic-wait-time-benchmarks-by-specialty', 'Clinic Wait Time Benchmarks by Specialty', 'clinicmetrics', 'healthcare', 12, 4.5, 2, '640 KB', '2.4K', '#7ce6ba', 'data', 'Updated recently', 'ZIP', 'personal', 'Specialty-level median wait-day benchmarks by metro (synthetic aggregates).', 'published', 'https://www.ahrq.gov/data/index.html'),
  (108, 'us-city-climate-normals-1991-2020', 'US City Climate Normals 1991–2020', 'atmosledger', 'climate', 18, 4.9, 3, '3.3 MB', '11K', '#7ce6ba', 'energy', 'Updated recently', 'ZIP', 'commercial', 'City monthly climate normals (temp, precip) reformatted from open NOAA-style tables + synthetic fill.', 'published', 'https://www.ncei.noaa.gov/'),
  (109, 'state-ghg-emissions-inventory-panel', 'State GHG Emissions Inventory Panel', 'atmosledger', 'climate', 27, 4.6, 2, '1.1 MB', '4.5K', '#a9a2ff', 'energy', 'Updated recently', 'ZIP', 'commercial', 'State greenhouse-gas inventory panel by sector (synthetic aggregates aligned to open inventory shapes).', 'published', 'https://www.epa.gov/ghgemissions'),
  (110, 'renewable-generation-hourly-profiles', 'Renewable Generation Hourly Profiles', 'carbonatlas', 'climate', 79, 4.8, 2, '5.6 MB', '18K', '#b9b2ff', 'energy', 'Updated recently', 'ZIP', 'commercial', 'Mid-anchor synthetic hourly wind/solar generation profiles by ISO region.', 'published', 'https://www.eia.gov/'),
  (111, 'category-conversion-ladder-benchmarks', 'Category Conversion Ladder Benchmarks', 'shelfsignal', 'ecommerce', 21, 4.7, 3, '980 KB', '3.6K', '#ffc873', 'data', 'Updated recently', 'ZIP', 'commercial', 'Synthetic ecommerce funnel benchmarks (view→cart→purchase) by category and device.', 'published', 'https://www.census.gov/retail/index.html'),
  (112, 'sku-price-elasticity-toy-panel', 'SKU Price Elasticity Toy Panel', 'shelfsignal', 'ecommerce', 16, 4.5, 2, '1.5 MB', '5.2K', '#ff9b8a', 'data', 'Updated recently', 'ZIP', 'commercial', 'Synthetic SKU weekly price/units panel for elasticity toy models (no real retailer PII).', 'published', 'https://www.bls.gov/cpi/'),
  (113, 'marketplace-seller-tier-cohorts', 'Marketplace Seller Tier Cohorts', 'basketindex', 'ecommerce', 14, 4.6, 2, '720 KB', '2.8K', '#ffc873', 'data', 'Updated recently', 'ZIP', 'personal', 'Synthetic seller-tier cohorts (GMV bands, fulfillment mix) for marketplace analytics UIs.', 'published', 'https://www.sba.gov/advocacy/small-business-facts'),
  (114, 'retail-traffic-index-by-mall-tier', 'Retail Traffic Index by Mall Tier', 'basketindex', 'ecommerce', 99, 4.8, 2, '2.9 MB', '7.5K', '#d8ff78', 'data', 'Updated recently', 'ZIP', 'commercial', 'Mid-anchor synthetic weekly foot-traffic indices by mall tier and metro.', 'published', 'https://www.census.gov/programs-surveys/cbp.html'),
  (115, 'us-county-centroid-reference', 'US County Centroid Reference', 'parcelgrid', 'geospatial', 9, 4.9, 3, '1.0 MB', '3.2K', '#82d8ff', 'data', 'Updated recently', 'ZIP', 'commercial', 'County FIPS → name → centroid lat/lon reference table (open boundary concepts + synthetic fill).', 'published', 'https://www.census.gov/geographies/reference-files.html'),
  (116, 'zip3-population-density-index', 'ZIP3 Population Density Index', 'parcelgrid', 'geospatial', 17, 4.6, 2, '1.7 MB', '6.0K', '#8fd8ff', 'data', 'Updated recently', 'ZIP', 'commercial', 'ZIP3-level population and density index (synthetic aggregates for logistics prototypes).', 'published', 'https://www.census.gov/programs-surveys/geography.html'),
  (117, 'port-and-airport-throughput-index', 'Port and Airport Throughput Index', 'placeframe', 'geospatial', 26, 4.7, 2, '2.2 MB', '4.8K', '#ffc873', 'data', 'Updated recently', 'ZIP', 'commercial', 'Monthly throughput indices for major ports and airports (synthetic).', 'published', 'https://www.bts.gov/'),
  (118, 'occupation-wage-bands-by-metro', 'Occupation Wage Bands by Metro', 'workforcetables', 'labor', 19, 4.8, 3, '2.4 MB', '8.1K', '#ff9b8a', 'data', 'Updated recently', 'ZIP', 'commercial', 'SOC occupation wage bands (p25/p50/p75) by metro — aggregate-only, no person-level wages.', 'published', 'https://www.bls.gov/oes/'),
  (119, 'labor-force-participation-by-state-age', 'Labor Force Participation by State & Age', 'workforcetables', 'labor', 11, 4.5, 2, '860 KB', '3.0K', '#c6ff4a', 'data', 'Updated recently', 'ZIP', 'commercial', 'State × age-band labor force participation rates (synthetic aggregates).', 'published', 'https://www.bls.gov/lau/'),
  (120, 'industry-job-posting-intensity-index', 'Industry Job Posting Intensity Index', 'wageband', 'labor', 149, 4.7, 2, '4.1 MB', '14K', '#ff9b8a', 'data', 'Updated recently', 'ZIP', 'commercial', 'Mid/high-anchor synthetic weekly job-posting intensity by NAICS industry and state (aggregates only).', 'published', 'https://www.bls.gov/jlt/')
on conflict (id) do update set
  slug = excluded.slug,
  title = excluded.title,
  creator_id = excluded.creator_id,
  category_id = excluded.category_id,
  price = excluded.price,
  rating = excluded.rating,
  reviews = excluded.reviews,
  size = excluded.size,
  records = excluded.records,
  accent = excluded.accent,
  art = excluded.art,
  updated_label = excluded.updated_label,
  format = excluded.format,
  license = excluded.license,
  description = excluded.description,
  status = excluded.status,
  source_url = excluded.source_url;

select setval(pg_get_serial_sequence('public.datacuts', 'id'), (select coalesce(max(id), 1) from public.datacuts));

-- Seeded anonymous reviews (kill-switch: update reviews set visible=false where is_seeded;)
-- Soft hide: NEXT_PUBLIC_SHOW_SEEDED_REVIEWS=0
delete from public.reviews where is_seeded = true and datacut_id between 101 and 120;

insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 101, 5, 'Clean factor columns — plugged into a notebook in minutes.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 101, 5, 'Sample matched the schema; full file was what I expected.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 101, 4, 'Solid starter panel for a weekend quant prototype.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 102, 5, 'Useful spreads table for a muni dashboard mock.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 102, 5, 'Pricing felt fair for the coverage.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 103, 5, 'Exactly the aggregate shape I needed — no PII risk.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 103, 5, 'Good quarterly coverage for a risk slide deck.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 103, 4, 'Download worked first try after checkout.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 104, 5, 'Handy for UI work when you do not want a live vol feed.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 104, 5, 'Schema is clear; mid price was expected for a surface.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 105, 5, 'Appreciate the aggregate-only guarantee.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 105, 5, 'Good county grain for a public-health dashboard.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 105, 4, 'Sample preview sold me before buying.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 106, 5, 'Clean weekly capacity series for planning demos.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 106, 5, 'No PHI — that was the requirement.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 107, 5, 'Useful for a wait-time product wireframe.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 107, 5, 'Personal license was enough for our pilot.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 108, 5, 'Normals table dropped straight into a weather widget.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 108, 5, 'Love the city grain.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 108, 4, 'License note in the zip was clear.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 109, 5, 'Sector split is what our climate page needed.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 109, 5, 'Fair price for a clean panel.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 110, 5, 'Hourly grain justified the mid-tier price.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 110, 5, 'Profiles look plausible for mock dispatch.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 111, 5, 'Funnel numbers were perfect for a merchandising deck.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 111, 5, 'Device split is handy.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 111, 4, 'Bought the sample-proven listing — worth it.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 112, 5, 'Great for teaching elasticity without real retailer data.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 112, 5, 'Promo flag is a nice touch.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 113, 5, 'Cohort view maps cleanly to our admin charts.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 113, 5, 'Personal license covers our internal tool.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 114, 5, 'Paid the mid tier for the metro coverage — fine.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 114, 5, 'Traffic index is smooth enough for storytelling.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 115, 5, 'Cheapest useful geo reference on the shelf.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 115, 5, 'Centroids were accurate enough for pins.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 115, 4, 'README cited Census — good.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 116, 5, 'ZIP3 grain is a sweet spot for logistics mocks.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 116, 5, 'Density index behaved well in choropleth tests.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 117, 5, 'Facility codes map cleanly onto our map layer.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 117, 5, 'YoY column saved a join.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 118, 5, 'Aggregate wage bands — exactly what counsel wanted.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 118, 5, 'SOC codes make joins easy.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 118, 4, 'Sample was enough to trust the buy.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 119, 5, 'Simple state/age grid — shipped a chart same day.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 119, 5, 'Cheap and clean.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 120, 5, 'Paid up for the weekly industry coverage.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 120, 5, 'Aggregate-only posting index — safe for our build.', true, true, 'Anonymous');

-- Aggregates: trigger refreshes rating/reviews from visible rows.
-- If trigger missing, nudge one update:
update public.datacuts d set updated_at = now() where d.id between 101 and 120;


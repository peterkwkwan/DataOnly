-- Hand-crafted ~20 hero marketplace listings (DataOnly house brands).
-- Files are real open-data extracts (see scripts/seed-marketplace/extracts/).
-- Paste AFTER migrations including 20260331000000_seed_marketplace.sql
-- Then run: npm run seed:heroes -- --upload
-- (uploads sample + full ZIP with LICENSE+README into private datacuts bucket)
-- Safe to re-run: upserts by id / unique slug (also refreshes titles/descriptions/licenses).

-- House creators (user_id null — curated / shared Connect)
insert into public.creators (
  id, user_id, name, slug, specialty, cuts, followers, initials, color, verified, verified_at, bio
) values
  ('ledgerline', null, 'Ledgerline Research', 'ledgerline-research', 'Financial Intelligence', 2, '2.1K', 'LR', '#c6ff4a', true, now(), 'House brand packaging open Treasury and credit aggregates for builders.'),
  ('voltcap', null, 'Volt Capital Data', 'volt-capital-data', 'Markets & Credit', 2, '1.8K', 'VC', '#8fd8ff', true, now(), 'Curated rate and FX extracts from public Federal Reserve / Treasury series.'),
  ('pubhealth', null, 'Public Health Aggregates', 'public-health-aggregates', 'Population Health Stats', 2, '3.4K', 'PH', '#82d8ff', true, now(), 'Aggregate-only public health tables from CDC / HHS — never person-level records.'),
  ('clinicmetrics', null, 'ClinicMetrics Lab', 'clinicmetrics-lab', 'Care Delivery Stats', 1, '1.2K', 'CM', '#7ce6ba', false, null, 'State- and cause-level health aggregates from open CDC sources.'),
  ('atmosledger', null, 'Atmosphere Ledger', 'atmosphere-ledger', 'Climate Indicators', 2, '2.7K', 'AL', '#7ce6ba', true, now(), 'Open climate normals and emissions series, reformatted for product use.'),
  ('carbonatlas', null, 'Carbon Atlas Co', 'carbon-atlas-co', 'Emissions & Energy', 1, '1.5K', 'CA', '#a9a2ff', false, null, 'Open energy-production and emissions panels for climate product prototypes.'),
  ('shelfsignal', null, 'ShelfSignal', 'shelfsignal', 'Retail Category Data', 2, '2.9K', 'SS', '#ffc873', true, now(), 'Census/BLS retail sales and average-price extracts for ecommerce teams.'),
  ('basketindex', null, 'Basket Index', 'basket-index', 'Ecommerce Benchmarks', 2, '1.6K', 'BI', '#ff9b8a', false, null, 'Open ecommerce sales and retail fuel/CPI trackers for merchandising tests.'),
  ('parcelgrid', null, 'Parcel Gridworks', 'parcel-gridworks', 'Place & Boundaries', 2, '2.2K', 'PG', '#82d8ff', true, now(), 'Census gazetteer and population-density reference tables.'),
  ('placeframe', null, 'Placeframe Data', 'placeframe-data', 'Geospatial Indices', 1, '980', 'PF', '#ffc873', false, null, 'Public-domain airport reference frames for mapping and logistics prototypes.'),
  ('workforcetables', null, 'Workforce Tables', 'workforce-tables', 'Labor Aggregates', 2, '2.4K', 'WT', '#ff9b8a', true, now(), 'Public BLS employment and wage aggregates — no person-level rows.'),
  ('wageband', null, 'Wageband Research', 'wageband-research', 'Wage & Occupation Stats', 1, '1.1K', 'WR', '#c6ff4a', false, null, 'JOLTS industry openings and related labor-force aggregates.')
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
  (101, 'us-treasury-daily-yield-curve', 'US Treasury Daily Yield Curve', 'ledgerline', 'finance', 29, 4.8, 3, '62.5 KB', '1.8K', '#d8ff78', 'finance', 'Updated recently', 'ZIP', 'commercial', 'Daily Treasury constant-maturity yields (1Y–30Y) from FRED/H.15. Real series extract — head-row sample free; full history paid.', 'published', 'https://fred.stlouisfed.org/categories/115'),
  (102, 'treasury-avg-interest-rates-by-security', 'Treasury Average Interest Rates by Security', 'ledgerline', 'finance', 19, 4.7, 2, '157.4 KB', '2.5K', '#c6ff4a', 'finance', 'Updated recently', 'ZIP', 'commercial', 'Monthly average interest rates by Treasury security type from FiscalData (US Treasury). Real open extract.', 'published', 'https://fiscaldata.treasury.gov/datasets/average-interest-rates-treasury-securities/average-interest-rates-on-u-s-treasury-securities'),
  (103, 'credit-card-delinquency-chargeoff-rates', 'Credit Card Delinquency & Charge-off Rates', 'voltcap', 'finance', 24, 4.9, 3, '2.9 KB', '142', '#8fd8ff', 'finance', 'Updated recently', 'ZIP', 'commercial', 'Quarterly US commercial-bank credit-card delinquency and charge-off rates (Fed G.19 via FRED). Aggregate series only — no account-level rows.', 'published', 'https://fred.stlouisfed.org/series/DRCCLACBS'),
  (104, 'major-fx-spot-rates-daily', 'Major FX Spot Rates Daily', 'voltcap', 'finance', 49, 4.6, 2, '88.8 KB', '2K', '#b9b2ff', 'finance', 'Updated recently', 'ZIP', 'commercial', 'Daily spot rates for major USD pairs (EUR, JPY, GBP, CAD, AUD) from the Fed H.10 / FRED. Real market-history extract — not a live feed.', 'published', 'https://fred.stlouisfed.org/categories/15'),
  (105, 'county-covid-vaccination-coverage', 'County COVID Vaccination Coverage', 'pubhealth', 'healthcare', 15, 4.8, 3, '120.6 KB', '2.5K', '#82d8ff', 'data', 'Updated recently', 'ZIP', 'commercial', 'County-level COVID vaccination coverage percentages from CDC (data.cdc.gov). Aggregate only — no person-level health data.', 'published', 'https://data.cdc.gov/Vaccinations/COVID-19-Vaccinations-in-the-United-States-County/8xkx-amqh'),
  (106, 'state-hospital-bed-occupancy', 'State Hospital Bed Occupancy', 'pubhealth', 'healthcare', 22, 4.7, 2, '106.7 KB', '3K', '#89eac2', 'data', 'Updated recently', 'ZIP', 'commercial', 'Daily state hospital inpatient/ICU bed occupancy from HHS Protect (healthdata.gov). Facility-capacity aggregates only — no patients.', 'published', 'https://healthdata.gov/Hospital/COVID-19-Reported-Patient-Impact-and-Hospital-Capa/g62h-syeh'),
  (107, 'leading-causes-of-death-by-state', 'Leading Causes of Death by State', 'clinicmetrics', 'healthcare', 12, 4.5, 2, '74.0 KB', '2K', '#7ce6ba', 'data', 'Updated recently', 'ZIP', 'commercial', 'State × cause death counts and age-adjusted rates from CDC NCHS (aggregate vital statistics). No person identifiers.', 'published', 'https://data.cdc.gov/NCHS/NCHS-Leading-Causes-of-Death-United-States/bi63-dtpu'),
  (108, 'us-city-climate-normals-1991-2020', 'US City Climate Normals 1991–2020', 'atmosledger', 'climate', 18, 4.9, 3, '3.8 KB', '96', '#7ce6ba', 'energy', 'Updated recently', 'ZIP', 'commercial', 'Monthly 1991–2020 climate normals (temp °F, precip inches, HDD) for major US cities from NOAA NCEI station files. Real normals — not synthetic fill.', 'published', 'https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals'),
  (109, 'us-energy-related-co2-emissions', 'US Energy-Related CO₂ Emissions', 'atmosledger', 'climate', 27, 4.6, 2, '1.5 KB', '52', '#a9a2ff', 'energy', 'Updated recently', 'ZIP', 'commercial', 'Annual US energy-related CO₂ emissions (MMT) with electric-power IP and WTI context series via FRED/EIA. Real published series extract.', 'published', 'https://fred.stlouisfed.org/series/EMISSCO2TOTVTTTOUSA'),
  (110, 'us-electric-power-production-index', 'US Electric Power Production Index', 'carbonatlas', 'climate', 79, 4.8, 2, '19.4 KB', '1.1K', '#b9b2ff', 'energy', 'Updated recently', 'ZIP', 'commercial', 'Monthly US electric power and gas distribution industrial production index (Fed G.17 via FRED). Long real history — mid-anchor for energy product work.', 'published', 'https://fred.stlouisfed.org/series/IPG2211A2N'),
  (111, 'monthly-retail-and-food-services-sales', 'Monthly Retail and Food Services Sales', 'shelfsignal', 'ecommerce', 21, 4.7, 3, '8.2 KB', '418', '#ffc873', 'data', 'Updated recently', 'ZIP', 'commercial', 'Advance monthly US retail and food services sales (Census MRTS via FRED RSAFS). Real dollars — not a synthetic funnel.', 'published', 'https://fred.stlouisfed.org/series/RSAFS'),
  (112, 'cpi-average-prices-selected-goods', 'CPI Average Prices — Selected Goods', 'shelfsignal', 'ecommerce', 16, 4.5, 2, '10.6 KB', '375', '#ff9b8a', 'data', 'Updated recently', 'ZIP', 'commercial', 'BLS CPI average price series for milk, bread, and electricity (APU via FRED). Real retail prices — no invented SKUs.', 'published', 'https://fred.stlouisfed.org/categories/32417'),
  (113, 'us-ecommerce-retail-sales', 'US E-Commerce Retail Sales', 'basketindex', 'ecommerce', 14, 4.6, 2, '2.1 KB', '108', '#ffc873', 'data', 'Updated recently', 'ZIP', 'commercial', 'Quarterly US retail e-commerce sales (Census via FRED ECOMSA). Real published totals for marketplace analytics UIs.', 'published', 'https://fred.stlouisfed.org/series/ECOMSA'),
  (114, 'retail-gasoline-and-cpi-tracker', 'Retail Gasoline and CPI Tracker', 'basketindex', 'ecommerce', 99, 4.8, 2, '19.4 KB', '800', '#d8ff78', 'data', 'Updated recently', 'ZIP', 'commercial', 'Weekly US regular retail gasoline prices with monthly CPI All Urban context (EIA/BLS via FRED). Mid-anchor real retail tracker.', 'published', 'https://fred.stlouisfed.org/series/GASREGW'),
  (115, 'us-county-centroid-reference', 'US County Centroid Reference', 'parcelgrid', 'geospatial', 9, 4.9, 3, '169.5 KB', '3.2K', '#82d8ff', 'data', 'Updated recently', 'ZIP', 'commercial', 'All US counties: FIPS, name, state, internal-point lat/lon, land area from Census 2023 National County Gazetteer. Real reference table.', 'published', 'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html'),
  (116, 'us-county-population-density', 'US County Population Density', 'parcelgrid', 'geospatial', 17, 4.6, 2, '201.1 KB', '3.1K', '#8fd8ff', 'data', 'Updated recently', 'ZIP', 'commercial', 'County population (Census Vintage 2024 estimates) joined to gazetteer land area → density per km². Real logistics/choropleth base.', 'published', 'https://www.census.gov/programs-surveys/popest.html'),
  (117, 'us-airports-reference', 'US Airports Reference', 'placeframe', 'geospatial', 26, 4.7, 2, '87.5 KB', '917', '#ffc873', 'data', 'Updated recently', 'ZIP', 'commercial', 'US large/medium airports from OurAirports (public domain): ident, IATA, lat/lon, elevation. Real facility reference for map layers.', 'published', 'https://ourairports.com/data/'),
  (118, 'avg-hourly-earnings-by-supersector', 'Average Hourly Earnings by Supersector', 'workforcetables', 'labor', 19, 4.8, 3, '138.6 KB', '2.7K', '#ff9b8a', 'data', 'Updated recently', 'ZIP', 'commercial', 'Monthly CES average hourly earnings by NAICS supersector (BLS via FRED). Aggregate payroll earnings only — no person-level wages.', 'published', 'https://fred.stlouisfed.org/categories/3230'),
  (119, 'state-unemployment-and-participation', 'State Unemployment & US Participation', 'workforcetables', 'labor', 11, 4.5, 2, '137.1 KB', '6.1K', '#c6ff4a', 'data', 'Updated recently', 'ZIP', 'commercial', 'Monthly unemployment rates for 10 large states (LAUS) plus US labor-force participation (CPS) via FRED. Aggregate only.', 'published', 'https://fred.stlouisfed.org/categories/10'),
  (120, 'jolts-job-openings-by-industry', 'JOLTS Job Openings by Industry', 'wageband', 'labor', 149, 4.7, 2, '105.7 KB', '2.2K', '#ff9b8a', 'data', 'Updated recently', 'ZIP', 'commercial', 'Monthly JOLTS job openings (thousands) for total nonfarm and major industries (BLS via FRED). Aggregate openings only — mid/high-anchor.', 'published', 'https://fred.stlouisfed.org/categories/32250')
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
values (null, 101, 5, 'Clean yield columns — plugged into a notebook in minutes.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 101, 5, 'Sample matched the schema; full file was what I expected.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 101, 4, 'Solid starter panel for a rates prototype.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 102, 5, 'Useful security-type rates table for a dashboard mock.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 102, 5, 'Pricing felt fair for the coverage.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 103, 5, 'Exactly the aggregate shape I needed — no PII risk.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 103, 5, 'Good quarterly coverage for a risk slide deck.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 103, 4, 'Download worked first try after checkout.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 104, 5, 'Handy FX history when you do not want a paid terminal.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 104, 5, 'Schema is clear; mid price was expected for the depth.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 105, 5, 'Appreciate the aggregate-only guarantee.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 105, 5, 'Good county grain for a public-health dashboard.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 105, 4, 'Sample preview sold me before buying.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 106, 5, 'Clean capacity series for planning demos.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 106, 5, 'No PHI — that was the requirement.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 107, 5, 'Useful for a population-health wireframe.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 107, 5, 'License was clear for our pilot.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 108, 5, 'Normals table dropped straight into a weather widget.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 108, 5, 'Love the city grain.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 108, 4, 'License note in the zip was clear.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 109, 5, 'Emissions + energy context is what our climate page needed.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 109, 5, 'Fair price for a clean panel.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 110, 5, 'History depth justified the mid-tier price.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 110, 5, 'Index drops cleanly into mock dispatch charts.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 111, 5, 'Retail totals were perfect for a merchandising deck.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 111, 5, 'Seasonality is obvious in the series.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 111, 4, 'Bought the sample-proven listing — worth it.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 112, 5, 'Great for teaching price trends without retailer PII.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 112, 5, 'Milk/bread/power trio is a nice touch.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 113, 5, 'Quarterly ecommerce series maps cleanly to our charts.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 113, 5, 'Commercial license covers our internal tool.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 114, 5, 'Paid the mid tier for the weekly gas history — fine.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 114, 5, 'CPI join saved a step.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 115, 5, 'Cheapest useful geo reference on the shelf.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 115, 5, 'Centroids were accurate enough for pins.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 115, 4, 'README cited Census — good.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 116, 5, 'County density is a sweet spot for logistics mocks.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 116, 5, 'Density index behaved well in choropleth tests.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 117, 5, 'Facility codes map cleanly onto our map layer.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 117, 5, 'IATA column saved a join.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 118, 5, 'Aggregate earnings — exactly what counsel wanted.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 118, 5, 'Supersector labels make joins easy.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 118, 4, 'Sample was enough to trust the buy.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 119, 5, 'Simple state grid — shipped a chart same day.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 119, 5, 'Cheap and clean.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 120, 5, 'Paid up for the industry coverage.', true, true, 'Anonymous');
insert into public.reviews (user_id, datacut_id, rating, body, visible, is_seeded, display_name)
values (null, 120, 5, 'Aggregate-only openings — safe for our build.', true, true, 'Anonymous');

-- Aggregates: trigger refreshes rating/reviews from visible rows.
-- If trigger missing, nudge one update:
update public.datacuts d set updated_at = now() where d.id between 101 and 120;


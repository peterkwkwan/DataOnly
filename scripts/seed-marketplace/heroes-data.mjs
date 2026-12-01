/**
 * Hand-crafted ~20 hero listings (single source for SQL + file upload).
 * Verticals: finance, health(healthcare), climate, ecommerce, geospatial, labor.
 * Health/labor rows are aggregate-only (no person-level).
 */

export const HOUSE_CREATORS = [
  {
    id: "ledgerline",
    name: "Ledgerline Research",
    slug: "ledgerline-research",
    specialty: "Financial Intelligence",
    cuts: 2,
    followers: "2.1K",
    initials: "LR",
    color: "#c6ff4a",
    verified: true,
    bio: "House brand packaging open market and credit aggregates for builders.",
  },
  {
    id: "voltcap",
    name: "Volt Capital Data",
    slug: "volt-capital-data",
    specialty: "Markets & Credit",
    cuts: 2,
    followers: "1.8K",
    initials: "VC",
    color: "#8fd8ff",
    verified: true,
    bio: "Curated equity and rate features from public filings and open series.",
  },
  {
    id: "pubhealth",
    name: "Public Health Aggregates",
    slug: "public-health-aggregates",
    specialty: "Population Health Stats",
    cuts: 2,
    followers: "3.4K",
    initials: "PH",
    color: "#82d8ff",
    verified: true,
    bio: "Aggregate-only public health tables — never person-level records.",
  },
  {
    id: "clinicmetrics",
    name: "ClinicMetrics Lab",
    slug: "clinicmetrics-lab",
    specialty: "Care Delivery Stats",
    cuts: 1,
    followers: "1.2K",
    initials: "CM",
    color: "#7ce6ba",
    verified: false,
    bio: "Facility- and region-level care delivery benchmarks from open sources.",
  },
  {
    id: "atmosledger",
    name: "Atmosphere Ledger",
    slug: "atmosphere-ledger",
    specialty: "Climate Indicators",
    cuts: 2,
    followers: "2.7K",
    initials: "AL",
    color: "#7ce6ba",
    verified: true,
    bio: "Open climate normals and emissions aggregates, reformatted for product use.",
  },
  {
    id: "carbonatlas",
    name: "Carbon Atlas Co",
    slug: "carbon-atlas-co",
    specialty: "Emissions & Energy",
    cuts: 1,
    followers: "1.5K",
    initials: "CA",
    color: "#a9a2ff",
    verified: false,
    bio: "Synthetic + open emissions panels for climate product prototypes.",
  },
  {
    id: "shelfsignal",
    name: "ShelfSignal",
    slug: "shelfsignal",
    specialty: "Retail Category Data",
    cuts: 2,
    followers: "2.9K",
    initials: "SS",
    color: "#ffc873",
    verified: true,
    bio: "Category benchmarks and basket indices for ecommerce teams.",
  },
  {
    id: "basketindex",
    name: "Basket Index",
    slug: "basket-index",
    specialty: "Ecommerce Benchmarks",
    cuts: 2,
    followers: "1.6K",
    initials: "BI",
    color: "#ff9b8a",
    verified: false,
    bio: "Synthetic retail traffic and conversion ladders for merchandising tests.",
  },
  {
    id: "parcelgrid",
    name: "Parcel Gridworks",
    slug: "parcel-gridworks",
    specialty: "Place & Boundaries",
    cuts: 2,
    followers: "2.2K",
    initials: "PG",
    color: "#82d8ff",
    verified: true,
    bio: "Open geospatial reference tables and place indices.",
  },
  {
    id: "placeframe",
    name: "Placeframe Data",
    slug: "placeframe-data",
    specialty: "Geospatial Indices",
    cuts: 1,
    followers: "980",
    initials: "PF",
    color: "#ffc873",
    verified: false,
    bio: "Lightweight place frames for mapping and logistics prototypes.",
  },
  {
    id: "workforcetables",
    name: "Workforce Tables",
    slug: "workforce-tables",
    specialty: "Labor Aggregates",
    cuts: 2,
    followers: "2.4K",
    initials: "WT",
    color: "#ff9b8a",
    verified: true,
    bio: "Public employment and wage-band aggregates — no person-level rows.",
  },
  {
    id: "wageband",
    name: "Wageband Research",
    slug: "wageband-research",
    specialty: "Wage & Occupation Stats",
    cuts: 1,
    followers: "1.1K",
    initials: "WR",
    color: "#c6ff4a",
    verified: false,
    bio: "Occupation wage bands and labor force participation aggregates.",
  },
];

/** @typedef {{
 *  id: number,
 *  slug: string,
 *  title: string,
 *  creatorId: string,
 *  categoryId: string,
 *  price: number,
 *  rating: number,
 *  reviews: number,
 *  size: string,
 *  records: string,
 *  accent: string,
 *  art: string,
 *  format: string,
 *  license: 'personal'|'commercial',
 *  description: string,
 *  sourceUrl: string,
 *  licenseText: string,
 *  columns: string[],
 *  sampleRows: number,
 *  fullRows: number,
 *  rowFactory: (i: number) => (string|number)[],
 *  reviewBodies: string[],
 * }} Hero */

/** Deterministic pseudo-random in [0,1). */
function rnd(seed) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function money(seed, min, max) {
  return (min + rnd(seed) * (max - min)).toFixed(2);
}

/** @type {Hero[]} */
export const HEROES = [
  // —— Finance (4) ——
  {
    id: 101,
    slug: "us-equity-daily-factor-panel",
    title: "US Equity Daily Factor Panel",
    creatorId: "ledgerline",
    categoryId: "finance",
    price: 29,
    rating: 4.8,
    reviews: 3,
    size: "4.2 MB",
    records: "12.5K",
    accent: "#d8ff78",
    art: "finance",
    format: "CSV",
    license: "commercial",
    description:
      "Synthetic daily factor features for liquid US names (momentum, value, size proxies). Head-row sample free; full panel paid.",
    sourceUrl: "https://www.sec.gov/data",
    licenseText:
      "Synthetic reformatting for DataOnly demos. Commercial use of this package OK. Upstream SEC filings remain public domain / government work.",
    columns: ["date", "ticker", "momentum_21d", "book_to_price", "log_mkt_cap", "sector"],
    sampleRows: 25,
    fullRows: 400,
    rowFactory: (i) => {
      const tickers = ["AAPL", "MSFT", "XOM", "JPM", "UNH", "CAT", "NVDA", "PG"];
      const sectors = ["Tech", "Energy", "Financials", "Health", "Industrials"];
      const d = new Date(Date.UTC(2024, 0, 2 + (i % 250)));
      return [
        d.toISOString().slice(0, 10),
        tickers[i % tickers.length],
        money(i, -0.2, 0.35),
        money(i + 1, 0.1, 2.5),
        money(i + 2, 22, 29),
        sectors[i % sectors.length],
      ];
    },
    reviewBodies: [
      "Clean factor columns — plugged into a notebook in minutes.",
      "Sample matched the schema; full file was what I expected.",
      "Solid starter panel for a weekend quant prototype.",
    ],
  },
  {
    id: 102,
    slug: "municipal-bond-yield-spreads",
    title: "Municipal Bond Yield Spreads",
    creatorId: "ledgerline",
    categoryId: "finance",
    price: 19,
    rating: 4.7,
    reviews: 2,
    size: "1.8 MB",
    records: "6.2K",
    accent: "#c6ff4a",
    art: "finance",
    format: "CSV",
    license: "commercial",
    description:
      "State-level muni yield spreads vs Treasuries (synthetic panel grounded in public rate shapes).",
    sourceUrl: "https://fiscaldata.treasury.gov/",
    licenseText:
      "Synthetic aggregates inspired by public Treasury / fiscal series. Commercial use of this package OK.",
    columns: ["as_of", "state", "tenor_years", "yield_pct", "spread_bps", "rating_bucket"],
    sampleRows: 20,
    fullRows: 320,
    rowFactory: (i) => {
      const states = ["CA", "NY", "TX", "FL", "IL", "OH", "PA", "WA"];
      const ratings = ["AAA", "AA", "A", "BBB"];
      const d = new Date(Date.UTC(2023, 0, 1 + (i % 360)));
      return [
        d.toISOString().slice(0, 10),
        states[i % states.length],
        [1, 5, 10, 20, 30][i % 5],
        money(i, 1.5, 5.5),
        Math.round(20 + rnd(i) * 180),
        ratings[i % ratings.length],
      ];
    },
    reviewBodies: [
      "Useful spreads table for a muni dashboard mock.",
      "Pricing felt fair for the coverage.",
    ],
  },
  {
    id: 103,
    slug: "credit-card-delinquency-rates-by-region",
    title: "Credit Card Delinquency Rates by Region",
    creatorId: "voltcap",
    categoryId: "finance",
    price: 24,
    rating: 4.9,
    reviews: 3,
    size: "890 KB",
    records: "3.1K",
    accent: "#8fd8ff",
    art: "finance",
    format: "CSV",
    license: "commercial",
    description:
      "Regional credit-card delinquency rate aggregates (synthetic). No account-level rows.",
    sourceUrl: "https://www.federalreserve.gov/data.htm",
    licenseText:
      "Synthetic regional aggregates for product demos. Not Fed data. Commercial use of this package OK.",
    columns: ["quarter", "census_region", "delinquency_rate_pct", "chargeoff_rate_pct", "accounts_index"],
    sampleRows: 16,
    fullRows: 240,
    rowFactory: (i) => {
      const regions = ["Northeast", "Midwest", "South", "West"];
      const y = 2018 + Math.floor(i / 16);
      const q = (i % 4) + 1;
      return [
        `${y}-Q${q}`,
        regions[i % regions.length],
        money(i, 1.2, 4.8),
        money(i + 3, 0.8, 3.5),
        Math.round(90 + rnd(i) * 40),
      ];
    },
    reviewBodies: [
      "Exactly the aggregate shape I needed — no PII risk.",
      "Good quarterly coverage for a risk slide deck.",
      "Download worked first try after checkout.",
    ],
  },
  {
    id: 104,
    slug: "fx-pair-volatility-surface-snapshot",
    title: "FX Pair Volatility Surface Snapshot",
    creatorId: "voltcap",
    categoryId: "finance",
    price: 49,
    rating: 4.6,
    reviews: 2,
    size: "2.1 MB",
    records: "8.4K",
    accent: "#b9b2ff",
    art: "finance",
    format: "CSV",
    license: "commercial",
    description:
      "Mid-tier synthetic FX implied-vol surface snapshots across major pairs and tenors.",
    sourceUrl: "https://www.bis.org/statistics/index.htm",
    licenseText:
      "Synthetic vol surface for demos. Commercial use of this package OK. Not a live market feed.",
    columns: ["as_of", "pair", "tenor", "delta", "iv_pct"],
    sampleRows: 30,
    fullRows: 500,
    rowFactory: (i) => {
      const pairs = ["EURUSD", "USDJPY", "GBPUSD", "AUDUSD", "USDCAD"];
      const tenors = ["1W", "1M", "3M", "6M", "1Y"];
      const deltas = ["10P", "25P", "ATM", "25C", "10C"];
      const d = new Date(Date.UTC(2024, 5, 1 + (i % 20)));
      return [
        d.toISOString().slice(0, 10),
        pairs[i % pairs.length],
        tenors[i % tenors.length],
        deltas[i % deltas.length],
        money(i, 4, 18),
      ];
    },
    reviewBodies: [
      "Handy for UI work when you do not want a live vol feed.",
      "Schema is clear; mid price was expected for a surface.",
    ],
  },

  // —— Health (3) aggregate-only ——
  {
    id: 105,
    slug: "county-vaccination-coverage-aggregates",
    title: "County Vaccination Coverage Aggregates",
    creatorId: "pubhealth",
    categoryId: "healthcare",
    price: 15,
    rating: 4.8,
    reviews: 3,
    size: "1.4 MB",
    records: "5.0K",
    accent: "#82d8ff",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "County-level vaccination coverage percentages (synthetic aggregates). No person-level health data.",
    sourceUrl: "https://data.cdc.gov/",
    licenseText:
      "Synthetic county aggregates inspired by public CDC-style tables. No PHI. Commercial use of this package OK where not prohibited by local law.",
    columns: ["county_fips", "state", "age_group", "coverage_pct", "doses_admin_index", "as_of"],
    sampleRows: 20,
    fullRows: 360,
    rowFactory: (i) => {
      const states = ["CA", "TX", "NY", "FL", "IL", "PA", "OH", "GA"];
      const ages = ["0-17", "18-49", "50-64", "65+"];
      const d = new Date(Date.UTC(2023, i % 12, 15));
      return [
        String(6000 + (i % 900)).padStart(5, "0"),
        states[i % states.length],
        ages[i % ages.length],
        money(i, 35, 95),
        Math.round(50 + rnd(i) * 150),
        d.toISOString().slice(0, 10),
      ];
    },
    reviewBodies: [
      "Appreciate the aggregate-only guarantee.",
      "Good county grain for a public-health dashboard.",
      "Sample preview sold me before buying.",
    ],
  },
  {
    id: 106,
    slug: "hospital-capacity-weekly-aggregates",
    title: "Hospital Capacity Weekly Aggregates",
    creatorId: "pubhealth",
    categoryId: "healthcare",
    price: 22,
    rating: 4.7,
    reviews: 2,
    size: "2.6 MB",
    records: "9.8K",
    accent: "#89eac2",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Weekly hospital bed occupancy aggregates by state (synthetic). Facility IDs only — no patients.",
    sourceUrl: "https://healthdata.gov/",
    licenseText:
      "Synthetic facility/state aggregates. No patient rows. Commercial use of this package OK.",
    columns: ["week_end", "state", "facility_count", "beds_occupied_pct", "icu_occupied_pct", "ed_visits_index"],
    sampleRows: 18,
    fullRows: 400,
    rowFactory: (i) => {
      const states = ["CA", "TX", "NY", "FL", "WA", "CO", "MA", "NC"];
      const d = new Date(Date.UTC(2022, 0, 7 + i * 7));
      return [
        d.toISOString().slice(0, 10),
        states[i % states.length],
        40 + (i % 80),
        money(i, 45, 92),
        money(i + 2, 30, 85),
        Math.round(70 + rnd(i) * 60),
      ];
    },
    reviewBodies: [
      "Clean weekly capacity series for planning demos.",
      "No PHI — that was the requirement.",
    ],
  },
  {
    id: 107,
    slug: "clinic-wait-time-benchmarks-by-specialty",
    title: "Clinic Wait Time Benchmarks by Specialty",
    creatorId: "clinicmetrics",
    categoryId: "healthcare",
    price: 12,
    rating: 4.5,
    reviews: 2,
    size: "640 KB",
    records: "2.4K",
    accent: "#7ce6ba",
    art: "data",
    format: "CSV",
    license: "personal",
    description:
      "Specialty-level median wait-day benchmarks by metro (synthetic aggregates).",
    sourceUrl: "https://www.ahrq.gov/data/index.html",
    licenseText:
      "Synthetic specialty aggregates for personal / internal analysis. No patient identifiers.",
    columns: ["metro", "specialty", "median_wait_days", "p90_wait_days", "sample_clinics", "year"],
    sampleRows: 15,
    fullRows: 220,
    rowFactory: (i) => {
      const metros = ["NYC", "LA", "CHI", "HOU", "PHX", "PHI", "SAT", "SD"];
      const specs = ["Primary", "Derm", "Ortho", "Cardio", "OBGYN", "Psych"];
      return [
        metros[i % metros.length],
        specs[i % specs.length],
        Math.round(3 + rnd(i) * 40),
        Math.round(10 + rnd(i + 1) * 70),
        5 + (i % 40),
        2020 + (i % 5),
      ];
    },
    reviewBodies: [
      "Useful for a wait-time product wireframe.",
      "Personal license was enough for our pilot.",
    ],
  },

  // —— Climate (3) ——
  {
    id: 108,
    slug: "us-city-climate-normals-1991-2020",
    title: "US City Climate Normals 1991–2020",
    creatorId: "atmosledger",
    categoryId: "climate",
    price: 18,
    rating: 4.9,
    reviews: 3,
    size: "3.3 MB",
    records: "11K",
    accent: "#7ce6ba",
    art: "energy",
    format: "CSV",
    license: "commercial",
    description:
      "City monthly climate normals (temp, precip) reformatted from open NOAA-style tables + synthetic fill.",
    sourceUrl: "https://www.ncei.noaa.gov/",
    licenseText:
      "Includes reformatted open climate normals concepts. US government works are public domain; synthetic fill rows are © DataOnly house seed — commercial use of this package OK.",
    columns: ["city", "state", "month", "avg_temp_c", "precip_mm", "heating_degree_days"],
    sampleRows: 24,
    fullRows: 480,
    rowFactory: (i) => {
      const cities = [
        ["Seattle", "WA"],
        ["Phoenix", "AZ"],
        ["Miami", "FL"],
        ["Boston", "MA"],
        ["Denver", "CO"],
        ["Chicago", "IL"],
      ];
      const [city, state] = cities[i % cities.length];
      return [
        city,
        state,
        (i % 12) + 1,
        money(i, -5, 35),
        money(i + 4, 5, 180),
        Math.round(rnd(i) * 600),
      ];
    },
    reviewBodies: [
      "Normals table dropped straight into a weather widget.",
      "Love the city grain.",
      "License note in the zip was clear.",
    ],
  },
  {
    id: 109,
    slug: "state-ghg-emissions-inventory-panel",
    title: "State GHG Emissions Inventory Panel",
    creatorId: "atmosledger",
    categoryId: "climate",
    price: 27,
    rating: 4.6,
    reviews: 2,
    size: "1.1 MB",
    records: "4.5K",
    accent: "#a9a2ff",
    art: "energy",
    format: "CSV",
    license: "commercial",
    description:
      "State greenhouse-gas inventory panel by sector (synthetic aggregates aligned to open inventory shapes).",
    sourceUrl: "https://www.epa.gov/ghgemissions",
    licenseText:
      "Synthetic state/sector aggregates for demos. Commercial use of this package OK. Not an official EPA inventory file.",
    columns: ["year", "state", "sector", "mt_co2e", "per_capita_t"],
    sampleRows: 20,
    fullRows: 350,
    rowFactory: (i) => {
      const states = ["CA", "TX", "FL", "NY", "PA", "IL", "OH", "GA"];
      const sectors = ["Power", "Transport", "Industry", "Buildings", "Agriculture"];
      return [
        2005 + (i % 18),
        states[i % states.length],
        sectors[i % sectors.length],
        money(i, 5, 400),
        money(i + 7, 4, 30),
      ];
    },
    reviewBodies: [
      "Sector split is what our climate page needed.",
      "Fair price for a clean panel.",
    ],
  },
  {
    id: 110,
    slug: "renewable-generation-hourly-profiles",
    title: "Renewable Generation Hourly Profiles",
    creatorId: "carbonatlas",
    categoryId: "climate",
    price: 79,
    rating: 4.8,
    reviews: 2,
    size: "5.6 MB",
    records: "18K",
    accent: "#b9b2ff",
    art: "energy",
    format: "CSV",
    license: "commercial",
    description:
      "Mid-anchor synthetic hourly wind/solar generation profiles by ISO region.",
    sourceUrl: "https://www.eia.gov/",
    licenseText:
      "Synthetic hourly profiles for product demos. Commercial use of this package OK.",
    columns: ["timestamp_utc", "iso_region", "wind_mw", "solar_mw", "load_mw"],
    sampleRows: 48,
    fullRows: 720,
    rowFactory: (i) => {
      const regions = ["CAISO", "ERCOT", "PJM", "NYISO", "MISO"];
      const d = new Date(Date.UTC(2024, 6, 1, i % 24, 0, 0));
      d.setUTCDate(1 + Math.floor(i / 24));
      return [
        d.toISOString().replace(".000Z", "Z"),
        regions[i % regions.length],
        money(i, 200, 12000),
        money(i + 1, 0, 9000),
        money(i + 2, 15000, 60000),
      ];
    },
    reviewBodies: [
      "Hourly grain justified the mid-tier price.",
      "Profiles look plausible for mock dispatch.",
    ],
  },

  // —— Ecommerce (4) ——
  {
    id: 111,
    slug: "category-conversion-ladder-benchmarks",
    title: "Category Conversion Ladder Benchmarks",
    creatorId: "shelfsignal",
    categoryId: "ecommerce",
    price: 21,
    rating: 4.7,
    reviews: 3,
    size: "980 KB",
    records: "3.6K",
    accent: "#ffc873",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Synthetic ecommerce funnel benchmarks (view→cart→purchase) by category and device.",
    sourceUrl: "https://www.census.gov/retail/index.html",
    licenseText:
      "Synthetic funnel benchmarks. Commercial use of this package OK. Not census microdata.",
    columns: ["category", "device", "view_to_cart_pct", "cart_to_purchase_pct", "aov_usd", "month"],
    sampleRows: 20,
    fullRows: 300,
    rowFactory: (i) => {
      const cats = ["Apparel", "Electronics", "Home", "Beauty", "Grocery", "Sporting"];
      const devices = ["mobile", "desktop", "tablet"];
      return [
        cats[i % cats.length],
        devices[i % devices.length],
        money(i, 2, 18),
        money(i + 2, 20, 70),
        money(i + 5, 18, 220),
        `${2023 + (i % 2)}-${String((i % 12) + 1).padStart(2, "0")}`,
      ];
    },
    reviewBodies: [
      "Funnel numbers were perfect for a merchandising deck.",
      "Device split is handy.",
      "Bought the sample-proven listing — worth it.",
    ],
  },
  {
    id: 112,
    slug: "sku-price-elasticity-toy-panel",
    title: "SKU Price Elasticity Toy Panel",
    creatorId: "shelfsignal",
    categoryId: "ecommerce",
    price: 16,
    rating: 4.5,
    reviews: 2,
    size: "1.5 MB",
    records: "5.2K",
    accent: "#ff9b8a",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Synthetic SKU weekly price/units panel for elasticity toy models (no real retailer PII).",
    sourceUrl: "https://www.bls.gov/cpi/",
    licenseText:
      "Fully synthetic SKU panel. Commercial use of this package OK.",
    columns: ["week", "sku_id", "category", "price_usd", "units", "promo_flag"],
    sampleRows: 25,
    fullRows: 400,
    rowFactory: (i) => {
      const cats = ["Snacks", "Beverages", "Household", "Personal Care"];
      const d = new Date(Date.UTC(2023, 0, 2 + (i % 52) * 7));
      return [
        d.toISOString().slice(0, 10),
        `SKU-${1000 + (i % 80)}`,
        cats[i % cats.length],
        money(i, 1.5, 28),
        Math.round(10 + rnd(i) * 500),
        rnd(i) > 0.7 ? 1 : 0,
      ];
    },
    reviewBodies: [
      "Great for teaching elasticity without real retailer data.",
      "Promo flag is a nice touch.",
    ],
  },
  {
    id: 113,
    slug: "marketplace-seller-tier-cohorts",
    title: "Marketplace Seller Tier Cohorts",
    creatorId: "basketindex",
    categoryId: "ecommerce",
    price: 14,
    rating: 4.6,
    reviews: 2,
    size: "720 KB",
    records: "2.8K",
    accent: "#ffc873",
    art: "data",
    format: "CSV",
    license: "personal",
    description:
      "Synthetic seller-tier cohorts (GMV bands, fulfillment mix) for marketplace analytics UIs.",
    sourceUrl: "https://www.sba.gov/advocacy/small-business-facts",
    licenseText:
      "Synthetic seller cohorts for personal / internal demos. No real seller identities.",
    columns: ["cohort_month", "tier", "sellers", "median_gmv_usd", "fba_share_pct", "refund_rate_pct"],
    sampleRows: 16,
    fullRows: 240,
    rowFactory: (i) => {
      const tiers = ["micro", "emerging", "growth", "enterprise"];
      return [
        `${2022 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`,
        tiers[i % tiers.length],
        Math.round(50 + rnd(i) * 2000),
        money(i, 500, 250000),
        money(i + 3, 10, 90),
        money(i + 6, 0.5, 8),
      ];
    },
    reviewBodies: [
      "Cohort view maps cleanly to our admin charts.",
      "Personal license covers our internal tool.",
    ],
  },
  {
    id: 114,
    slug: "retail-traffic-index-by-mall-tier",
    title: "Retail Traffic Index by Mall Tier",
    creatorId: "basketindex",
    categoryId: "ecommerce",
    price: 99,
    rating: 4.8,
    reviews: 2,
    size: "2.9 MB",
    records: "7.5K",
    accent: "#d8ff78",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Mid-anchor synthetic weekly foot-traffic indices by mall tier and metro.",
    sourceUrl: "https://www.census.gov/programs-surveys/cbp.html",
    licenseText:
      "Synthetic traffic indices. Commercial use of this package OK.",
    columns: ["week", "metro", "mall_tier", "traffic_index", "dwell_minutes", "conversion_proxy"],
    sampleRows: 20,
    fullRows: 360,
    rowFactory: (i) => {
      const metros = ["NYC", "LA", "CHI", "DFW", "ATL", "BOS"];
      const tiers = ["A", "B", "C"];
      const d = new Date(Date.UTC(2023, 0, 1 + (i % 52) * 7));
      return [
        d.toISOString().slice(0, 10),
        metros[i % metros.length],
        tiers[i % tiers.length],
        Math.round(70 + rnd(i) * 60),
        money(i, 18, 55),
        money(i + 2, 1, 8),
      ];
    },
    reviewBodies: [
      "Paid the mid tier for the metro coverage — fine.",
      "Traffic index is smooth enough for storytelling.",
    ],
  },

  // —— Geospatial (3) ——
  {
    id: 115,
    slug: "us-county-centroid-reference",
    title: "US County Centroid Reference",
    creatorId: "parcelgrid",
    categoryId: "geospatial",
    price: 9,
    rating: 4.9,
    reviews: 3,
    size: "1.0 MB",
    records: "3.2K",
    accent: "#82d8ff",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "County FIPS → name → centroid lat/lon reference table (open boundary concepts + synthetic fill).",
    sourceUrl: "https://www.census.gov/geographies/reference-files.html",
    licenseText:
      "Reformatted open geographic reference concepts. US government works public domain; package commercial use OK.",
    columns: ["county_fips", "county_name", "state", "lat", "lon", "land_area_km2"],
    sampleRows: 25,
    fullRows: 400,
    rowFactory: (i) => {
      const states = ["CA", "TX", "NY", "FL", "IL", "PA", "OH", "MI", "GA", "NC"];
      return [
        String(1000 + i).padStart(5, "0"),
        `County ${i + 1}`,
        states[i % states.length],
        (24 + rnd(i) * 25).toFixed(5),
        (-124 + rnd(i + 1) * 50).toFixed(5),
        money(i, 200, 15000),
      ];
    },
    reviewBodies: [
      "Cheapest useful geo reference on the shelf.",
      "Centroids were accurate enough for pins.",
      "README cited Census — good.",
    ],
  },
  {
    id: 116,
    slug: "zip3-population-density-index",
    title: "ZIP3 Population Density Index",
    creatorId: "parcelgrid",
    categoryId: "geospatial",
    price: 17,
    rating: 4.6,
    reviews: 2,
    size: "1.7 MB",
    records: "6.0K",
    accent: "#8fd8ff",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "ZIP3-level population and density index (synthetic aggregates for logistics prototypes).",
    sourceUrl: "https://www.census.gov/programs-surveys/geography.html",
    licenseText:
      "Synthetic ZIP3 aggregates. Commercial use of this package OK.",
    columns: ["zip3", "state", "pop_index", "density_per_km2", "urban_share_pct"],
    sampleRows: 20,
    fullRows: 350,
    rowFactory: (i) => {
      const states = ["CA", "TX", "NY", "FL", "WA", "CO", "MA", "OR"];
      return [
        String(100 + (i % 900)).padStart(3, "0"),
        states[i % states.length],
        Math.round(10 + rnd(i) * 500),
        money(i, 5, 4000),
        money(i + 4, 10, 98),
      ];
    },
    reviewBodies: [
      "ZIP3 grain is a sweet spot for logistics mocks.",
      "Density index behaved well in choropleth tests.",
    ],
  },
  {
    id: 117,
    slug: "port-and-airport-throughput-index",
    title: "Port and Airport Throughput Index",
    creatorId: "placeframe",
    categoryId: "geospatial",
    price: 26,
    rating: 4.7,
    reviews: 2,
    size: "2.2 MB",
    records: "4.8K",
    accent: "#ffc873",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Monthly throughput indices for major ports and airports (synthetic).",
    sourceUrl: "https://www.bts.gov/",
    licenseText:
      "Synthetic throughput indices. Commercial use of this package OK.",
    columns: ["month", "facility_code", "facility_type", "throughput_index", "yoy_change_pct", "lat", "lon"],
    sampleRows: 18,
    fullRows: 300,
    rowFactory: (i) => {
      const codes = ["LAX", "JFK", "ORD", "LAX-PORT", "NYNJ", "HOU", "SEA", "MIA"];
      const types = ["airport", "seaport"];
      return [
        `${2021 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`,
        codes[i % codes.length],
        types[i % 2],
        Math.round(80 + rnd(i) * 40),
        money(i, -12, 18),
        (25 + rnd(i) * 20).toFixed(4),
        (-122 + rnd(i + 2) * 40).toFixed(4),
      ];
    },
    reviewBodies: [
      "Facility codes map cleanly onto our map layer.",
      "YoY column saved a join.",
    ],
  },

  // —— Labor (3) aggregate-only ——
  {
    id: 118,
    slug: "occupation-wage-bands-by-metro",
    title: "Occupation Wage Bands by Metro",
    creatorId: "workforcetables",
    categoryId: "labor",
    price: 19,
    rating: 4.8,
    reviews: 3,
    size: "2.4 MB",
    records: "8.1K",
    accent: "#ff9b8a",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "SOC occupation wage bands (p25/p50/p75) by metro — aggregate-only, no person-level wages.",
    sourceUrl: "https://www.bls.gov/oes/",
    licenseText:
      "Synthetic wage-band aggregates inspired by public OEWS shapes. No person-level records. Commercial use of this package OK.",
    columns: ["metro", "soc_code", "occupation", "wage_p25", "wage_p50", "wage_p75", "employment_index"],
    sampleRows: 20,
    fullRows: 400,
    rowFactory: (i) => {
      const metros = ["New York", "Los Angeles", "Chicago", "Dallas", "Houston", "Washington"];
      const occs = [
        ["15-1252", "Software Developers"],
        ["29-1141", "Registered Nurses"],
        ["41-2031", "Retail Salespersons"],
        ["53-3032", "Heavy Truck Drivers"],
        ["11-1021", "General Managers"],
      ];
      const [soc, name] = occs[i % occs.length];
      const p50 = 35_000 + rnd(i) * 90_000;
      return [
        metros[i % metros.length],
        soc,
        name,
        Math.round(p50 * 0.8),
        Math.round(p50),
        Math.round(p50 * 1.25),
        Math.round(50 + rnd(i + 3) * 200),
      ];
    },
    reviewBodies: [
      "Aggregate wage bands — exactly what counsel wanted.",
      "SOC codes make joins easy.",
      "Sample was enough to trust the buy.",
    ],
  },
  {
    id: 119,
    slug: "labor-force-participation-by-state-age",
    title: "Labor Force Participation by State & Age",
    creatorId: "workforcetables",
    categoryId: "labor",
    price: 11,
    rating: 4.5,
    reviews: 2,
    size: "860 KB",
    records: "3.0K",
    accent: "#c6ff4a",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "State × age-band labor force participation rates (synthetic aggregates).",
    sourceUrl: "https://www.bls.gov/lau/",
    licenseText:
      "Synthetic participation aggregates. No person-level data. Commercial use of this package OK.",
    columns: ["year", "state", "age_band", "participation_rate_pct", "employment_population_pct"],
    sampleRows: 16,
    fullRows: 280,
    rowFactory: (i) => {
      const states = ["CA", "TX", "FL", "NY", "PA", "IL", "OH", "GA", "NC", "MI"];
      const ages = ["16-24", "25-54", "55-64", "65+"];
      return [
        2015 + (i % 10),
        states[i % states.length],
        ages[i % ages.length],
        money(i, 25, 85),
        money(i + 2, 20, 80),
      ];
    },
    reviewBodies: [
      "Simple state/age grid — shipped a chart same day.",
      "Cheap and clean.",
    ],
  },
  {
    id: 120,
    slug: "industry-job-posting-intensity-index",
    title: "Industry Job Posting Intensity Index",
    creatorId: "wageband",
    categoryId: "labor",
    price: 149,
    rating: 4.7,
    reviews: 2,
    size: "4.1 MB",
    records: "14K",
    accent: "#ff9b8a",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Mid/high-anchor synthetic weekly job-posting intensity by NAICS industry and state (aggregates only).",
    sourceUrl: "https://www.bls.gov/jlt/",
    licenseText:
      "Synthetic posting-intensity aggregates. No applicant or employee identifiers. Commercial use of this package OK.",
    columns: ["week", "state", "naics3", "industry_label", "posting_index", "yoy_pct"],
    sampleRows: 30,
    fullRows: 600,
    rowFactory: (i) => {
      const states = ["CA", "TX", "NY", "FL", "WA", "CO", "MA", "IL"];
      const industries = [
        ["541", "Professional services"],
        ["622", "Hospitals"],
        ["445", "Food & beverage stores"],
        ["236", "Construction of buildings"],
        ["511", "Publishing"],
      ];
      const [naics, label] = industries[i % industries.length];
      const d = new Date(Date.UTC(2022, 0, 3 + (i % 100) * 7));
      return [
        d.toISOString().slice(0, 10),
        states[i % states.length],
        naics,
        label,
        Math.round(60 + rnd(i) * 80),
        money(i, -20, 35),
      ];
    },
    reviewBodies: [
      "Paid up for the weekly industry coverage.",
      "Aggregate-only posting index — safe for our build.",
    ],
  },
];

export function csvFor(hero, rowCount) {
  const lines = [hero.columns.join(",")];
  for (let i = 0; i < rowCount; i++) {
    lines.push(
      hero.rowFactory(i)
        .map((v) => {
          const s = String(v);
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}

export function readmeFor(hero) {
  return `# ${hero.title}

${hero.description}

## Source
${hero.sourceUrl}

## License
See \`LICENSE\` in this package.

License template on DataOnly: **${hero.license}**.

## Format
- File: \`${hero.slug}.csv\`
- Columns: ${hero.columns.join(", ")}
- Sample download is the first ${hero.sampleRows} data rows (header included).

## Curated by DataOnly
House-seed listing. When a real creator covers this niche, this cut may be unpublished.
`;
}

export function assertHeroCounts() {
  if (HEROES.length !== 20) throw new Error(`expected 20 heroes, got ${HEROES.length}`);
  const byCat = {};
  for (const h of HEROES) byCat[h.categoryId] = (byCat[h.categoryId] || 0) + 1;
  for (const [cat, n] of Object.entries(byCat)) {
    if (n < 3 || n > 4) throw new Error(`${cat} has ${n} heroes (want 3–4)`);
  }
}
assertHeroCounts();

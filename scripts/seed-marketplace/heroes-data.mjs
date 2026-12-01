/**
 * Hand-crafted ~20 hero listings (single source for SQL + file upload).
 * Verticals: finance, health(healthcare), climate, ecommerce, geospatial, labor.
 * Files are real open-data extracts under ./extracts/ (rebuild: node build-extracts.mjs).
 * Health/labor rows are aggregate-only (no person-level).
 */

import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const EXTRACTS_DIR = join(__dirname, "extracts");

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
    bio: "House brand packaging open Treasury and credit aggregates for builders.",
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
    bio: "Curated rate and FX extracts from public Federal Reserve / Treasury series.",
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
    bio: "Aggregate-only public health tables from CDC / HHS — never person-level records.",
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
    bio: "State- and cause-level health aggregates from open CDC sources.",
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
    bio: "Open climate normals and emissions series, reformatted for product use.",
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
    bio: "Open energy-production and emissions panels for climate product prototypes.",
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
    bio: "Census/BLS retail sales and average-price extracts for ecommerce teams.",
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
    bio: "Open ecommerce sales and retail fuel/CPI trackers for merchandising tests.",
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
    bio: "Census gazetteer and population-density reference tables.",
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
    bio: "Public-domain airport reference frames for mapping and logistics prototypes.",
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
    bio: "Public BLS employment and wage aggregates — no person-level rows.",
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
    bio: "JOLTS industry openings and related labor-force aggregates.",
  },
];

const US_GOV_LICENSE =
  "US government work / public domain upstream. This DataOnly package may be used commercially. Attribute the listed source URL in redistributions.";

const FRED_LICENSE =
  "Series via FRED (St. Louis Fed). Upstream US government statistical series are public domain; follow FRED terms of use and attribute FRED + the listed source URL. Commercial use of this package OK.";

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
 *  extractFile: string,
 *  sampleRows: number,
 *  reviewBodies: string[],
 * }} Hero */

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatRecords(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`.replace(".0K", "K");
  return String(n);
}

function loadExtractMeta(file) {
  const path = join(EXTRACTS_DIR, file);
  const text = readFileSync(path, "utf8").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = text.trimEnd().split("\n");
  if (lines.length < 2) throw new Error(`extract ${file} has no data rows`);
  const columns = lines[0].split(",");
  const fullRows = lines.length - 1;
  const size = formatSize(statSync(path).size);
  return { columns, fullRows, size, records: formatRecords(fullRows), path, text };
}

/** @type {Omit<Hero, 'size'|'records'>[]} */
const HERO_DEFS = [
  // —— Finance (4) ——
  {
    id: 101,
    slug: "us-treasury-daily-yield-curve",
    title: "US Treasury Daily Yield Curve",
    creatorId: "ledgerline",
    categoryId: "finance",
    price: 29,
    rating: 4.8,
    reviews: 3,
    accent: "#d8ff78",
    art: "finance",
    format: "CSV",
    license: "commercial",
    description:
      "Daily Treasury constant-maturity yields (1Y–30Y) from FRED/H.15. Real series extract — head-row sample free; full history paid.",
    sourceUrl: "https://fred.stlouisfed.org/categories/115",
    licenseText: FRED_LICENSE,
    extractFile: "101-us-treasury-daily-yield-curve.csv",
    sampleRows: 25,
    reviewBodies: [
      "Clean yield columns — plugged into a notebook in minutes.",
      "Sample matched the schema; full file was what I expected.",
      "Solid starter panel for a rates prototype.",
    ],
  },
  {
    id: 102,
    slug: "treasury-avg-interest-rates-by-security",
    title: "Treasury Average Interest Rates by Security",
    creatorId: "ledgerline",
    categoryId: "finance",
    price: 19,
    rating: 4.7,
    reviews: 2,
    accent: "#c6ff4a",
    art: "finance",
    format: "CSV",
    license: "commercial",
    description:
      "Monthly average interest rates by Treasury security type from FiscalData (US Treasury). Real open extract.",
    sourceUrl:
      "https://fiscaldata.treasury.gov/datasets/average-interest-rates-treasury-securities/average-interest-rates-on-u-s-treasury-securities",
    licenseText: US_GOV_LICENSE,
    extractFile: "102-treasury-avg-interest-rates.csv",
    sampleRows: 20,
    reviewBodies: [
      "Useful security-type rates table for a dashboard mock.",
      "Pricing felt fair for the coverage.",
    ],
  },
  {
    id: 103,
    slug: "credit-card-delinquency-chargeoff-rates",
    title: "Credit Card Delinquency & Charge-off Rates",
    creatorId: "voltcap",
    categoryId: "finance",
    price: 24,
    rating: 4.9,
    reviews: 3,
    accent: "#8fd8ff",
    art: "finance",
    format: "CSV",
    license: "commercial",
    description:
      "Quarterly US commercial-bank credit-card delinquency and charge-off rates (Fed G.19 via FRED). Aggregate series only — no account-level rows.",
    sourceUrl: "https://fred.stlouisfed.org/series/DRCCLACBS",
    licenseText: FRED_LICENSE,
    extractFile: "103-credit-card-delinquency-chargeoff.csv",
    sampleRows: 16,
    reviewBodies: [
      "Exactly the aggregate shape I needed — no PII risk.",
      "Good quarterly coverage for a risk slide deck.",
      "Download worked first try after checkout.",
    ],
  },
  {
    id: 104,
    slug: "major-fx-spot-rates-daily",
    title: "Major FX Spot Rates Daily",
    creatorId: "voltcap",
    categoryId: "finance",
    price: 49,
    rating: 4.6,
    reviews: 2,
    accent: "#b9b2ff",
    art: "finance",
    format: "CSV",
    license: "commercial",
    description:
      "Daily spot rates for major USD pairs (EUR, JPY, GBP, CAD, AUD) from the Fed H.10 / FRED. Real market-history extract — not a live feed.",
    sourceUrl: "https://fred.stlouisfed.org/categories/15",
    licenseText: FRED_LICENSE,
    extractFile: "104-major-fx-spot-rates-daily.csv",
    sampleRows: 30,
    reviewBodies: [
      "Handy FX history when you do not want a paid terminal.",
      "Schema is clear; mid price was expected for the depth.",
    ],
  },

  // —— Health (3) aggregate-only ——
  {
    id: 105,
    slug: "county-covid-vaccination-coverage",
    title: "County COVID Vaccination Coverage",
    creatorId: "pubhealth",
    categoryId: "healthcare",
    price: 15,
    rating: 4.8,
    reviews: 3,
    accent: "#82d8ff",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "County-level COVID vaccination coverage percentages from CDC (data.cdc.gov). Aggregate only — no person-level health data.",
    sourceUrl: "https://data.cdc.gov/Vaccinations/COVID-19-Vaccinations-in-the-United-States-County/8xkx-amqh",
    licenseText: US_GOV_LICENSE + " No PHI in this extract.",
    extractFile: "105-county-covid-vaccination-coverage.csv",
    sampleRows: 20,
    reviewBodies: [
      "Appreciate the aggregate-only guarantee.",
      "Good county grain for a public-health dashboard.",
      "Sample preview sold me before buying.",
    ],
  },
  {
    id: 106,
    slug: "state-hospital-bed-occupancy",
    title: "State Hospital Bed Occupancy",
    creatorId: "pubhealth",
    categoryId: "healthcare",
    price: 22,
    rating: 4.7,
    reviews: 2,
    accent: "#89eac2",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Daily state hospital inpatient/ICU bed occupancy from HHS Protect (healthdata.gov). Facility-capacity aggregates only — no patients.",
    sourceUrl: "https://healthdata.gov/Hospital/COVID-19-Reported-Patient-Impact-and-Hospital-Capa/g62h-syeh",
    licenseText: US_GOV_LICENSE + " No patient rows.",
    extractFile: "106-state-hospital-bed-occupancy.csv",
    sampleRows: 18,
    reviewBodies: [
      "Clean capacity series for planning demos.",
      "No PHI — that was the requirement.",
    ],
  },
  {
    id: 107,
    slug: "leading-causes-of-death-by-state",
    title: "Leading Causes of Death by State",
    creatorId: "clinicmetrics",
    categoryId: "healthcare",
    price: 12,
    rating: 4.5,
    reviews: 2,
    accent: "#7ce6ba",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "State × cause death counts and age-adjusted rates from CDC NCHS (aggregate vital statistics). No person identifiers.",
    sourceUrl: "https://data.cdc.gov/NCHS/NCHS-Leading-Causes-of-Death-United-States/bi63-dtpu",
    licenseText: US_GOV_LICENSE + " Aggregate vital statistics only.",
    extractFile: "107-leading-causes-of-death-by-state.csv",
    sampleRows: 15,
    reviewBodies: [
      "Useful for a population-health wireframe.",
      "License was clear for our pilot.",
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
    accent: "#7ce6ba",
    art: "energy",
    format: "CSV",
    license: "commercial",
    description:
      "Monthly 1991–2020 climate normals (temp °F, precip inches, HDD) for major US cities from NOAA NCEI station files. Real normals — not synthetic fill.",
    sourceUrl: "https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals",
    licenseText: US_GOV_LICENSE,
    extractFile: "108-us-city-climate-normals-1991-2020.csv",
    sampleRows: 24,
    reviewBodies: [
      "Normals table dropped straight into a weather widget.",
      "Love the city grain.",
      "License note in the zip was clear.",
    ],
  },
  {
    id: 109,
    slug: "us-energy-related-co2-emissions",
    title: "US Energy-Related CO₂ Emissions",
    creatorId: "atmosledger",
    categoryId: "climate",
    price: 27,
    rating: 4.6,
    reviews: 2,
    accent: "#a9a2ff",
    art: "energy",
    format: "CSV",
    license: "commercial",
    description:
      "Annual US energy-related CO₂ emissions (MMT) with electric-power IP and WTI context series via FRED/EIA. Real published series extract.",
    sourceUrl: "https://fred.stlouisfed.org/series/EMISSCO2TOTVTTTOUSA",
    licenseText: FRED_LICENSE,
    extractFile: "109-us-energy-related-co2-emissions.csv",
    sampleRows: 20,
    reviewBodies: [
      "Emissions + energy context is what our climate page needed.",
      "Fair price for a clean panel.",
    ],
  },
  {
    id: 110,
    slug: "us-electric-power-production-index",
    title: "US Electric Power Production Index",
    creatorId: "carbonatlas",
    categoryId: "climate",
    price: 79,
    rating: 4.8,
    reviews: 2,
    accent: "#b9b2ff",
    art: "energy",
    format: "CSV",
    license: "commercial",
    description:
      "Monthly US electric power and gas distribution industrial production index (Fed G.17 via FRED). Long real history — mid-anchor for energy product work.",
    sourceUrl: "https://fred.stlouisfed.org/series/IPG2211A2N",
    licenseText: FRED_LICENSE,
    extractFile: "110-us-electric-power-production-index.csv",
    sampleRows: 48,
    reviewBodies: [
      "History depth justified the mid-tier price.",
      "Index drops cleanly into mock dispatch charts.",
    ],
  },

  // —— Ecommerce (4) ——
  {
    id: 111,
    slug: "monthly-retail-and-food-services-sales",
    title: "Monthly Retail and Food Services Sales",
    creatorId: "shelfsignal",
    categoryId: "ecommerce",
    price: 21,
    rating: 4.7,
    reviews: 3,
    accent: "#ffc873",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Advance monthly US retail and food services sales (Census MRTS via FRED RSAFS). Real dollars — not a synthetic funnel.",
    sourceUrl: "https://fred.stlouisfed.org/series/RSAFS",
    licenseText: FRED_LICENSE,
    extractFile: "111-monthly-retail-and-food-services-sales.csv",
    sampleRows: 20,
    reviewBodies: [
      "Retail totals were perfect for a merchandising deck.",
      "Seasonality is obvious in the series.",
      "Bought the sample-proven listing — worth it.",
    ],
  },
  {
    id: 112,
    slug: "cpi-average-prices-selected-goods",
    title: "CPI Average Prices — Selected Goods",
    creatorId: "shelfsignal",
    categoryId: "ecommerce",
    price: 16,
    rating: 4.5,
    reviews: 2,
    accent: "#ff9b8a",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "BLS CPI average price series for milk, bread, and electricity (APU via FRED). Real retail prices — no invented SKUs.",
    sourceUrl: "https://fred.stlouisfed.org/categories/32417",
    licenseText: FRED_LICENSE,
    extractFile: "112-cpi-average-prices-selected-goods.csv",
    sampleRows: 25,
    reviewBodies: [
      "Great for teaching price trends without retailer PII.",
      "Milk/bread/power trio is a nice touch.",
    ],
  },
  {
    id: 113,
    slug: "us-ecommerce-retail-sales",
    title: "US E-Commerce Retail Sales",
    creatorId: "basketindex",
    categoryId: "ecommerce",
    price: 14,
    rating: 4.6,
    reviews: 2,
    accent: "#ffc873",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Quarterly US retail e-commerce sales (Census via FRED ECOMSA). Real published totals for marketplace analytics UIs.",
    sourceUrl: "https://fred.stlouisfed.org/series/ECOMSA",
    licenseText: FRED_LICENSE,
    extractFile: "113-us-ecommerce-retail-sales.csv",
    sampleRows: 16,
    reviewBodies: [
      "Quarterly ecommerce series maps cleanly to our charts.",
      "Commercial license covers our internal tool.",
    ],
  },
  {
    id: 114,
    slug: "retail-gasoline-and-cpi-tracker",
    title: "Retail Gasoline and CPI Tracker",
    creatorId: "basketindex",
    categoryId: "ecommerce",
    price: 99,
    rating: 4.8,
    reviews: 2,
    accent: "#d8ff78",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Weekly US regular retail gasoline prices with monthly CPI All Urban context (EIA/BLS via FRED). Mid-anchor real retail tracker.",
    sourceUrl: "https://fred.stlouisfed.org/series/GASREGW",
    licenseText: FRED_LICENSE,
    extractFile: "114-retail-gasoline-and-cpi-tracker.csv",
    sampleRows: 20,
    reviewBodies: [
      "Paid the mid tier for the weekly gas history — fine.",
      "CPI join saved a step.",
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
    accent: "#82d8ff",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "All US counties: FIPS, name, state, internal-point lat/lon, land area from Census 2023 National County Gazetteer. Real reference table.",
    sourceUrl: "https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html",
    licenseText: US_GOV_LICENSE,
    extractFile: "115-us-county-centroid-reference.csv",
    sampleRows: 25,
    reviewBodies: [
      "Cheapest useful geo reference on the shelf.",
      "Centroids were accurate enough for pins.",
      "README cited Census — good.",
    ],
  },
  {
    id: 116,
    slug: "us-county-population-density",
    title: "US County Population Density",
    creatorId: "parcelgrid",
    categoryId: "geospatial",
    price: 17,
    rating: 4.6,
    reviews: 2,
    accent: "#8fd8ff",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "County population (Census Vintage 2024 estimates) joined to gazetteer land area → density per km². Real logistics/choropleth base.",
    sourceUrl: "https://www.census.gov/programs-surveys/popest.html",
    licenseText: US_GOV_LICENSE,
    extractFile: "116-us-county-population-density.csv",
    sampleRows: 20,
    reviewBodies: [
      "County density is a sweet spot for logistics mocks.",
      "Density index behaved well in choropleth tests.",
    ],
  },
  {
    id: 117,
    slug: "us-airports-reference",
    title: "US Airports Reference",
    creatorId: "placeframe",
    categoryId: "geospatial",
    price: 26,
    rating: 4.7,
    reviews: 2,
    accent: "#ffc873",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "US large/medium airports from OurAirports (public domain): ident, IATA, lat/lon, elevation. Real facility reference for map layers.",
    sourceUrl: "https://ourairports.com/data/",
    licenseText:
      "OurAirports data is dedicated to the public domain. This DataOnly package may be used commercially. Attribute OurAirports + the source URL.",
    extractFile: "117-us-airports-reference.csv",
    sampleRows: 18,
    reviewBodies: [
      "Facility codes map cleanly onto our map layer.",
      "IATA column saved a join.",
    ],
  },

  // —— Labor (3) aggregate-only ——
  {
    id: 118,
    slug: "avg-hourly-earnings-by-supersector",
    title: "Average Hourly Earnings by Supersector",
    creatorId: "workforcetables",
    categoryId: "labor",
    price: 19,
    rating: 4.8,
    reviews: 3,
    accent: "#ff9b8a",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Monthly CES average hourly earnings by NAICS supersector (BLS via FRED). Aggregate payroll earnings only — no person-level wages.",
    sourceUrl: "https://fred.stlouisfed.org/categories/3230",
    licenseText: FRED_LICENSE + " No person-level records.",
    extractFile: "118-avg-hourly-earnings-by-supersector.csv",
    sampleRows: 20,
    reviewBodies: [
      "Aggregate earnings — exactly what counsel wanted.",
      "Supersector labels make joins easy.",
      "Sample was enough to trust the buy.",
    ],
  },
  {
    id: 119,
    slug: "state-unemployment-and-participation",
    title: "State Unemployment & US Participation",
    creatorId: "workforcetables",
    categoryId: "labor",
    price: 11,
    rating: 4.5,
    reviews: 2,
    accent: "#c6ff4a",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Monthly unemployment rates for 10 large states (LAUS) plus US labor-force participation (CPS) via FRED. Aggregate only.",
    sourceUrl: "https://fred.stlouisfed.org/categories/10",
    licenseText: FRED_LICENSE + " No person-level data.",
    extractFile: "119-state-unemployment-and-participation.csv",
    sampleRows: 16,
    reviewBodies: [
      "Simple state grid — shipped a chart same day.",
      "Cheap and clean.",
    ],
  },
  {
    id: 120,
    slug: "jolts-job-openings-by-industry",
    title: "JOLTS Job Openings by Industry",
    creatorId: "wageband",
    categoryId: "labor",
    price: 149,
    rating: 4.7,
    reviews: 2,
    accent: "#ff9b8a",
    art: "data",
    format: "CSV",
    license: "commercial",
    description:
      "Monthly JOLTS job openings (thousands) for total nonfarm and major industries (BLS via FRED). Aggregate openings only — mid/high-anchor.",
    sourceUrl: "https://fred.stlouisfed.org/categories/32250",
    licenseText: FRED_LICENSE + " No applicant or employee identifiers.",
    extractFile: "120-jolts-job-openings-by-industry.csv",
    sampleRows: 30,
    reviewBodies: [
      "Paid up for the industry coverage.",
      "Aggregate-only openings — safe for our build.",
    ],
  },
];

/** @type {Hero[]} */
export const HEROES = HERO_DEFS.map((def) => {
  const meta = loadExtractMeta(def.extractFile);
  if (def.sampleRows >= meta.fullRows) {
    throw new Error(`${def.slug}: sampleRows (${def.sampleRows}) must be < fullRows (${meta.fullRows})`);
  }
  return {
    ...def,
    size: meta.size,
    records: meta.records,
    columns: meta.columns,
    fullRows: meta.fullRows,
  };
});

export function extractPath(hero) {
  return join(EXTRACTS_DIR, hero.extractFile);
}

export function csvFor(hero, rowCount) {
  const text = readFileSync(extractPath(hero), "utf8").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = text.trimEnd().split("\n");
  const header = lines[0];
  const data = lines.slice(1, 1 + rowCount);
  return `${[header, ...data].join("\n")}\n`;
}

export function readmeFor(hero) {
  return `# ${hero.title}

${hero.description}

## Source
${hero.sourceUrl}

## Provenance
File \`${hero.extractFile}\` is a reformatted extract of the upstream open series/table.
It is **not** a synthetic / simulated empirical series.

## License
See \`LICENSE\` in this package.

License template on DataOnly: **${hero.license}**.

## Format
- File: \`${hero.slug}.csv\`
- Columns: ${hero.columns.join(", ")}
- Sample download is the first ${hero.sampleRows} data rows (header included).
- Full file: ${hero.fullRows} data rows.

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

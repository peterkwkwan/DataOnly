import type { NextConfig } from "next";

/** Pre-open-extract hero slugs → current ids 101–120 (seed-heroes.sql). */
const LEGACY_HERO_REDIRECTS: { source: string; destination: string }[] = [
  {
    source: "/datacuts/us-equity-daily-factor-panel",
    destination: "/datacuts/us-treasury-daily-yield-curve",
  },
  {
    source: "/datacuts/municipal-bond-yield-spreads",
    destination: "/datacuts/treasury-avg-interest-rates-by-security",
  },
  {
    source: "/datacuts/credit-card-delinquency-rates-by-region",
    destination: "/datacuts/credit-card-delinquency-chargeoff-rates",
  },
  {
    source: "/datacuts/fx-pair-volatility-surface-snapshot",
    destination: "/datacuts/major-fx-spot-rates-daily",
  },
  {
    source: "/datacuts/county-vaccination-coverage-aggregates",
    destination: "/datacuts/county-covid-vaccination-coverage",
  },
  {
    source: "/datacuts/hospital-capacity-weekly-aggregates",
    destination: "/datacuts/state-hospital-bed-occupancy",
  },
  {
    source: "/datacuts/clinic-wait-time-benchmarks-by-specialty",
    destination: "/datacuts/leading-causes-of-death-by-state",
  },
  {
    source: "/datacuts/state-ghg-emissions-inventory-panel",
    destination: "/datacuts/us-energy-related-co2-emissions",
  },
  {
    source: "/datacuts/renewable-generation-hourly-profiles",
    destination: "/datacuts/us-electric-power-production-index",
  },
  {
    source: "/datacuts/category-conversion-ladder-benchmarks",
    destination: "/datacuts/monthly-retail-and-food-services-sales",
  },
  {
    source: "/datacuts/sku-price-elasticity-toy-panel",
    destination: "/datacuts/cpi-average-prices-selected-goods",
  },
  {
    source: "/datacuts/marketplace-seller-tier-cohorts",
    destination: "/datacuts/us-ecommerce-retail-sales",
  },
  {
    source: "/datacuts/retail-traffic-index-by-mall-tier",
    destination: "/datacuts/retail-gasoline-and-cpi-tracker",
  },
  {
    source: "/datacuts/zip3-population-density-index",
    destination: "/datacuts/us-county-population-density",
  },
  {
    source: "/datacuts/port-and-airport-throughput-index",
    destination: "/datacuts/us-airports-reference",
  },
  {
    source: "/datacuts/occupation-wage-bands-by-metro",
    destination: "/datacuts/avg-hourly-earnings-by-supersector",
  },
  {
    source: "/datacuts/labor-force-participation-by-state-age",
    destination: "/datacuts/state-unemployment-and-participation",
  },
  {
    source: "/datacuts/industry-job-posting-intensity-index",
    destination: "/datacuts/jolts-job-openings-by-industry",
  },
];

const nextConfig: NextConfig = {
  transpilePackages: ["@dataonly/core"],
  async redirects() {
    return LEGACY_HERO_REDIRECTS.map(({ source, destination }) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};

export default nextConfig;

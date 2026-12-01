import type { Category, Creator, Datacut } from "./types";

export const EXTRA_INDUSTRIES = [
  "Oil & Gas",
  "Medical Care",
  "Electrical Engineering",
  "Philosophy",
  "Wine Distillation",
  "Woodworking",
  "Cooking",
  "Exercise",
] as const;

/** Offline category chips only — no MVP dummy storefronts or listings. */
export const categories: Category[] = [
  {
    id: "finance",
    name: "Finance",
    slug: "finance",
    count: "0",
    icon: "finance",
    color: "#c6ff4a",
    blurb: "Market signals, credit risk, and institutional research sets.",
  },
  {
    id: "healthcare",
    name: "Healthcare",
    slug: "healthcare",
    count: "0",
    icon: "healthcare",
    color: "#82d8ff",
    blurb: "Clinical, outcomes, and care-delivery datasets from practitioners.",
  },
  {
    id: "engineering",
    name: "Engineering",
    slug: "engineering",
    count: "0",
    icon: "engineering",
    color: "#ffc873",
    blurb: "Materials, systems, and applied engineering observations.",
  },
  {
    id: "food-culinary",
    name: "Food & Culinary",
    slug: "food-culinary",
    count: "0",
    icon: "culinary",
    color: "#ff9b8a",
    blurb: "Sensory profiles, recipes science, and food supply observations.",
  },
  {
    id: "energy",
    name: "Energy",
    slug: "energy",
    count: "0",
    icon: "energy",
    color: "#a9a2ff",
    blurb: "Grid load, renewables, and residential usage patterns.",
  },
  {
    id: "sports-fitness",
    name: "Sports & Fitness",
    slug: "sports-fitness",
    count: "0",
    icon: "fitness",
    color: "#7ce6ba",
    blurb: "Biomechanics, training load, and human performance data.",
  },
  {
    id: "climate",
    name: "Climate",
    slug: "climate",
    count: "0",
    icon: "energy",
    color: "#7ce6ba",
    blurb: "Open climate indicators, emissions aggregates, and weather normals.",
  },
  {
    id: "ecommerce",
    name: "Ecommerce",
    slug: "ecommerce",
    count: "0",
    icon: "finance",
    color: "#ffc873",
    blurb: "Category benchmarks, basket indices, and retail traffic aggregates.",
  },
  {
    id: "geospatial",
    name: "Geospatial",
    slug: "geospatial",
    count: "0",
    icon: "engineering",
    color: "#82d8ff",
    blurb: "Boundaries, place indices, and open geographic reference tables.",
  },
  {
    id: "labor",
    name: "Labor",
    slug: "labor",
    count: "0",
    icon: "fitness",
    color: "#ff9b8a",
    blurb: "Public wage bands, employment aggregates, and workforce tables.",
  },
];

/** Empty: MVP Meridian/Kinetic/Sensory/Gridworks dummies removed. Live catalog is Supabase. */
export const creators: Creator[] = [];

/** Empty: MVP coffee/energy/biomechanics/sentiment/cacao dummies removed. */
export const datacuts: Datacut[] = [];

/** No prototype saved seed — live saves hydrate from Supabase / empty local. */
export const INITIAL_SAVED_IDS: readonly number[] = [];

import { EXTRA_INDUSTRIES } from "./mock-data";
import { scoreDatacutRelevance, scoreNameMatch } from "./search-relevance";
import type { AutocompleteSuggestion, Category, Creator, Datacut } from "./types";

export const AUTOCOMPLETE_CAPS = {
  datacut: 4,
  creator: 2,
  category: 2,
} as const;

function normalize(value: string) {
  return value.trim().toLowerCase();
}

/** Build grouped autocomplete: datacuts first, then creators, then categories (+ industries). */
export function buildAutocompleteSuggestions(input: {
  query: string;
  categories: Category[];
  creators: Creator[];
  datacuts: Datacut[];
  industries?: readonly string[];
}): AutocompleteSuggestion[] {
  const q = normalize(input.query);
  const industries = input.industries ?? EXTRA_INDUSTRIES;

  const datacutHits: AutocompleteSuggestion[] = [];
  const creatorHits: AutocompleteSuggestion[] = [];
  const categoryHits: AutocompleteSuggestion[] = [];

  if (q) {
    const matchedCuts = input.datacuts
      .filter(
        (cut) =>
          normalize(cut.title).includes(q) || normalize(cut.categoryName).includes(q),
      )
      .sort(
        (a, b) =>
          scoreDatacutRelevance(b, q) - scoreDatacutRelevance(a, q) ||
          b.reviews - a.reviews,
      );

    for (const cut of matchedCuts.slice(0, AUTOCOMPLETE_CAPS.datacut)) {
      datacutHits.push({
        kind: "datacut",
        label: cut.title,
        href: `/datacuts/${cut.slug}`,
        subtitle: cut.creatorName,
      });
    }

    const matchedCreators = input.creators
      .filter(
        (creator) =>
          normalize(creator.name).includes(q) ||
          normalize(creator.specialty).includes(q),
      )
      .sort((a, b) => scoreNameMatch(b.name, q) - scoreNameMatch(a.name, q));

    for (const creator of matchedCreators.slice(0, AUTOCOMPLETE_CAPS.creator)) {
      creatorHits.push({
        kind: "creator",
        label: creator.name,
        href: `/creators/${creator.slug}`,
        subtitle: creator.specialty,
      });
    }
  }

  for (const category of input.categories) {
    if (!q || normalize(category.name).includes(q)) {
      categoryHits.push({
        kind: "category",
        label: category.name,
        href: `/explore/${category.slug}`,
        subtitle: `${category.count} datacuts`,
      });
    }
  }

  for (const industry of industries) {
    if (!q || normalize(industry).includes(q)) {
      if (!categoryHits.some((s) => normalize(s.label) === normalize(industry))) {
        categoryHits.push({
          kind: "industry",
          label: industry,
          href: `/search?q=${encodeURIComponent(industry)}`,
          subtitle: `Browse ${industry.toLowerCase()} data`,
        });
      }
    }
  }

  if (q) {
    categoryHits.sort((a, b) => scoreNameMatch(b.label, q) - scoreNameMatch(a.label, q));
  }

  return [
    ...datacutHits,
    ...creatorHits,
    ...categoryHits.slice(0, AUTOCOMPLETE_CAPS.category),
  ];
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`autocomplete self-check: ${message}`);
}

/** Coffee titles stay visible under the datacut cap even when many categories match. */
export function assertAutocompleteCaps(): void {
  const categories = Array.from({ length: 10 }, (_, i) => ({
    id: `c${i}`,
    name: `Coffee Category ${i}`,
    slug: `coffee-cat-${i}`,
    count: "1",
    icon: "finance" as const,
    color: "#000",
    blurb: "",
  }));
  const datacuts = [
    {
      id: 1,
      slug: "global-coffee",
      title: "Global Coffee Flavor & Roast Profiles",
      creatorId: "a",
      creatorName: "Lab",
      categoryId: "x",
      categoryName: "Food",
      price: 1,
      rating: 5,
      reviews: 10,
      size: "",
      records: "",
      accent: "",
      art: "",
      updated: "",
      updatedAt: "",
      format: "CSV",
      license: "personal" as const,
      licenseBlurb: "",
      description: "",
    },
  ];

  const suggestions = buildAutocompleteSuggestions({
    query: "Coffee",
    categories,
    creators: [],
    datacuts,
    industries: [],
  });

  assert(suggestions.some((s) => s.kind === "datacut"), "datacut survives category flood");
  assert(suggestions[0]?.kind === "datacut", "datacuts first");
  assert(
    suggestions.filter((s) => s.kind === "category" || s.kind === "industry").length <=
      AUTOCOMPLETE_CAPS.category,
    "category cap",
  );
}

assertAutocompleteCaps();

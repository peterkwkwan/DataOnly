import type { Category, Creator, Datacut } from "./types";

function normalize(value: string) {
  return value.trim().toLowerCase();
}

/** Name/title match: prefix > contains. */
export function scoreNameMatch(name: string, query: string): number {
  const q = normalize(query);
  if (!q) return 0;
  const n = normalize(name);
  if (n.startsWith(q)) return 100;
  if (n.includes(q)) return 50;
  return 0;
}

/**
 * Datacut relevance for search results / typeahead order within kind.
 * Higher is better. Ties broken by reviews then rating outside this score.
 */
export function scoreDatacutRelevance(cut: Datacut, query: string): number {
  const q = normalize(query);
  if (!q) return 0;

  let score = 0;
  const title = normalize(cut.title);
  if (title.startsWith(q)) score += 100;
  else if (title.includes(q)) score += 70;

  if (normalize(cut.creatorName).includes(q) || normalize(cut.categoryName).includes(q)) {
    score += 40;
  }
  if (normalize(cut.description).includes(q)) score += 15;
  if (cut.creatorVerified) score += 5;

  return score;
}

export function sortDatacutsByRelevance(cuts: Datacut[], query: string): Datacut[] {
  return [...cuts].sort((a, b) => {
    const diff = scoreDatacutRelevance(b, query) - scoreDatacutRelevance(a, query);
    if (diff !== 0) return diff;
    return b.reviews - a.reviews || b.rating - a.rating;
  });
}

export function sortCreatorsByRelevance(list: Creator[], query: string): Creator[] {
  return [...list].sort(
    (a, b) =>
      scoreNameMatch(b.name, query) - scoreNameMatch(a.name, query) ||
      Number(b.verified) - Number(a.verified),
  );
}

export function sortCategoriesByRelevance(list: Category[], query: string): Category[] {
  return [...list].sort(
    (a, b) => scoreNameMatch(b.name, query) - scoreNameMatch(a.name, query),
  );
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`search-relevance self-check: ${message}`);
}

/** Tiny assert: title prefix > title contains > description-only. */
export function assertSearchRelevance(): void {
  const stub = (partial: Partial<Datacut> & Pick<Datacut, "id" | "title">): Datacut =>
    ({
      slug: String(partial.id),
      creatorId: "c",
      creatorName: "Other",
      categoryId: "x",
      categoryName: "X",
      price: 0,
      rating: 0,
      reviews: 0,
      size: "",
      records: "",
      accent: "",
      art: "",
      updated: "",
      updatedAt: "2020-01-01T00:00:00.000Z",
      format: "CSV",
      license: "personal",
      licenseBlurb: "",
      description: "",
      ...partial,
    }) as Datacut;

  const prefix = stub({ id: 1, title: "Coffee Roast Notes" });
  const contains = stub({ id: 2, title: "Global Coffee Flavor" });
  const descOnly = stub({
    id: 3,
    title: "Tea Leaves",
    description: "Mentions coffee once",
  });

  assert(
    scoreDatacutRelevance(prefix, "coffee") > scoreDatacutRelevance(contains, "coffee"),
    "prefix beats contains",
  );
  assert(
    scoreDatacutRelevance(contains, "coffee") > scoreDatacutRelevance(descOnly, "coffee"),
    "contains beats description-only",
  );
  assert(
    sortDatacutsByRelevance([descOnly, contains, prefix], "coffee")
      .map((c) => c.id)
      .join() === "1,2,3",
    "sort order",
  );
}

assertSearchRelevance();

import {
  applyExploreQuery,
  DEFAULT_EXPLORE_SORT,
  EXPLORE_SORT_OPTIONS,
  EXPLORE_SORTS,
  parseExploreQuery,
  type ExploreQuery,
  type ExploreSort,
} from "./explore-query";
import {
  sortCategoriesByRelevance,
  sortCreatorsByRelevance,
  sortDatacutsByRelevance,
} from "./search-relevance";
import type { Category, Creator, Datacut } from "./types";

export const SEARCH_TYPES = ["datacuts", "creators", "categories"] as const;
export type SearchType = (typeof SEARCH_TYPES)[number];

export const SEARCH_SORTS = ["relevance", ...EXPLORE_SORTS] as const;
export type SearchSort = (typeof SEARCH_SORTS)[number];

export const DEFAULT_SEARCH_SORT: SearchSort = "relevance";

export const SEARCH_SORT_OPTIONS: { value: SearchSort; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  ...EXPLORE_SORT_OPTIONS,
];

export type SearchPageQuery = {
  sort: SearchSort;
  formats: string[];
  licenses: ExploreQuery["licenses"];
  type: SearchType | null;
};

function isExploreSort(value: string): value is ExploreSort {
  return (EXPLORE_SORTS as readonly string[]).includes(value);
}

function isSearchType(value: string): value is SearchType {
  return (SEARCH_TYPES as readonly string[]).includes(value);
}

/** Parse /search query. Default sort is relevance (omit from URL). */
export function parseSearchPageQuery(params: {
  get(name: string): string | null;
  getAll(name: string): string[];
}): SearchPageQuery {
  const { formats, licenses } = parseExploreQuery(params);
  const sortRaw = params.get("sort") ?? "";
  let sort: SearchSort = DEFAULT_SEARCH_SORT;
  if (sortRaw === "relevance" || sortRaw === "") {
    sort = "relevance";
  } else if (isExploreSort(sortRaw)) {
    sort = sortRaw;
  }

  const typeRaw = params.get("type") ?? "";
  const type = isSearchType(typeRaw) ? typeRaw : null;

  return { sort, formats, licenses, type };
}

/** Query string without leading `?`. Keeps `q`; omits default relevance / empty filters. */
export function serializeSearchPageQuery(q: string, query: SearchPageQuery): string {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (query.sort !== DEFAULT_SEARCH_SORT) params.set("sort", query.sort);
  for (const format of query.formats) params.append("format", format);
  for (const license of query.licenses) params.append("license", license);
  if (query.type) params.set("type", query.type);
  return params.toString();
}

/** Filter + sort datacut hits for /search (relevance or explore sorts). */
export function applySearchDatacuts(
  cuts: Datacut[],
  query: SearchPageQuery,
  searchText: string,
  savedIds: number[] = [],
): Datacut[] {
  const explore: ExploreQuery = {
    sort: query.sort === "relevance" ? DEFAULT_EXPLORE_SORT : query.sort,
    formats: query.formats,
    licenses: query.licenses,
  };

  if (query.sort === "relevance") {
    // Filter via explore helper (popular sort then re-rank — order among filters doesn't matter).
    const filtered = applyExploreQuery(cuts, explore, savedIds);
    return sortDatacutsByRelevance(filtered, searchText);
  }

  return applyExploreQuery(cuts, explore, savedIds);
}

export function applySearchCreators(creators: Creator[], searchText: string): Creator[] {
  return sortCreatorsByRelevance(creators, searchText);
}

export function applySearchCategories(categories: Category[], searchText: string): Category[] {
  return sortCategoriesByRelevance(categories, searchText);
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`search-query self-check: ${message}`);
}

export function assertSearchPageQuery(): void {
  const params = new URLSearchParams("q=Coffee&sort=price&format=CSV&type=datacuts");
  const parsed = parseSearchPageQuery(params);
  assert(parsed.sort === "price", "sort");
  assert(parsed.formats.join() === "CSV", "format");
  assert(parsed.type === "datacuts", "type");
  assert(
    serializeSearchPageQuery("Coffee", {
      sort: "relevance",
      formats: [],
      licenses: [],
      type: null,
    }) === "q=Coffee",
    "default URL",
  );
  assert(
    serializeSearchPageQuery("Coffee", parsed) ===
      "q=Coffee&sort=price&format=CSV&type=datacuts",
    "round-trip",
  );
  assert(parseSearchPageQuery(new URLSearchParams("q=x")).sort === "relevance", "default sort");
}

assertSearchPageQuery();

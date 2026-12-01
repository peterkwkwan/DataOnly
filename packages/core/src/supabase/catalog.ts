import type { SupabaseClient } from "@supabase/supabase-js";
import { buildAutocompleteSuggestions } from "../autocomplete";
import type {
  AutocompleteSuggestion,
  Category,
  Creator,
  Datacut,
} from "../types";
import {
  mapCategory,
  mapCreator,
  mapDatacut,
  type CategoryRow,
  type CreatorRow,
  type DatacutRow,
} from "./mappers";

export interface AsyncCatalogRepository {
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  getCreators(): Promise<Creator[]>;
  getCreatorBySlug(slug: string): Promise<Creator | undefined>;
  getDatacuts(opts?: {
    categoryId?: string;
    creatorId?: string;
    includeDrafts?: boolean;
  }): Promise<Datacut[]>;
  getDatacutBySlug(slug: string): Promise<Datacut | undefined>;
  getPopularDatacuts(limit?: number): Promise<Datacut[]>;
  getTopDatacuts(limit?: number): Promise<Datacut[]>;
  searchAutocomplete(query: string): Promise<AutocompleteSuggestion[]>;
  search(query: string): Promise<{
    datacuts: Datacut[];
    creators: Creator[];
    categories: Category[];
  }>;
  getInitialSavedIds(): Promise<number[]>;
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

// Embed can null out under RLS; we always fill names via creator_id (same pattern as checkout).
const DATACUT_SELECT =
  "id, slug, title, creator_id, category_id, price, rating, reviews, size, records, accent, art, updated_label, updated_at, format, license, description, status, storage_path, file_name, sample_storage_path, sample_file_name, creators(name, slug, verified, user_id), categories(name)";

function embedCreatorName(
  rel: DatacutRow["creators"],
): string | null {
  if (!rel) return null;
  if (Array.isArray(rel)) return rel[0]?.name?.trim() || null;
  return rel.name?.trim() || null;
}

export function createSupabaseCatalog(client: SupabaseClient): AsyncCatalogRepository {
  /** When creators(...) is null/empty (hidden RLS / missing embed), load by creator_id. */
  async function withCreatorNames(rows: DatacutRow[]): Promise<DatacutRow[]> {
    const needIds = [
      ...new Set(
        rows
          .filter((row) => !embedCreatorName(row.creators))
          .map((row) => row.creator_id)
          .filter(Boolean),
      ),
    ];
    if (needIds.length === 0) return rows;

    const { data, error } = await client
      .from("creators")
      .select("id, name, slug, verified, user_id")
      .in("id", needIds);
    if (error) throw error;

    const byId = new Map(
      ((data ?? []) as {
        id: string;
        name: string;
        slug?: string | null;
        verified?: boolean | null;
        user_id?: string | null;
      }[]).map((row) => [
        row.id,
        {
          name: row.name,
          slug: row.slug,
          verified: row.verified,
          user_id: row.user_id,
        },
      ]),
    );

    return rows.map((row) => {
      if (embedCreatorName(row.creators)) return row;
      const creator = byId.get(row.creator_id);
      return creator ? { ...row, creators: creator } : row;
    });
  }

  async function mapDatacutRows(rows: DatacutRow[]): Promise<Datacut[]> {
    return (await withCreatorNames(rows)).map(mapDatacut);
  }

  async function loadPublished(opts: {
    categoryId?: string;
    creatorId?: string;
  } = {}): Promise<Datacut[]> {
    let query = client.from("datacuts").select(DATACUT_SELECT).eq("status", "published");
    if (opts.categoryId) query = query.eq("category_id", opts.categoryId);
    if (opts.creatorId) query = query.eq("creator_id", opts.creatorId);
    const { data, error } = await query.order("id", { ascending: true });
    if (error) throw error;
    return mapDatacutRows((data ?? []) as DatacutRow[]);
  }

  return {
    async getCategories() {
      const { data, error } = await client.from("categories").select("*").order("name");
      if (error) throw error;
      return ((data ?? []) as CategoryRow[]).map(mapCategory);
    },

    async getCategoryBySlug(slug) {
      const { data, error } = await client.from("categories").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data ? mapCategory(data as CategoryRow) : undefined;
    },

    async getCreators() {
      // Storefront directory: hide takedown-hidden creators (RLS may still allow attribution reads).
      const { data, error } = await client
        .from("creators")
        .select("*")
        .eq("hidden", false)
        .order("name");
      if (error) throw error;
      return ((data ?? []) as CreatorRow[]).map(mapCreator);
    },

    async getCreatorBySlug(slug) {
      const { data, error } = await client
        .from("creators")
        .select("*")
        .eq("slug", slug)
        .eq("hidden", false)
        .maybeSingle();
      if (error) throw error;
      return data ? mapCreator(data as CreatorRow) : undefined;
    },

    async getDatacuts(opts = {}) {
      if (opts.includeDrafts) {
        let query = client.from("datacuts").select(DATACUT_SELECT);
        if (opts.categoryId) query = query.eq("category_id", opts.categoryId);
        if (opts.creatorId) query = query.eq("creator_id", opts.creatorId);
        const { data, error } = await query.order("id", { ascending: true });
        if (error) throw error;
        return mapDatacutRows((data ?? []) as DatacutRow[]);
      }
      return loadPublished(opts);
    },

    async getDatacutBySlug(slug) {
      const { data, error } = await client
        .from("datacuts")
        .select(DATACUT_SELECT)
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      // Missing / malformed embed → treat as absent (page → notFound), not 500.
      if (error) {
        if (error.code === "PGRST116") return undefined;
        throw error;
      }
      if (!data) return undefined;
      try {
        const [cut] = await mapDatacutRows([data as DatacutRow]);
        return cut;
      } catch {
        return undefined;
      }
    },

    async getPopularDatacuts(limit = 4) {
      const cuts = await loadPublished();
      return [...cuts].sort((a, b) => b.reviews - a.reviews).slice(0, limit);
    },

    async getTopDatacuts(limit = 4) {
      const cuts = await loadPublished();
      return [...cuts].sort((a, b) => b.rating - a.rating).slice(0, limit);
    },

    async searchAutocomplete(query) {
      const [categories, creators, datacuts] = await Promise.all([
        this.getCategories(),
        this.getCreators(),
        loadPublished(),
      ]);
      return buildAutocompleteSuggestions({
        query,
        categories,
        creators,
        datacuts,
      });
    },

    async search(query) {
      const q = normalize(query);
      const [categories, creators, datacuts] = await Promise.all([
        this.getCategories(),
        this.getCreators(),
        loadPublished(),
      ]);
      if (!q) {
        return {
          datacuts: datacuts.slice(0, 4),
          creators: creators.filter((c) => c.verified).slice(0, 3),
          categories: categories.slice(0, 4),
        };
      }
      return {
        datacuts: datacuts.filter(
          (c) =>
            normalize(c.title).includes(q) ||
            normalize(c.categoryName).includes(q) ||
            normalize(c.creatorName).includes(q) ||
            normalize(c.description).includes(q),
        ),
        creators: creators.filter(
          (c) =>
            normalize(c.name).includes(q) ||
            normalize(c.specialty).includes(q) ||
            normalize(c.bio).includes(q),
        ),
        categories: categories.filter(
          (c) => normalize(c.name).includes(q) || normalize(c.blurb).includes(q),
        ),
      };
    },

    async getInitialSavedIds() {
      return [];
    },
  };
}

/** Adapt sync mock catalog to the async interface. */
export function asAsyncCatalog(sync: {
  getCategories(): Category[];
  getCategoryBySlug(slug: string): Category | undefined;
  getCreators(): Creator[];
  getCreatorBySlug(slug: string): Creator | undefined;
  getDatacuts(opts?: { categoryId?: string; creatorId?: string }): Datacut[];
  getDatacutBySlug(slug: string): Datacut | undefined;
  getPopularDatacuts(limit?: number): Datacut[];
  getTopDatacuts(limit?: number): Datacut[];
  searchAutocomplete(query: string): AutocompleteSuggestion[];
  search(query: string): { datacuts: Datacut[]; creators: Creator[]; categories: Category[] };
  getInitialSavedIds(): number[];
}): AsyncCatalogRepository {
  return {
    getCategories: async () => sync.getCategories(),
    getCategoryBySlug: async (slug) => sync.getCategoryBySlug(slug),
    getCreators: async () => sync.getCreators(),
    getCreatorBySlug: async (slug) => sync.getCreatorBySlug(slug),
    getDatacuts: async (opts) => sync.getDatacuts(opts),
    getDatacutBySlug: async (slug) => sync.getDatacutBySlug(slug),
    getPopularDatacuts: async (limit) => sync.getPopularDatacuts(limit),
    getTopDatacuts: async (limit) => sync.getTopDatacuts(limit),
    searchAutocomplete: async (query) => sync.searchAutocomplete(query),
    search: async (query) => sync.search(query),
    getInitialSavedIds: async () => sync.getInitialSavedIds(),
  };
}

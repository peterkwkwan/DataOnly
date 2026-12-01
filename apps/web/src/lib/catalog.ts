import {
  createSupabaseCatalog,
  createSupabaseClient,
  mockCatalog,
  type AsyncCatalogRepository,
  type CatalogRepository,
} from "@dataonly/core";
import { connection } from "next/server";
import { getSupabasePublicEnv, isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Sync empty mock catalog for client helpers that still import `catalog`
 * (e.g. card fallbacks). Public pages must use `getCatalog()` → live Supabase.
 */
export const catalog: CatalogRepository = mockCatalog;

/**
 * Async catalog for public server pages.
 * Uses the publishable key without cookies (published rows are public under RLS).
 *
 * Never falls back to mock — empty mock would hide house inventory, and a stale
 * mock merge reintroduces Meridian/Kinetic MVP rows. Misconfig / probe failure throws.
 *
 * Always request-dynamic: without this, Explore/Creators/etc. prerender at build and
 * Vercel CDN keeps serving that snapshot after SQL seeds land in Supabase.
 *
 * Callers on dynamic segments must NOT export generateStaticParams (especially empty
 * mock lists): SSG + connection() on on-demand paths → DYNAMIC_SERVER_USAGE → 500.
 */
export async function getCatalog(): Promise<AsyncCatalogRepository> {
  await connection();

  const env = getSupabasePublicEnv();
  if (!isSupabaseConfigured() || !env) {
    throw new Error("Supabase is not configured; public catalog requires a live project.");
  }

  const client = createSupabaseClient(env);
  const repo = createSupabaseCatalog(client);
  await repo.getCategories();
  return repo;
}

export function usingLiveSupabase() {
  return isSupabaseConfigured();
}

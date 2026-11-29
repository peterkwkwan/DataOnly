import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalog";

/** Read-only typeahead for the home hero (live catalog when configured). */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  const catalog = await getCatalog();
  const suggestions = await catalog.searchAutocomplete(q);
  return NextResponse.json({ suggestions });
}

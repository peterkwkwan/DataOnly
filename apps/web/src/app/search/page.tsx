import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { SearchBox } from "@/components/search-box";
import { SearchResults } from "@/components/search-results";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Search",
};

type Props = {
  searchParams: Promise<{
    q?: string;
    sort?: string;
    format?: string | string[];
    license?: string | string[];
    type?: string;
  }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = params.q ?? "";
  const catalog = await getCatalog();
  const results = await catalog.search(q);
  const empty =
    q.trim().length > 0 &&
    results.datacuts.length === 0 &&
    results.creators.length === 0 &&
    results.categories.length === 0;
  const categories = await catalog.getCategories();
  const creators = await catalog.getCreators();

  return (
    <section className="search-page page-view">
      <div className="page-intro">
        <span className="kicker">Search</span>
        <h1>{q ? `Results for “${q}”` : "Search DataOnly"}</h1>
        <p>Search categories, creators, and datacuts from the live or mock catalog.</p>
      </div>
      <SearchBox initialQuery={q} />
      {empty ? (
        <div className="m-empty-state">
          <h3>No matches</h3>
          <p>Try a popular category or verified creator.</p>
          <div className="filter-row" style={{ marginTop: 20 }}>
            {categories.slice(0, 4).map((c) => (
              <Link key={c.id} href={`/explore/${c.slug}`}>
                {c.name}
              </Link>
            ))}
          </div>
          <div className="creator-store-grid" style={{ marginTop: 28 }}>
            {creators
              .filter((c) => c.verified)
              .map((creator, index) => (
                <Link
                  key={creator.id}
                  href={`/creators/${creator.slug}`}
                  className="creator-store"
                >
                  <div className={`store-cover cover-${(index % 3) + 1}`}>
                    <span>VERIFIED</span>
                    <div className="cover-shape" />
                  </div>
                  <div className="store-body">
                    <div className="large-avatar" style={{ background: creator.color }}>
                      {creator.initials}
                    </div>
                    <h2 className="creator-title">
                      {creator.name}
                      <Icon name="shield" size={16} />
                    </h2>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      ) : (
        <SearchResults
          q={q}
          datacuts={results.datacuts}
          creators={results.creators}
          categories={results.categories}
        />
      )}
    </section>
  );
}

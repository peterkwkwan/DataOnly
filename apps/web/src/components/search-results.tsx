"use client";

import {
  applySearchCategories,
  applySearchCreators,
  applySearchDatacuts,
  parseSearchPageQuery,
  SEARCH_SORT_OPTIONS,
  SEARCH_TYPES,
  serializeSearchPageQuery,
  type Category,
  type Creator,
  type Datacut,
  type LicenseTemplate,
  type SearchPageQuery,
  type SearchSort,
  type SearchType,
} from "@dataonly/core";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { DatacutCard } from "@/components/datacut-card";
import { Icon } from "@/components/icons";
import { MenuSelect } from "@/components/menu-select";
import { useSaved } from "@/context/saved-context";

const FORMAT_OPTIONS = ["CSV", "JSON", "Parquet", "Images"] as const;
const LICENSE_OPTIONS: { value: LicenseTemplate; label: string }[] = [
  { value: "personal", label: "Personal use" },
  { value: "commercial", label: "Commercial use" },
];

type Props = {
  q: string;
  datacuts: Datacut[];
  creators: Creator[];
  categories: Category[];
};

function replaceSearchUrl(q: string, query: SearchPageQuery) {
  const qs = serializeSearchPageQuery(q, query);
  window.history.replaceState(null, "", qs ? `/search?${qs}` : "/search");
}

function SearchResultsInner({ q, datacuts, creators, categories }: Props) {
  const searchParams = useSearchParams();
  const { savedIds } = useSaved();
  const [query, setQuery] = useState<SearchPageQuery>(() => parseSearchPageQuery(searchParams));

  const visibleCuts = applySearchDatacuts(datacuts, query, q, savedIds);
  const visibleCreators = applySearchCreators(creators, q);
  const visibleCategories = applySearchCategories(categories, q);

  const showCategories = !query.type || query.type === "categories";
  const showCreators = !query.type || query.type === "creators";
  const showDatacuts = !query.type || query.type === "datacuts";

  function patch(next: SearchPageQuery) {
    setQuery(next);
    replaceSearchUrl(q, next);
  }

  function setSort(sort: SearchSort) {
    patch({ ...query, sort });
  }

  function setType(type: SearchType | null) {
    patch({ ...query, type });
  }

  function toggleFormat(format: string) {
    const formats = query.formats.includes(format)
      ? query.formats.filter((f) => f !== format)
      : [...query.formats, format];
    patch({ ...query, formats });
  }

  function toggleLicense(license: LicenseTemplate) {
    const licenses = query.licenses.includes(license)
      ? query.licenses.filter((l) => l !== license)
      : [...query.licenses, license];
    patch({ ...query, licenses });
  }

  return (
    <>
      <div className="filter-row search-type-row">
        <button
          type="button"
          className={!query.type ? "active" : undefined}
          onClick={() => setType(null)}
        >
          All
        </button>
        {SEARCH_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            className={query.type === type ? "active" : undefined}
            onClick={() => setType(type)}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>

      {showCategories && visibleCategories.length > 0 ? (
        <>
          <div className="results-header">
            <div>
              <h2>Categories</h2>
              <span>{visibleCategories.length}</span>
            </div>
          </div>
          <div className="filter-row" style={{ marginBottom: 36 }}>
            {visibleCategories.map((c) => (
              <Link key={c.id} href={`/explore/${c.slug}`}>
                {c.name}
              </Link>
            ))}
          </div>
        </>
      ) : null}

      {showCreators && visibleCreators.length > 0 ? (
        <>
          <div className="results-header">
            <div>
              <h2>Creators</h2>
              <span>{visibleCreators.length}</span>
            </div>
          </div>
          <div className="filter-row" style={{ marginBottom: 36 }}>
            {visibleCreators.map((c) => (
              <Link key={c.id} href={`/creators/${c.slug}`}>
                {c.name}
                {c.verified ? (
                  <>
                    {" "}
                    <Icon name="shield" size={13} />
                  </>
                ) : null}
              </Link>
            ))}
          </div>
        </>
      ) : null}

      {showDatacuts ? (
        <>
          <div className="results-header">
            <div>
              <h2>Datacuts</h2>
              <span>{visibleCuts.length} results</span>
            </div>
            <MenuSelect
              label="Sort"
              layout="inline"
              className="explore-sort"
              value={query.sort}
              options={SEARCH_SORT_OPTIONS}
              onChange={setSort}
            />
          </div>
          <div className="category-layout">
            <aside>
              <b>Refine results</b>
              <label>Data format</label>
              {FORMAT_OPTIONS.map((format) => {
                const on = query.formats.includes(format);
                return (
                  <button key={format} type="button" onClick={() => toggleFormat(format)}>
                    <span className={`checkbox${on ? " checked" : ""}`} />
                    {format}
                  </button>
                );
              })}
              <label>License</label>
              {LICENSE_OPTIONS.map((opt) => {
                const on = query.licenses.includes(opt.value);
                return (
                  <button key={opt.value} type="button" onClick={() => toggleLicense(opt.value)}>
                    <span className={`checkbox${on ? " checked" : ""}`} />
                    {opt.label}
                  </button>
                );
              })}
            </aside>
            <div className="datacut-grid page-grid">
              {visibleCuts.map((cut) => (
                <DatacutCard key={cut.id} cut={cut} />
              ))}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}

export function SearchResults(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="datacut-grid page-grid">
          {props.datacuts.map((cut) => (
            <DatacutCard key={cut.id} cut={cut} />
          ))}
        </div>
      }
    >
      <SearchResultsInner {...props} />
    </Suspense>
  );
}

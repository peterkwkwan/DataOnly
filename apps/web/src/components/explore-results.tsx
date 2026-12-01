"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { DatacutCard } from "@/components/datacut-card";
import { ExploreGridPending, useExplorePending } from "@/components/explore-pending";
import { MenuSelect } from "@/components/menu-select";
import { useSaved } from "@/context/saved-context";
import {
  applyExploreQuery,
  countExploreFacets,
  EXPLORE_FORMAT_OPTIONS,
  EXPLORE_SORT_OPTIONS,
  parseExploreQuery,
  serializeExploreQuery,
  type Datacut,
  type ExploreQuery,
  type ExploreSort,
  type LicenseTemplate,
} from "@dataonly/core";

const LICENSE_OPTIONS: { value: LicenseTemplate; label: string }[] = [
  { value: "commercial", label: "Commercial use" },
  { value: "personal", label: "Personal use" },
];

type Props = {
  cuts: Datacut[];
  heading: string;
};

function replaceExploreUrl(query: ExploreQuery) {
  const qs = serializeExploreQuery(query);
  const path = window.location.pathname;
  window.history.replaceState(null, "", qs ? `${path}?${qs}` : path);
}

function formatOptionsFor(cuts: Datacut[]) {
  const facets = countExploreFacets(cuts);
  const known = EXPLORE_FORMAT_OPTIONS.filter((format) => (facets.formats[format] ?? 0) > 0);
  const knownSet = new Set<string>(known);
  const extras = Object.keys(facets.formats)
    .filter((format) => !knownSet.has(format))
    .sort((a, b) => a.localeCompare(b));
  return { facets, formatOptions: [...known, ...extras] };
}

function ExploreResultsInner({ cuts, heading }: Props) {
  const searchParams = useSearchParams();
  const pending = useExplorePending();
  const { savedIds } = useSaved();
  const [query, setQuery] = useState<ExploreQuery>(() => parseExploreQuery(searchParams));

  const visible = applyExploreQuery(cuts, query, savedIds);
  const { facets, formatOptions } = formatOptionsFor(cuts);

  function patch(next: ExploreQuery) {
    setQuery(next);
    replaceExploreUrl(next);
  }

  function setSort(sort: ExploreSort) {
    patch({ ...query, sort });
  }

  function toggleFormat(format: string) {
    const formats = query.formats.some((f) => f.toLowerCase() === format.toLowerCase())
      ? query.formats.filter((f) => f.toLowerCase() !== format.toLowerCase())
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
      <div className="results-header">
        <div>
          <h2>{heading}</h2>
          <span>{visible.length} results</span>
        </div>
        <MenuSelect
          label="Sort"
          layout="inline"
          className="explore-sort"
          value={query.sort}
          options={EXPLORE_SORT_OPTIONS}
          onChange={setSort}
        />
      </div>
      <div className="category-layout">
        <aside>
          <b>Refine results</b>
          <label>Data format</label>
          {formatOptions.map((format) => {
            const on = query.formats.some((f) => f.toLowerCase() === format.toLowerCase());
            const count = facets.formats[format] ?? 0;
            return (
              <button key={format} type="button" onClick={() => toggleFormat(format)}>
                <span className={`checkbox${on ? " checked" : ""}`} />
                {format}
                <small>{count}</small>
              </button>
            );
          })}
          <label>License</label>
          {LICENSE_OPTIONS.map((opt) => {
            const on = query.licenses.includes(opt.value);
            const count = facets.licenses[opt.value];
            return (
              <button key={opt.value} type="button" onClick={() => toggleLicense(opt.value)}>
                <span className={`checkbox${on ? " checked" : ""}`} />
                {opt.label}
                <small>{count}</small>
              </button>
            );
          })}
        </aside>
        {pending ? (
          <ExploreGridPending />
        ) : (
          <div className="datacut-grid page-grid">
            {visible.map((cut) => (
              <DatacutCard key={cut.id} cut={cut} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function ExploreResults(props: Props) {
  return (
    <Suspense
      fallback={
        <>
          <div className="results-header">
            <div>
              <h2>{props.heading}</h2>
              <span>{props.cuts.length} results</span>
            </div>
          </div>
          <div className="category-layout">
            <aside>
              <b>Refine results</b>
            </aside>
            <div className="datacut-grid page-grid">
              {props.cuts.map((cut) => (
                <DatacutCard key={cut.id} cut={cut} />
              ))}
            </div>
          </div>
        </>
      }
    >
      <ExploreResultsInner {...props} />
    </Suspense>
  );
}

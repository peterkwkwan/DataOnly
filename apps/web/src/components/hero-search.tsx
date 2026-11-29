"use client";

import type { AutocompleteSuggestion, Category } from "@dataonly/core";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { catalog as mockCatalog } from "@/lib/catalog";

type Props = {
  categories: Category[];
  initialCategory?: string;
};

type FlatRow =
  | { kind: "header"; label: string }
  | { kind: "item"; suggestion: AutocompleteSuggestion }
  | { kind: "footer"; label: string; href: string };

const GROUP_ORDER: { kinds: AutocompleteSuggestion["kind"][]; label: string }[] = [
  { kinds: ["datacut"], label: "Datacuts" },
  { kinds: ["creator"], label: "Creators" },
  { kinds: ["category", "industry"], label: "Categories" },
];

function iconFor(kind: AutocompleteSuggestion["kind"]): IconName {
  if (kind === "datacut") return "database";
  if (kind === "creator") return "users";
  return "layers";
}

function groupSuggestions(suggestions: AutocompleteSuggestion[], q: string): FlatRow[] {
  const rows: FlatRow[] = [];
  for (const group of GROUP_ORDER) {
    const items = suggestions.filter((s) => group.kinds.includes(s.kind));
    if (!items.length) continue;
    rows.push({ kind: "header", label: group.label });
    for (const suggestion of items) {
      rows.push({ kind: "item", suggestion });
    }
  }
  if (q.trim()) {
    rows.push({
      kind: "footer",
      label: `Search all results for “${q.trim()}”`,
      href: `/search?q=${encodeURIComponent(q.trim())}`,
    });
  }
  return rows;
}

export function HeroSearch({ categories, initialCategory = "All data" }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [highlight, setHighlight] = useState(-1);

  const popular = useMemo(() => categories.slice(0, 5), [categories]);
  const rows = useMemo(
    () => (query.trim() ? groupSuggestions(suggestions, query) : []),
    [suggestions, query],
  );
  const selectable = useMemo(
    () =>
      rows
        .map((row, index) => ({ row, index }))
        .filter(({ row }) => row.kind === "item" || row.kind === "footer"),
    [rows],
  );

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSuggestions([]);
      setHighlight(-1);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/catalog/autocomplete?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("autocomplete failed");
        const data = (await res.json()) as { suggestions?: AutocompleteSuggestion[] };
        setSuggestions(data.suggestions ?? []);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setSuggestions(mockCatalog.searchAutocomplete(q));
      }
      setHighlight(-1);
    }, 120);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  const submit = (value = query) => {
    const q = value.trim();
    const category = categories.find((c) => c.name === q || c.name === selectedCategory);
    if (category && (!q || category.name === q)) {
      router.push(`/explore/${category.slug}`);
      return;
    }
    router.push(`/search?q=${encodeURIComponent(q || selectedCategory)}`);
  };

  const go = (href: string) => {
    setSearchOpen(false);
    router.push(href);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setSearchOpen(false);
      setHighlight(-1);
      return;
    }

    if (!searchOpen) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!selectable.length) return;
      const dir = event.key === "ArrowDown" ? 1 : -1;
      const current = selectable.findIndex(({ index }) => index === highlight);
      const next =
        current === -1
          ? dir > 0
            ? 0
            : selectable.length - 1
          : (current + dir + selectable.length) % selectable.length;
      setHighlight(selectable[next].index);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const selected = highlight >= 0 ? rows[highlight] : null;
      if (selected?.kind === "item") {
        go(selected.suggestion.href);
        return;
      }
      if (selected?.kind === "footer") {
        go(selected.href);
        return;
      }
      submit();
    }
  };

  return (
    <div className="search-wrap">
      <div className={`hero-search ${searchOpen ? "focused" : ""}`}>
        <Icon name="search" size={22} />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSearchOpen(true);
          }}
          onFocus={() => setSearchOpen(true)}
          onBlur={() => {
            // Allow click on a suggestion before closing.
            window.setTimeout(() => setSearchOpen(false), 150);
          }}
          onKeyDown={onKeyDown}
          placeholder="What kind of data are you looking for?"
          aria-autocomplete="list"
          aria-expanded={searchOpen}
        />
        <button
          type="button"
          className="category-select"
          onClick={() => setSearchOpen(!searchOpen)}
        >
          {selectedCategory} <Icon name="chevron" size={15} />
        </button>
        <button type="button" className="search-button" aria-label="Search" onClick={() => submit()}>
          <Icon name="arrow" size={20} />
        </button>
      </div>
      {searchOpen && (
        <div className="suggestions" role="listbox">
          {query.trim() ? (
            rows.length ? (
              rows.map((row, index) => {
                if (row.kind === "header") {
                  return (
                    <span key={`h-${row.label}`} className="suggestions-label">
                      {row.label}
                    </span>
                  );
                }
                if (row.kind === "footer") {
                  return (
                    <button
                      key="footer"
                      type="button"
                      className={highlight === index ? "active" : undefined}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => go(row.href)}
                    >
                      <span className="suggestion-icon">
                        <Icon name="search" size={16} />
                      </span>
                      <span>
                        {row.label}
                        <small>View all matches</small>
                      </span>
                      <Icon name="arrow" size={16} />
                    </button>
                  );
                }
                const { suggestion } = row;
                return (
                  <button
                    key={`${suggestion.kind}-${suggestion.href}`}
                    type="button"
                    className={highlight === index ? "active" : undefined}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => go(suggestion.href)}
                  >
                    <span className="suggestion-icon">
                      <Icon name={iconFor(suggestion.kind)} size={16} />
                    </span>
                    <span>
                      {suggestion.label}
                      {suggestion.subtitle ? <small>{suggestion.subtitle}</small> : null}
                    </span>
                    <Icon name="arrow" size={16} />
                  </button>
                );
              })
            ) : (
              <span className="suggestions-label">No matches</span>
            )
          ) : (
            <>
              <span className="suggestions-label">Popular categories</span>
              {popular.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setQuery(category.name);
                    setSelectedCategory(category.name);
                    go(`/explore/${category.slug}`);
                  }}
                >
                  <span className="suggestion-icon">
                    <Icon name="layers" size={16} />
                  </span>
                  <span>
                    {category.name}
                    <small>{category.count} datacuts</small>
                  </span>
                  <Icon name="arrow" size={16} />
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { startTransition, useOptimistic, type ReactNode } from "react";

type CategoryPill = {
  id: string;
  name: string;
  slug: string;
};

function slugFromExplorePath(path: string): string | null {
  if (path === "/explore") return null;
  const match = path.match(/^\/explore\/([^/?#]+)/);
  return match?.[1] ?? null;
}

function ExploreResultsPending() {
  return (
    <div className="explore-results-pending" role="status" aria-live="polite">
      <span className="dashboard-payouts-spinner" aria-hidden="true" />
      <span>Loading datacuts…</span>
    </div>
  );
}

/** Category pills with optimistic active state; results show a spinner until navigation resolves. */
export function ExploreCategoryPills({
  categories,
  children,
}: {
  categories: CategoryPill[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [optimisticPath, setOptimisticPath] = useOptimistic(pathname);
  const pending = optimisticPath !== pathname;
  const selectedSlug = slugFromExplorePath(optimisticPath);

  function select(href: string) {
    startTransition(() => {
      setOptimisticPath(href);
    });
  }

  return (
    <>
      <div className="filter-row" aria-busy={pending || undefined}>
        <Link
          href="/explore"
          className={selectedSlug === null ? "active" : undefined}
          onNavigate={() => {
            select("/explore");
          }}
        >
          All data
        </Link>
        {categories.map((category) => {
          const href = `/explore/${category.slug}`;
          return (
            <Link
              key={category.id}
              href={href}
              className={selectedSlug === category.slug ? "active" : undefined}
              onNavigate={() => {
                select(href);
              }}
            >
              {category.name}
            </Link>
          );
        })}
      </div>
      {pending ? <ExploreResultsPending /> : children}
    </>
  );
}

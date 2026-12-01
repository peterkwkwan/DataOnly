"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { startTransition, Suspense, useOptimistic, type ReactNode } from "react";
import { ExplorePendingContext } from "@/components/explore-pending";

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

function withQuery(path: string, qs: string) {
  return qs ? `${path}?${qs}` : path;
}

function ExploreCategoryPillsInner({
  categories,
  children,
}: {
  categories: CategoryPill[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const [optimisticPath, setOptimisticPath] = useOptimistic(pathname);
  const pending = optimisticPath !== pathname;
  const selectedSlug = slugFromExplorePath(optimisticPath);

  function select(href: string) {
    startTransition(() => {
      setOptimisticPath(href.split("?")[0] || href);
    });
  }

  return (
    <>
      <div className="filter-row" aria-busy={pending || undefined}>
        <Link
          href={withQuery("/explore", qs)}
          className={selectedSlug === null ? "active" : undefined}
          onNavigate={() => {
            select("/explore");
          }}
        >
          All data
        </Link>
        {categories.map((category) => {
          const path = `/explore/${category.slug}`;
          return (
            <Link
              key={category.id}
              href={withQuery(path, qs)}
              className={selectedSlug === category.slug ? "active" : undefined}
              onNavigate={() => {
                select(path);
              }}
            >
              {category.name}
            </Link>
          );
        })}
      </div>
      {/* Keep Refine sidebar mounted; ExploreResults swaps only the grid when pending. */}
      <ExplorePendingContext.Provider value={pending}>{children}</ExplorePendingContext.Provider>
    </>
  );
}

/** Category pills with optimistic active state; results keep the refine aside while the grid spins. */
export function ExploreCategoryPills(props: {
  categories: CategoryPill[];
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <>
          <div className="filter-row">
            <Link href="/explore" className="active">
              All data
            </Link>
            {props.categories.map((category) => (
              <Link key={category.id} href={`/explore/${category.slug}`}>
                {category.name}
              </Link>
            ))}
          </div>
          {props.children}
        </>
      }
    >
      <ExploreCategoryPillsInner {...props} />
    </Suspense>
  );
}

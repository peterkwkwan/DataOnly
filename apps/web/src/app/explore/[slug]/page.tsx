import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExploreCategoryPills } from "@/components/explore-category-pills";
import { ExploreResults } from "@/components/explore-results";
import { getCatalog } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

/**
 * No generateStaticParams — getCatalog() uses connection(); SSG + on-demand
 * paths hit DYNAMIC_SERVER_USAGE (same failure mode as /datacuts/[slug]).
 */

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  try {
    const category = await catalog.getCategoryBySlug(slug);
    return { title: category?.name ?? "Category" };
  } catch {
    return { title: "Category" };
  }
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  let category;
  try {
    category = await catalog.getCategoryBySlug(slug);
  } catch {
    notFound();
  }
  if (!category) notFound();

  const categories = await catalog.getCategories();
  // Empty category stays empty — never widen to the full catalog (that re-surfaced MVP rows).
  const cuts = await catalog.getDatacuts({ categoryId: category.id });

  return (
    <section className="page-view">
      <div className="page-intro">
        <span className="kicker">{category.name}</span>
        <h1>{category.name} data.</h1>
        <p>{category.blurb}</p>
      </div>
      <ExploreCategoryPills categories={categories}>
        <ExploreResults cuts={cuts} heading={category.name} />
      </ExploreCategoryPills>
    </section>
  );
}

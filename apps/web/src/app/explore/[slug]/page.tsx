import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExploreCategoryPills } from "@/components/explore-category-pills";
import { ExploreResults } from "@/components/explore-results";
import { catalog as mockCatalog, getCatalog } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return mockCatalog.getCategories().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const category = await catalog.getCategoryBySlug(slug);
  return { title: category?.name ?? "Category" };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const category = await catalog.getCategoryBySlug(slug);
  if (!category) notFound();

  const categories = await catalog.getCategories();
  const all = await catalog.getDatacuts({ categoryId: category.id });
  const cuts = all.length ? all : await catalog.getDatacuts();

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

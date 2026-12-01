import type { Metadata } from "next";
import { ExploreCategoryPills } from "@/components/explore-category-pills";
import { ExploreResults } from "@/components/explore-results";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Explore",
};

export default async function ExplorePage() {
  const catalog = await getCatalog();
  const categories = await catalog.getCategories();
  const cuts = await catalog.getDatacuts();

  return (
    <section className="page-view">
      <div className="page-intro">
        <span className="kicker">Marketplace categories</span>
        <h1>Explore data by industry.</h1>
        <p>
          From specialized research to real-world observations, find the right data for your next
          project.
        </p>
      </div>
      <ExploreCategoryPills categories={categories}>
        <ExploreResults cuts={cuts} heading="Datacuts" />
      </ExploreCategoryPills>
    </section>
  );
}

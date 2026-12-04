import Box from "@/components/ui/Box";
import FavoritesRail from "./favorites-rail";
import RailStack from "./rail-stack";
import CategoryExplorer from "./category-explorer";
import CatalogRail from "./catalog-rail";
import QuoteRail from "./quote-rail";
import CoachingRail from "./coaching-rail";

/**
 * The blog post's right rail. `FavoritesRail` stays pinned at the top for the
 * whole article; under it, one training card at a time, swapped in place as
 * the reader moves down the article (`RailStack`), so no card ever scrolls
 * under the pinned one.
 *
 * Design: Blog page v2 `.blog-rail`; pinned card from
 * `google-favorites-edstellar-example.html`, example 1.
 */
export default function BlogRail({ categories, featuredDomain, articleTitle }) {
  return (
    <Box as="aside" aria-label="Explore Edstellar training" className="relative h-full min-w-0">
      <RailStack pinned={<FavoritesRail articleTitle={articleTitle} />}>
        <CategoryExplorer key="explore" categories={categories} featuredDomain={featuredDomain} />
        <CatalogRail key="catalog" />
        <QuoteRail key="quote" />
        <CoachingRail key="coaching" />
      </RailStack>
    </Box>
  );
}

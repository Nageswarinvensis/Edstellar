import Image from "next/image";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import FavoritesLink from "./favorites-link";

/** Google's favorites page, opened with Edstellar already searched. */
const FAVORITES_URL = "https://www.google.com/preferences/favorites?q=edstellar.com";

/**
 * "Liked this article?" rail card: asks readers to add Edstellar to
 * their Google favorites. First card of the blog rail — pinned for the whole
 * article on desktop, top of the stacked rail after the article below `lg`
 * (see `BlogRail`). A plain link, so no third-party script loads; clicks are
 * counted in GA4 as `add_to_favorites` (`FavoritesLink`).
 *
 * The heading is fixed and one line ("Liked this article?"); the text names
 * the article (`articleTitle`, the CMS's `blog.title`): Add Edstellar on
 * Google to see more like "{title}" in Search and Discover. Trailing
 * punctuation is dropped so a question title does not end `?"`. Without a
 * title the text falls back to the generic line. Option 2 of the heading
 * options page (approved).
 *
 * Design: `google-favorites-edstellar-example.html`, example 1.
 */
export default function FavoritesRail({ articleTitle }) {
  const title = articleTitle?.trim().replace(/[\s?!.:;,]+$/, "");

  return (
    <Box as="section" aria-labelledby="rail-favorites-h" className="rounded-xl border border-ink/10 bg-paper px-4 py-3">
      <Text as="h2" id="rail-favorites-h" className="m-0 font-display text-[14px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink">
        Liked this article?
      </Text>
      <Text as="p" className="m-0 mt-1 text-[11px] leading-[1.5] text-pretty text-ink-muted max-lg:text-[13px]">
        {title ? (
          <>Add Edstellar on Google to see more like “{title}” in Search and Discover.</>
        ) : (
          <>Get our content prioritized in your Google Search and Discover feed.</>
        )}
      </Text>
      <FavoritesLink
        href={FAVORITES_URL}
        placement="blog_rail"
        title="Click here to add Edstellar to your Google favorites"
        className="mt-3 inline-flex h-8.5 items-center gap-2 rounded-full border border-ink/55 bg-white pr-3.5 pl-2.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-paper-warm"
      >
        <Image src="/images/google-g.svg" alt="" width={16} height={16} aria-hidden="true" className="size-4 flex-none" unoptimized />
        Add to favorites
      </FavoritesLink>
    </Box>
  );
}

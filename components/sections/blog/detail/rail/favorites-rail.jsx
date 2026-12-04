import Image from "next/image";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";
import FavoritesLink from "./favorites-link";

/** Google's favorites page, opened with Edstellar already searched. */
export const FAVORITES_URL = "https://www.google.com/preferences/favorites?q=edstellar.com";

/**
 * "Liked this article?" rail card: asks readers to add Edstellar to
 * their Google favorites. First card of the blog rail — pinned for the whole
 * article on desktop (see `BlogRail`). Desktop only: below `lg` the same
 * button is the sticky bottom bar (`FavoritesBar`), so the card is hidden. A plain link, so no third-party script loads; clicks are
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
export default function FavoritesRail({ articleTitle, variant = "rail" }) {
  const title = articleTitle?.trim().replace(/[\s?!.:;,]+$/, "");
  // The same card in two places: pinned in the desktop rail ("rail"), and
  // floating at the bottom of the screen below `lg` ("sticky", inside
  // `FavoritesBar`) — there as one row, heading beside the button, no text.
  const sticky = variant === "sticky";
  const headingId = sticky ? "bar-favorites-h" : "rail-favorites-h";

  return (
    <Box
      as="section"
      aria-labelledby={headingId}
      className={cn(
        "rounded-xl border border-ink/10 bg-paper px-4 py-3",
        sticky ? "flex items-center gap-3 py-2.5 pr-11 shadow-[0_12px_32px_-18px_rgba(10,22,40,0.45)]" : "max-lg:hidden",
      )}
    >
      <Text
        as="h2"
        id={headingId}
        className={cn("m-0 font-display text-[14px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink", sticky && "min-w-0 flex-1 truncate")}
      >
        Liked this article?
      </Text>
      {!sticky && (
        <Text as="p" className="m-0 mt-1 text-[11px] leading-[1.5] text-pretty text-ink-muted">
          {title ? (
            <>Add Edstellar on Google to see more like “{title}” in Search and Discover.</>
          ) : (
            <>Get our content prioritized in your Google Search and Discover feed.</>
          )}
        </Text>
      )}
      <FavoritesLink
        href={FAVORITES_URL}
        placement={sticky ? "blog_bar" : "blog_rail"}
        title="Click here to add Edstellar to your Google favorites"
        className={cn(
          "inline-flex h-8.5 items-center gap-2 rounded-full border border-ink/55 bg-white pr-3.5 pl-2.5 text-[13px] font-medium whitespace-nowrap text-ink transition-colors duration-150 hover:bg-paper-warm",
          sticky ? "flex-none" : "mt-3",
        )}
      >
        <Image src="/images/google-g.svg" alt="" width={16} height={16} aria-hidden="true" className="size-4 flex-none" unoptimized />
        Add to favorites
      </FavoritesLink>
    </Box>
  );
}

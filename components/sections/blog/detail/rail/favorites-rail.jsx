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
 * The heading is "Get more articles like this"; the body is always
 * "Add Edstellar as a preferred source on Google to see more of our articles
 * in Search and Discover."
 *
 * Design: `google-favorites-edstellar-example.html`, example 1.
 */
export default function FavoritesRail({ variant = "rail" }) {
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
      {/* Not a heading: a subscribe prompt, rendered twice (rail card and
          sticky bar), so as a heading it put the same line in the outline
          twice (audit M3). Still names the section via aria-labelledby. */}
      <Text
        as="p"
        id={headingId}
        className={cn("m-0 font-display text-[14px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink", sticky && "min-w-0 flex-1 truncate")}
      >
        Get more articles like this
      </Text>
      {!sticky && (
        <Text as="p" className="m-0 mt-1 text-[11px] leading-[1.5] text-pretty text-ink-muted">
          <>Add Edstellar as a preferred source on Google to see more of our articles in Search and Discover.</>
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

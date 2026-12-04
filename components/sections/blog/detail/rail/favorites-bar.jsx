"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import Box from "@/components/ui/Box";
import { cn } from "@/lib/utils";

const DISMISS_KEY = "edstellar-favorites-bar-dismissed";

/**
 * The blog post's "Add to favorites" bar, fixed to the bottom of the screen
 * below `lg` (tablet and phone), where the rail is not beside the article.
 * It shows the desktop rail card itself (`FavoritesRail`, variant "sticky",
 * passed as `children`), so the design is the same on every screen.
 *
 * Shows once the reader has scrolled into the article body, and slides away
 * while the site footer is on screen so it never covers the footer's last row.
 * Below `lg` it replaces the rail's favorites card, which is hidden there.
 * Dismissing it hides it for the rest of the browser session
 * (sessionStorage). Clicks count in GA4 as `add_to_favorites` with placement
 * `blog_bar`.
 */
export default function FavoritesBar({ children }) {
  const [inArticle, setInArticle] = useState(false);
  const [covered, setCovered] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    if (!("IntersectionObserver" in window)) return;

    const article = document.querySelector(".blog-content");
    const footer = document.getElementById("site-footer");

    // Visible from when the article's top passes the top of the screen.
    const articleObserver = article
      ? new IntersectionObserver(([entry]) => setInArticle(entry.boundingClientRect.top < 0), { threshold: [0, 1] })
      : null;
    articleObserver?.observe(article);

    // Hidden while the footer is in view.
    const coverObserver = new IntersectionObserver(([entry]) => setCovered(entry.isIntersecting), { threshold: 0 });
    if (footer) coverObserver.observe(footer);

    // The article observer only fires on threshold changes; a long article
    // stays "intersecting" while scrolled, so re-check its top on scroll.
    const onScroll = () => article && setInArticle(article.getBoundingClientRect().top < 0);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      articleObserver?.disconnect();
      coverObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function dismiss() {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  }

  const visible = inArticle && !covered && !dismissed;

  return (
    <Box
      role="region"
      aria-label="Add Edstellar to your Google favorites"
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-920 px-3 pb-[max(12px,env(safe-area-inset-bottom))] transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden",
        visible ? "translate-y-0" : "translate-y-[130%]",
      )}
    >
      {/* `children` is the desktop rail card itself (`FavoritesRail`,
          variant "sticky"), so both share one design. */}
      <Box className="relative mx-auto max-w-3xl">
        {children}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          title="Close"
          className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
        >
          <X size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </Box>
    </Box>
  );
}

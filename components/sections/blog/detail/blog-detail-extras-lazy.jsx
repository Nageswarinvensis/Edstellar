"use client";

import dynamic from "next/dynamic";

/**
 * The blog post's optional extras, each in its own JS chunk. Imported
 * directly from the page, all four landed in the shared blog-post bundle, so
 * every post downloaded and parsed them although the page renders each one
 * only for the posts that need it (FAQ/companies blocks, What's New, the
 * highlight block, the Games layout). Through these wrappers a post
 * downloads a chunk only when it renders that extra — the same pattern as
 * `blog-detail-enquiry-popup-lazy.jsx`.
 *
 * The first three render nothing and only attach listeners to the server-
 * rendered article after hydration, so they skip the server render
 * (`ssr: false`). The games modal renders its (hidden) modal shell, so it
 * keeps it.
 */
export const BlogDetailAccordionInteractivity = dynamic(
  () => import("@/components/sections/blog/detail/blog-detail-accordion-interactivity"),
  { ssr: false },
);

export const BlogDetailWhatsNewInteractivity = dynamic(
  () => import("@/components/sections/blog/detail/blog-detail-whats-new-interactivity"),
  { ssr: false },
);

export const BlogDetailHighlightReveal = dynamic(
  () => import("@/components/sections/blog/detail/blog-detail-highlight-reveal"),
  { ssr: false },
);

export const BlogDetailGamesModal = dynamic(
  () => import("@/components/sections/blog/detail/blog-detail-games-modal"),
);

// New-format games blogs (`.games-article` bodies). Listeners only, like the
// first three, so no server render.
export const BlogDetailGamesArticle = dynamic(
  () => import("@/components/sections/blog/detail/blog-detail-games-article"),
  { ssr: false },
);

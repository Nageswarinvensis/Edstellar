import { SITE } from "@/lib/constants";

/**
 * The web app manifest, served by Next at `/manifest.webmanifest` and linked
 * from every page's <head> (Next adds the <link rel="manifest">). It names the
 * site and gives Android, Chrome and Edge an icon for "Add to home screen",
 * tabs and bookmarks. The Apple touch icon is `app/apple-icon.png`, which Next
 * links the same way.
 *
 * The icons are the favicon's mark (three rings and the "e") drawn from the
 * logo SVG, on white: `public/icons/`. The maskable one has more padding, so
 * Android's round and squircle crops never cut into the rings.
 *
 * `display: "browser"`: a marketing site, so "Add to home screen" opens it in
 * the normal browser, not a standalone app window.
 */
export default function manifest() {
  return {
    name: `${SITE.name} — Corporate Training and Consulting`,
    short_name: SITE.name,
    description: SITE.description,
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

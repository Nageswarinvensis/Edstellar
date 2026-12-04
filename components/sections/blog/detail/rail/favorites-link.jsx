"use client";

/**
 * The "Add to favorites" link, as a client leaf only so a click can be
 * counted: it sends the GA4 event `add_to_favorites` with where it was
 * clicked (`placement`) and on which page (`page_path`). `gtag` exists only
 * on production (see `google-analytics.jsx`); elsewhere, or with analytics
 * blocked, the click simply opens the link. `beacon` lets the event go out
 * while the new tab opens.
 *
 * Google cannot tell us who actually adds Edstellar — this counts clicks.
 */
export default function FavoritesLink({ href, placement, className, title, children }) {
  function track() {
    window.gtag?.("event", "add_to_favorites", {
      placement,
      page_path: window.location.pathname,
      transport_type: "beacon",
    });
  }

  return (
    <a href={href} target="_blank" rel="nofollow noopener noreferrer" title={title} onClick={track} className={className}>
      {children}
    </a>
  );
}

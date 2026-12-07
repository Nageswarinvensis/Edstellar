import Script from "next/script";

const GA_ID = "G-PFNYPCPWH6";

/**
 * Google Analytics 4 (gtag.js), on every page. The config snippet is
 * Edstellar's own (with its two `developer_id` flags); `gtag.js` is the loader
 * it needs to send anything. Both load `lazyOnload` — after the page's `load`
 * event, in idle time — rather than `afterInteractive`: gtag.js was the
 * largest single source of main-thread blocking on the blog pages (250–500 ms
 * of Lighthouse's Total Blocking Time, Dec 2026), and `afterInteractive` also
 * preloaded it in `<head>`, competing with the page's own CSS and fonts.
 * Nothing else on the site calls `gtag()`, so nothing runs before it exists.
 *
 * Production only (`VERCEL_ENV=production`, the same switch as robots.txt):
 * preview, development and local builds send no analytics.
 */
export default function GoogleAnalytics() {
  if (process.env.VERCEL_ENV !== "production") return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
      <Script id="google-analytics" strategy="lazyOnload">
        {`window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('set', 'developer_id.dZGVlNj', true);gtag('set', 'developer_id.dYWYxNW', true);gtag('js', new Date());gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}

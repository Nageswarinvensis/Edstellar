import Script from "next/script";

const GA_ID = "G-PFNYPCPWH6";

/**
 * Google Analytics 4 (gtag.js), on every page: the standard config snippet
 * and `gtag.js`, the loader it needs to send anything. (The old WordPress
 * snippet's two `gtag('set', 'developer_id…')` lines, Google Site Kit's
 * plugin tags, were dropped: they change nothing GA collects.)
 *
 * Both load `afterInteractive`, right after hydration, so short visits and
 * quick bounces are counted. `lazyOnload` (Dec 7, commit 952ce63) waited for
 * the page's `load` event and idle time and under-counted them; it saved
 * 250–500 ms of Lighthouse Total Blocking Time on the blog pages, a cost now
 * accepted (decided Dec 16) for accurate analytics.
 * Nothing else on the site calls `gtag()`, so nothing runs before it exists.
 *
 * Production only (`VERCEL_ENV=production`, the same switch as robots.txt):
 * preview, development and local builds send no analytics.
 */
export default function GoogleAnalytics() {
  if (process.env.VERCEL_ENV !== "production") return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}

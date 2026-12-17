import { NextResponse } from "next/server";

import { COURSE_FALLBACKS } from "@/content/courses";
import { DOMAINS } from "@/content/domains";

/**
 * CMS Redirect Middleware
 *
 * Intercepts every page request before Next.js renders anything, hits the
 * same CMS endpoint the page renderer would use, and — if the CMS returns a
 * 3xx — issues a 301 redirect via NextResponse.redirect().
 *
 * The CMS signals a retired slug by responding with:
 *   HTTP 301 Moved Permanently
 *   Location: /api/v2/site-pages/destination-slug
 *
 * WHY MIDDLEWARE (not Server Components):
 *   permanentRedirect() inside a Server Component is caught by the nearest
 *   Suspense boundary before Next.js converts it to a 3xx, so the page
 *   renders 200. Middleware runs before React, so NextResponse.redirect()
 *   always fires correctly.
 *
 * WHY redirect:"follow" (not "manual"):
 *   Edge runtime (the default middleware runtime, used by both Vercel and
 *   self-hosted Next.js) returns an opaque response (type="opaqueredirect",
 *   status=0) for redirect:"manual" fetches — the status code and Location
 *   header are both unreadable. Using redirect:"follow" (the default) lets
 *   the fetch resolve the redirect normally; response.redirected tells us it
 *   happened, and response.url gives the final CMS URL, which we reverse-map
 *   back to the site path. All CMS slug redirects are permanent, so we always
 *   emit 301 — correct for SEO (passes link equity to the new URL).
 *
 * Cannot import lib/api/client.js or lib/api/endpoints.js — both carry
 * `import "server-only"`, incompatible with the middleware runtime.
 */

// NEXT_PUBLIC_* variables are inlined at build time and available in the edge
// runtime on all hosts (Vercel and self-hosted). Plain CMS_API_URL is
// server-only and is not inlined into the middleware bundle, so it always
// falls back to localhost. NEXT_PUBLIC_CMS_API_URL must be set to the same
// value as CMS_API_URL in the build environment. lib/api/client.js continues
// to use CMS_API_URL — this variable is only read here.
const CMS_BASE = process.env.NEXT_PUBLIC_CMS_API_URL ?? "http://localhost:8000";

/**
 * Maps an incoming pathname to the CMS API URL that owns that slug.
 * Mirrors lib/api/endpoints.js so the middleware hits the same endpoint
 * the page renderer would use.
 */
function getCmsUrl(pathname) {
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  if (!slug) return null;

  if (slug.startsWith("blog/author/")) {
    return `${CMS_BASE}/api/v2/blog/authors/${encodeURIComponent(slug.slice("blog/author/".length))}`;
  }
  if (slug.startsWith("blog/category/")) {
    return `${CMS_BASE}/api/v2/blog/categories/${encodeURIComponent(slug.slice("blog/category/".length))}`;
  }
  if (slug.startsWith("blog/")) {
    return `${CMS_BASE}/api/v2/blog/${encodeURIComponent(slug.slice("blog/".length))}`;
  }
  if (slug.startsWith("trainer/")) {
    return `${CMS_BASE}/api/v2/trainer/${encodeURIComponent(slug.slice("trainer/".length))}`;
  }

  // Corporate training is NOT a site page — probe the real endpoints so
  // retired domain/course slugs are caught by the redirect mechanism.
  // - /corporate-training/{domain}         → /api/v2/domains/{domain}
  // - /corporate-training/{domain}/{course} → /api/v2/pages/{domain}/{course}
  // The listing page itself has no redirect target, so skip it.
  if (slug === "corporate-training") return null;
  if (slug.startsWith("corporate-training/")) {
    const rest = slug.slice("corporate-training/".length);
    const parts = rest.split("/");
    if (parts.length === 1) {
      return `${CMS_BASE}/api/v2/domains/${encodeURIComponent(parts[0])}`;
    }
    if (parts.length === 2) {
      return `${CMS_BASE}/api/v2/pages/${encodeURIComponent(parts[0])}/${encodeURIComponent(parts[1])}`;
    }
    return null; // 4+ segments don't exist
  }

  // The blog index is a listing, not a redirectable slug (individual posts are
  // caught by the `blog/` branch above); skip its always-404 site-pages probe.
  if (slug === "blog") return null;

  // Consulting pillars, resources, and all other flat/nested site pages —
  // preserving nested path segments.
  return `${CMS_BASE}/api/v2/site-pages/${slug.split("/").map(encodeURIComponent).join("/")}`;
}

/**
 * Reverse-maps a final CMS API URL (after following redirects) back to the
 * site pathname. The CMS Location header is an absolute or root-relative API
 * URL; stripping the API prefix gives the site slug.
 * Returns null if the URL is not a recognised CMS API path.
 */
function sitePathFromCmsUrl(finalUrl) {
  let path;
  try {
    path = new URL(finalUrl).pathname;
  } catch {
    return null;
  }

  if (path.startsWith("/api/v2/blog/authors/")) {
    return `/blog/author/${path.slice("/api/v2/blog/authors/".length)}`;
  }
  if (path.startsWith("/api/v2/blog/categories/")) {
    return `/blog/category/${path.slice("/api/v2/blog/categories/".length)}`;
  }
  if (path.startsWith("/api/v2/blog/")) {
    return `/blog/${path.slice("/api/v2/blog/".length)}`;
  }
  if (path.startsWith("/api/v2/trainer/")) {
    return `/trainer/${path.slice("/api/v2/trainer/".length)}`;
  }
  if (path.startsWith("/api/v2/domains/")) {
    return `/corporate-training/${path.slice("/api/v2/domains/".length)}`;
  }
  if (path.startsWith("/api/v2/pages/")) {
    return `/corporate-training/${path.slice("/api/v2/pages/".length)}`;
  }
  if (path.startsWith("/api/v2/site-pages/")) {
    return `/${path.slice("/api/v2/site-pages/".length)}`;
  }
  return null;
}

/**
 * Pages that 404 here, before any page cache, when the CMS answers 404:
 * course pages and blog posts. A page's own cache cannot be trusted to: an
 * ISR page keeps serving its last good render until a re-render succeeds,
 * and a `notFound()` render is cached for good — so a course deactivated in
 * the CMS would stay live, and one re-published after that would stay a
 * 404. Answering here makes both take effect on the next request.
 *
 * Courses written only in local content (`COURSE_FALLBACKS` with a `name`)
 * are not in the CMS and are left to the page. Domain pages are included
 * (the route is ISR since Nov 2026) except slugs in the local `DOMAINS`
 * registry, which can render from local content or map to a different CMS
 * slug — those are left to the page. `/corporate-training/{slug}` also serves
 * industry and vendor slugs, which the CMS's domain endpoint does not know;
 * none exist yet (both registries are empty, and the route has no template
 * for them) — exempt them here when they do.
 */
function cmsMissingIs404(pathname) {
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  const course = slug.match(/^corporate-training\/([^/]+\/[^/]+)$/);
  if (course) return !COURSE_FALLBACKS[course[1]]?.name;
  const domain = slug.match(/^corporate-training\/([^/]+)$/);
  if (domain) return !DOMAINS[domain[1]];
  return /^blog\/(?!author\/|category\/)[^/]+$/.test(slug);
}

/** Blog listings. Their page number is never a query string: the index puts
 * pages 2+ at `/blog/page/{n}` (TASTE.md §2.5); category pages render every
 * post into one URL, and so do author pages. */
const BLOG_LISTING = /^\/blog(\/(author|category)\/[^/]+)?\/?$/;

/** A blog index listing page, `/blog/page/{n}`. Captures the raw page
 * segment. */
const BLOG_LISTING_PAGE = /^\/blog\/page\/([^/]+)\/?$/;

/** Rewrites to the site's 404 page with a real 404 status — the target
 * matches no route. */
function notFoundResponse(request) {
  return withNoindexOnPreview(
    NextResponse.rewrite(new URL("/__not-found", request.url), { status: 404 })
  );
}

/**
 * Guards a listing page URL before the page cache can answer: `/page/1` 301s
 * to the listing, a non-number 404s, and so does a page past the CMS's
 * `last_page`. Checked here, not only in the page, because a `notFound()`
 * render under ISR is cached for good — `/blog/page/38` hit once today
 * would stay a 404 after the blog grew into it.
 */
async function guardListingPage(request, rawPage) {
  const listingPath = "/blog";

  if (!/^[1-9]\d*$/.test(rawPage)) return notFoundResponse(request);
  if (rawPage === "1") {
    return withNoindexOnPreview(
      NextResponse.redirect(new URL(listingPath, request.url), { status: 301 })
    );
  }

  const cmsUrl = `${CMS_BASE}/api/v2/blog?page=${rawPage}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CMS_TIMEOUT_MS);

  try {
    const res = await fetch(cmsUrl, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });

    if (res.status === 404) return notFoundResponse(request);
    if (!res.ok) return withNoindexOnPreview(NextResponse.next());

    const payload = await res.json();
    const pagination = payload?.blogs?.pagination;
    if (pagination && Number(rawPage) > pagination.last_page) {
      return notFoundResponse(request);
    }
  } catch {
    // CMS unreachable or slower than CMS_TIMEOUT_MS — fail open; the page
    // has its own guard.
  } finally {
    clearTimeout(timer);
  }
  return withNoindexOnPreview(NextResponse.next());
}

/** Adds X-Robots-Tag: noindex to the response on non-production deployments so
 * Vercel preview URLs are never indexed even if robots.txt is bypassed. */
function withNoindexOnPreview(response) {
  if (process.env.VERCEL_ENV !== "production") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

/** How long the CMS's answer about a path is trusted before asking again —
 * the same window as the pages' ISR `revalidate = 300`. */
const VERDICT_TTL_MS = 5 * 60 * 1000;

/** Most paths remembered per server process. The oldest goes first, so the
 * cache cannot grow without bound. */
const VERDICT_CACHE_MAX = 5000;

/** A CMS lookup slower than this fails open, so a slow CMS cannot stall
 * every page behind it. */
const CMS_TIMEOUT_MS = 3000;

/** pathname → { verdict, expiresAt }. Per process; not shared between PM2
 * instances, which is fine — each asks the CMS at most once per path per
 * TTL. */
const verdicts = new Map();

function rememberedVerdict(pathname) {
  const entry = verdicts.get(pathname);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    verdicts.delete(pathname);
    return null;
  }
  return entry.verdict;
}

function remember(pathname, verdict) {
  if (verdicts.size >= VERDICT_CACHE_MAX) {
    verdicts.delete(verdicts.keys().next().value);
  }
  verdicts.set(pathname, { verdict, expiresAt: Date.now() + VERDICT_TTL_MS });
}

/**
 * Asks the CMS what it knows about a path and reduces the answer to a
 * verdict: { kind: "pass" | "gone" | "missing" } or
 * { kind: "redirect", sitePath }. Returns null when the CMS could not
 * answer (5xx, timeout, network error) — never remembered, fails open.
 *
 * Only the status and final URL are needed, so the body is cancelled
 * rather than downloaded.
 */
async function lookUpCms(cmsUrl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CMS_TIMEOUT_MS);

  try {
    // Default redirect:"follow" works in both edge and Node.js runtimes.
    // redirect:"manual" returns an opaque response (status=0) in edge runtime,
    // making it impossible to read the status or Location header.
    const res = await fetch(cmsUrl, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    await res.body?.cancel();

    // 410 is never followed; read it directly.
    if (res.status === 410) return { kind: "gone" };

    // Next.js edge runtime never sets res.redirected even when a redirect was
    // followed; compare the final URL against the requested one instead.
    const followed = new URL(res.url).href !== new URL(cmsUrl).href;
    if (followed) {
      const sitePath = sitePathFromCmsUrl(res.url);
      return sitePath ? { kind: "redirect", sitePath } : { kind: "pass" };
    }

    if (res.status === 404) return { kind: "missing" };
    if (res.ok) return { kind: "pass" };
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Turns a verdict into the response. A null verdict fails open. */
function respondTo(verdict, request, pathname, search) {
  if (verdict?.kind === "gone") {
    // Rewrite to the branded /gone page while preserving the 410 status so
    // crawlers de-index the URL.
    return withNoindexOnPreview(
      NextResponse.rewrite(new URL("/gone", request.url), { status: 410 })
    );
  }

  if (verdict?.kind === "redirect") {
    const dest = new URL(verdict.sitePath, request.url);
    dest.search = search; // preserve query string
    return withNoindexOnPreview(NextResponse.redirect(dest, { status: 301 }));
  }

  // Gone from the CMS (and not redirected) — a real 404 now, whatever the
  // page cache holds. Checked only for a direct 404: a redirect's target
  // can itself answer 404 and must still redirect.
  if (verdict?.kind === "missing" && cmsMissingIs404(pathname)) {
    return notFoundResponse(request);
  }

  return withNoindexOnPreview(NextResponse.next());
}

export async function middleware(request) {
  const { pathname, search } = request.nextUrl;

  // A stray `?page=` on a blog listing (an old link, a stale bookmark) goes
  // to the canonical URL: `/blog/page/{n}` on the index, which has page
  // URLs, the bare listing otherwise (categories, authors). Done here, not in the page,
  // because reading `searchParams` in a page makes it render on every
  // request instead of ISR.
  const pageParam = request.nextUrl.searchParams.get("page");
  if (pageParam !== null && (BLOG_LISTING.test(pathname) || BLOG_LISTING_PAGE.test(pathname))) {
    const clean = request.nextUrl.clone();
    clean.searchParams.delete("page");
    const listing = pathname.replace(/\/page\/[^/]+\/?$/, "").replace(/\/$/, "") || "/blog";
    const hasPageUrls = listing === "/blog";
    clean.pathname =
      hasPageUrls && /^[1-9]\d*$/.test(pageParam) && pageParam !== "1"
        ? `${listing}/page/${pageParam}`
        : listing;
    return withNoindexOnPreview(NextResponse.redirect(clean, { status: 301 }));
  }

  const listingPage = pathname.match(BLOG_LISTING_PAGE);
  if (listingPage) {
    return guardListingPage(request, listingPage[1]);
  }

  // Skip Next.js internals, static assets (including the platform pages'
  // `public/*.html` and the `/manifest.webmanifest` from `app/manifest.js`),
  // and API routes — none of them has a CMS record.
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    /\.(ico|png|jpg|jpeg|svg|webp|avif|gif|css|js|woff2?|ttf|otf|map|html|txt|xml|pdf|webmanifest)$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const cmsUrl = getCmsUrl(pathname);
  if (!cmsUrl) return withNoindexOnPreview(NextResponse.next());

  let verdict = rememberedVerdict(pathname);
  if (verdict === null) {
    verdict = await lookUpCms(cmsUrl);
    if (verdict !== null) remember(pathname, verdict);
  }

  return respondTo(verdict, request, pathname, search);
}

export const config = {
  matcher: [
    {
      source:
        "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|llms\\.txt|sitemap\\.xml).*)",
      // Router prefetches skip the middleware entirely. A prefetch only warms
      // the client router for an on-screen link; asking the CMS for each one
      // is what turned one crawler into ~2,000 CMS calls a minute on 1 Dec
      // 2026. Full loads and real navigations (RSC without the prefetch
      // header) are still checked. This has to be done here, not with a
      // header check inside `middleware()`: Next 15 deletes the RSC and
      // `Next-Router-Prefetch` headers from the request middleware sees
      // (next/dist/server/web/adapter.js), so such a check never matches.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};

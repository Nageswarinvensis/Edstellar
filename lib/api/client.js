import "server-only";

/**
 * The only `fetch` in this codebase.
 *
 * Every network call the site makes goes through `apiGet` (content reads) or
 * `apiPostForm` (lead delivery). That is the point: one place decides caching,
 * one place decides what a 404 means, and one place decides what gets logged.
 * `lib/content/*` and `lib/leads/*` call this; nothing else does, and no
 * component ever does.
 *
 * `import "server-only"` makes that structural rather than aspirational — if
 * a Client Component ever imports this module, directly or through a chain,
 * the build fails with a real error instead of leaking an API base URL into
 * the browser bundle.
 */

/** Thrown for any non-OK response that is not a 404. */
export class ApiError extends Error {
  constructor(url, status, detail) {
    // The URL is included but never the response body: upstream payloads can
    // carry lead data, and this message may reach a log (TASTE.md §7.1).
    super(
      `API request failed: ${status}${detail ? ` (${detail})` : ""} ${redactUrl(url)}`,
    );
    this.name = "ApiError";
    this.status = status;
    // The upstream's own short reason, e.g. Zoho's "Invalid email address".
    this.detail = detail;
  }
}

/** Strip query strings — they are the only part of a URL likely to carry PII. */
function redactUrl(url) {
  const queryStart = url.indexOf("?");
  return queryStart === -1 ? url : `${url.slice(0, queryStart)}?…`;
}

/** Retries for a 429 before giving up — a build fans out many concurrent
 * requests to the same upstream, so a rate limit here is expected, not
 * exceptional. */
const MAX_RATE_LIMIT_RETRIES = 6;

/** Retries for a 503 during a CMS deploy. Laravel's maintenance mode answers
 * 503 with Retry-After: 5 for the length of the deploy (30–60 s measured).
 * 12 retries at 5 s each covers 60 s, clearing every deploy window recorded.
 * Only 503 gets this budget — a real 500 from the CMS is a bug and surfaces
 * immediately. */
const MAX_MAINTENANCE_RETRIES = 12;
const RETRY_BASE_DELAY_MS = 500;
const RETRY_MAX_DELAY_MS = 15_000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Paces every outgoing request to at least `MIN_DISPATCH_INTERVAL_MS` apart.
 *
 * Retrying a 429 does not help when the 429 comes from a requests-per-window
 * quota rather than a concurrent-connections limit — a blog build with
 * hundreds of pages otherwise fires requests as fast as each static-
 * generation worker can go, against a public unauthenticated API with no
 * quota of its own to spend. Limiting concurrency alone still let the
 * cumulative rate exceed that quota; this is what actually keeps the rate
 * down. `dispatchChain` serializes the wait itself so concurrent callers
 * queue for a turn rather than all computing the same wait and firing
 * together.
 */
const MIN_DISPATCH_INTERVAL_MS = 300;
let dispatchChain = Promise.resolve();
let lastDispatchAt = 0;

function throttleDispatch() {
  const turn = dispatchChain.then(async () => {
    const wait = lastDispatchAt + MIN_DISPATCH_INTERVAL_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastDispatchAt = Date.now();
  });
  dispatchChain = turn;
  return turn;
}

// In `next dev`, Next caches fetches to disk by their `revalidate` TTL just as
// it does in production, so a CMS edit does not show up locally until the TTL
// (five minutes for CMS pages) expires — the only escape being to wipe `.next`,
// which also deletes the self-hosted next/font files. During development we
// therefore bypass the Data Cache entirely so every reload reflects the CMS.
// Production builds and ISR are unaffected: this branch never runs there.
const DEV = process.env.NODE_ENV === "development";

/** Retries for a network failure (connect timeout, reset) before giving up.
 * Backs off 1, 2, 4, 8, 16 s, so a CMS or DNS outage of about half a minute
 * (seen during builds: EAI_AGAIN, EHOSTUNREACH, connect timeouts) is ridden
 * out instead of failing the whole build. */
const MAX_NETWORK_RETRIES = 5;

async function fetchWithRetries(url, revalidate) {
  let res;
  let networkFailures = 0;
  for (let attempt = 0; ; attempt += 1) {
    await throttleDispatch();
    try {
      res = await fetch(
        url,
        DEV ? { cache: "no-store" } : { next: { revalidate } },
      );
    } catch (error) {
      networkFailures += 1;
      if (networkFailures > MAX_NETWORK_RETRIES) throw error;
      console.warn(
        `API network error (${error.cause?.code ?? error.message}), retry ${networkFailures}/${MAX_NETWORK_RETRIES}: ${redactUrl(url)}`,
      );
      await sleep(1000 * 2 ** (networkFailures - 1));
      continue;
    }

    // 429 = upstream rate limit. 503 = the CMS is mid-deploy: Laravel's
    // maintenance mode answers 503 with Retry-After: 5 for the length of the
    // deploy, and the right response is to wait rather than fail the page.
    const RETRYABLE = new Set([429, 503]);
    const maxRetries =
      res.status === 503 ? MAX_MAINTENANCE_RETRIES : MAX_RATE_LIMIT_RETRIES;

    if (!RETRYABLE.has(res.status) || attempt >= maxRetries) break;

    const retryAfter = Number(res.headers.get("retry-after"));
    const delay = Number.isFinite(retryAfter)
      ? retryAfter * 1000
      : Math.min(
          RETRY_BASE_DELAY_MS * 2 ** attempt * (1 + Math.random()),
          RETRY_MAX_DELAY_MS,
        );
    if (res.status === 503) {
      console.warn(
        `CMS maintenance mode (503), retry ${attempt + 1}/${maxRetries} in ${Math.round(delay / 1000)}s: ${redactUrl(url)}`,
      );
    }
    await sleep(delay);
  }
  return res;
}

/**
 * Static generation fans out one call to `apiGet(url, …)` per page — e.g.
 * every blog post page independently re-requests the same bulk blog listing.
 * React's `cache()` cannot help here: it dedupes calls within one page's
 * render, not across the many separate page renders a build fires
 * concurrently. Without this, that fan-out is exactly what was tripping the
 * upstream rate limit even after retries/throttling were added. Keyed by
 * URL and cleared once the request settles, so a later call (e.g. after an
 * ISR revalidation window) still goes through Next's own Data Cache/fetch
 * rather than being pinned to a stale in-flight entry forever.
 */
const inFlightRequests = new Map();

/**
 * GET JSON with an explicit cache directive.
 *
 * @param {string} url
 * @param {object} options
 * @param {number|false} options.revalidate  Seconds, or `false` to cache
 *   indefinitely (prerender once, never revalidate — i.e. SSG). Required —
 *   never left to chance (TASTE.md §5.2).
 * @param {boolean} [options.nullOn404=true]  404 → `null` rather than a throw,
 *   so a missing record stays the caller's decision (TASTE.md §5.2). Set false
 *   when a 404 genuinely means the integration is broken.
 * @returns {Promise<object|null>}
 */
export function apiGet(url, { revalidate, nullOn404 = true }) {
  if (revalidate !== false && typeof revalidate !== "number") {
    throw new Error(
      `apiGet requires an explicit revalidate for ${redactUrl(url)}`,
    );
  }

  const inFlight = inFlightRequests.get(url);
  if (inFlight) return inFlight;

  const request = fetchWithRetries(url, revalidate)
    .then(async (res) => {
      if (res.status === 404 && nullOn404) return null;
      if (!res.ok) throw new ApiError(url, res.status);

      // The dev CMS intermittently answers 200 with an empty or truncated
      // body under build-time fan-out. Handing that straight to `res.json()`
      // throws an anonymous "Unexpected end of JSON input" that fails the
      // whole build with no clue which URL produced it. Read the text first so
      // a bad body can name itself, treat a genuinely empty body as a missing
      // record (same decision as a 404 — the caller owns what that means),
      // and surface malformed-but-non-empty JSON as a real, URL-tagged error.
      const body = await res.text();
      if (!body.trim()) {
        if (nullOn404) return null;
        throw new ApiError(url, res.status);
      }
      try {
        return JSON.parse(body);
      } catch {
        throw new ApiError(url, res.status, "invalid JSON");
      }
    })
    .finally(() => inFlightRequests.delete(url));

  inFlightRequests.set(url, request);
  return request;
}

/**
 * POST form fields to a third-party form endpoint — lead delivery
 * (`lib/leads/`). One attempt and no retries: a retried POST can file the
 * same lead twice, and the visitor is waiting on the answer. Never cached.
 *
 * Form-capture endpoints such as Zoho Forms answer a successful submission
 * with a redirect to their "thank you" URL, so `redirect: "manual"` stops
 * there and any 2xx or 3xx counts as accepted. Anything else throws an
 * `ApiError`, which never carries the body itself — only what `errorDetail`
 * (optional) extracts from it, which the caller must keep free of submitted
 * values.
 *
 * @param {string} url
 * @param {Record<string, string>} fields
 * @param {object} [options]
 * @param {(body: string) => string} [options.errorDetail]
 * @param {Record<string, string>} [options.headers]  Extra request headers.
 * @returns {Promise<void>}
 */
export async function apiPostForm(url, fields, { errorDetail, headers } = {}) {
  const body = new FormData();
  // An array is one field sent several times — a multi-select's choices, or
  // several files on one upload field.
  for (const [key, value] of Object.entries(fields)) {
    for (const item of Array.isArray(value) ? value : [value]) body.append(key, item ?? "");
  }

  const res = await fetch(url, {
    method: "POST",
    body,
    headers,
    redirect: "manual",
    cache: "no-store",
  });

  if (res.status >= 400) {
    const detail = errorDetail ? errorDetail(await res.text().catch(() => "")) : undefined;
    throw new ApiError(url, res.status, detail);
  }
}

/**
 * POST a JSON body to our own lead API (`lib/leads/website-api.js`). Like
 * `apiPostForm`: one attempt, never cached, and an `ApiError` without the
 * response body on any non-2xx. A timeout bounds the wait, because the
 * visitor's form is waiting on it.
 *
 * @param {string} url
 * @param {object} data
 * @param {object} [options]
 * @param {Record<string, string>} [options.headers]  Extra request headers.
 * @param {number} [options.timeoutMs]
 * @returns {Promise<void>}
 */
export async function apiPostJson(url, data, { headers, timeoutMs = 10_000 } = {}) {
  const res = await fetch(url, {
    method: "POST",
    body: JSON.stringify(data),
    headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) throw new ApiError(url, res.status);
}

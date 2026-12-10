import { cache } from "react";

import { apiGet } from "@/lib/api/client";
import { endpoints, REVALIDATE } from "@/lib/api/endpoints";
import { deepMerge } from "@/lib/content/shape/deep-merge";
import { withBrochureActions, withBrochureFooter } from "@/lib/content/shape/brochure";
import { withBreadcrumbTitles } from "@/lib/content/shape/breadcrumbs";
import { DOMAINS } from "@/content/domains";
import { BREADCRUMB_PREFIX, DOMAIN_DEFAULTS } from "@/content/domains/default";

/**
 * Domain reads. A domain is a training category — `artificial-intelligence`,
 * and the level courses are created under.
 *
 * Every read is wrapped in `cache()` so `generateMetadata` and the page body
 * share one read per request instead of doing the work twice (TASTE.md §5.2).
 * A missing record returns `null`; calling `notFound()` is the page's decision.
 */

/**
 * Shape a CMS page response into the domain view model, deep-merged over
 * whatever local content already exists for this slug (same layering as
 * `toCourse` in `lib/content/courses.js`: the CMS wins on every field it
 * actually sends, local content covers what it does not).
 */
// Some CMS component slugs don't match the view-model keys the templates read
// (e.g. `topics` → `topicsData`). Normalize them so each CMS config merges onto
// the right default instead of sitting beside it under an unread key.
const COMPONENT_KEY = {
  topics: "topicsData",
  bundles: "bundlesData",
  exploreCategories: "exploreCategoriesData",
  courses: "coursesData",
};

/** A component's data: its `config`, plus `dynamic_data` for dynamic
 * components — the CMS puts the live lists there. An object (`courses`:
 * `courses`, `sub_categories`, `bundles`; `config` an empty array) merges
 * over the config; a list (`trainers`: the real trainer records) stays under
 * its own `dynamic_data` key beside the section copy, as on course pages —
 * spreading an array would scatter it into `"0"`, `"1"`… keys. */
function componentData({ config, is_dynamic, dynamic_data }) {
  if (!is_dynamic || !dynamic_data) return config;
  const base = config && !Array.isArray(config) ? config : {};
  return Array.isArray(dynamic_data) ? { ...base, dynamic_data } : { ...base, ...dynamic_data };
}

/** The hero buttons' hover titles, named after the domain ("Agile"). The CMS
 * sends the buttons without titles; matched by where each one points. */
function withHeroTitles(actions, name) {
  if (!actions || !name) return actions;
  return actions.map((action) => {
    if (action.title) return action;
    if (action.href === "#by-topic") return { ...action, title: `Browse all ${name} training programs` };
    if (action.href === "#apply") return { ...action, title: `Click here to ask a question about ${name} training` };
    return action;
  });
}

function toDomain(payload, local, slug) {
  const { domain, components } = payload;

  const fromCms = Object.fromEntries(
    components.map((component) => [
      COMPONENT_KEY[component.component_slug] ?? component.component_slug,
      componentData(component),
    ]),
  );

  const merged = deepMerge(deepMerge(DOMAIN_DEFAULTS, local ?? {}), fromCms);

  // The PDF behind the hero's and sticky footer's brochure buttons.
  const brochure = domain.meta?.brochure || null;

  return {
    // The route slug, not `domain.slug` — the CMS's own domain record uses a
    // short code (e.g. "ai") that can differ from the route slug this page
    // actually lives at (see `cmsSlug` below). Anything downstream building
    // a self-link off this view-model needs the real route.
    slug,
    name: domain.name,
    banner_image: domain.banner_image ?? null,
    meta: domain.meta ?? null,
    ...merged,
    // The `BrochureGate` drawer's PDF — every brochure button points here.
    brochure,
    hero: {
      ...merged.hero,
      // The hero image is named after the page, like a course's
      // ("Agile Corporate Training"); its title follows the alt.
      media: merged.hero?.media && { ...merged.hero.media, alt: `${domain.name} Corporate Training` },
      actions: withHeroTitles(withBrochureActions(merged.hero?.actions, brochure, domain.name), domain.name),
    },
    stickyFooter: withBrochureFooter(merged.stickyFooter, brochure, domain.name),
    // A local file spreads `[...BREADCRUMB_PREFIX, { label }]` itself, but a
    // CMS-only domain has no local file and the CMS doesn't send breadcrumbs.
    // Synthesize the standard trail so the hero shows
    // Edstellar / Corporate Training / {domain} instead of falling back to the
    // path-derived trail, which drops the middle "Corporate Training" crumb.
    breadcrumbs: withBreadcrumbTitles(
      Array.isArray(merged.breadcrumbs) && merged.breadcrumbs.length
        ? merged.breadcrumbs
        : [...BREADCRUMB_PREFIX, { label: domain.name }],
    ),
  };
}

/**
 * **The CMS is tried first, local content (`content/domains/`) is the
 * fallback — not the other way round.** `GET /api/v2/domains/{cmsSlug}` is
 * its own endpoint (`endpoints.domainPage`), not the generic `cmsPage` used
 * for consulting pages — its status vocabulary is `active`, not `published`.
 * A network failure while checking the CMS must not take down every
 * `/corporate-training/*` page on the site, so it is swallowed and treated
 * the same as "the CMS has nothing for this slug" rather than surfaced.
 */
export const getDomain = cache(async (slug) => {
  const local = DOMAINS[slug] ?? null;

  // The CMS's own domain slug is not guaranteed to match the route slug
  // (e.g. `ai` vs `artificial-intelligence`) — `cmsSlug` on the local entry
  // is what bridges that, defaulting to the route slug when the two agree.
  const cmsSlug = local?.cmsSlug ?? slug;

  const payload = await apiGet(endpoints.domainPage(cmsSlug), {
    revalidate: REVALIDATE.domain,
  }).catch(() => null);

  if (payload?.domain && (!payload.domain.status || payload.domain.status === "active")) {
    return toDomain(payload, local, slug);
  }

  if (!local) return null;
  const data = deepMerge(DOMAIN_DEFAULTS, local);
  return {
    ...data,
    breadcrumbs:
      Array.isArray(data.breadcrumbs) && data.breadcrumbs.length
        ? data.breadcrumbs
        : [...BREADCRUMB_PREFIX, { label: local.name }],
  };
});

export const getDomainSlugs = cache(async () => Object.keys(DOMAINS));

export const getDomains = cache(async () => Object.values(DOMAINS));

import { cache } from "react";

import { apiGet } from "@/lib/api/client";
import { endpoints, REVALIDATE } from "@/lib/api/endpoints";
import { deepMerge } from "@/lib/content/shape/deep-merge";
import { COURSES_BY_DOMAIN, COURSE_FALLBACKS } from "@/content/courses";
import { COURSE_DEFAULTS } from "@/content/courses/defaults";
import { withBrochureActions, withBrochureFooter } from "@/lib/content/shape/brochure";
import { withBreadcrumbTitles } from "@/lib/content/shape/breadcrumbs";

/**
 * Course reads.
 *
 * Content comes from the CMS through `lib/api/client.js` — the only `fetch` in
 * the codebase. This module's job is to turn that response into a view model
 * with stable, consistent keys, so no template ever sees a CMS field name
 * (TASTE.md §5.2).
 */

/**
 * Shape a CMS page response into the course view model.
 *
 * **There is no key translation here, by design.** The CMS component slug is
 * the view-model key and the CMS field name is the field name components read —
 * `heading_parts` stays `heading_parts` all the way to the JSX. One convention
 * end to end means no mapping table to keep in sync, and a section that breaks
 * can be traced by grepping the CMS field name itself.
 *
 * The trade this accepts: renaming a field in the CMS now ripples out to every
 * component that reads it, instead of being absorbed by one line in a map.
 *
 * `page_components[].config` is already fully-resolved render data (see the
 * backend's PageController), so no per-component shaping is needed.
 */
/**
 * Strips the parts of a CMS `about` component that are fixed regardless of
 * what the CMS sends: the section photo, the closing chip row, and the
 * delivery-logistics banner (nested under `inclusions`, a sibling of the
 * `columns` array rather than a field on one of its entries, specifically
 * so it survives array-replace semantics once this stripping — belt and
 * suspenders — is in place). See `toCourse`'s call site for why.
 */
/**
 * Convert the CMS's `learning_journey` shape into the `method` shape the
 * `Curriculum` component reads. Called in `toCourse` when the CMS sends
 * `curriculum.learning_journey` — the result is merged as `curriculum.method`
 * so the rest of the pipeline never sees the CMS key.
 *
 * Mapping:
 *   steps[].title          → steps[].label
 *   steps[].description    → steps[].parts[0].text
 *   distribution[].label   → split[].label  (lowercased → split[].phase_key)
 *   distribution[].percentage → split[].percent
 *   highlight              → note  (plain string; <b> tags supported)
 *   delivered_as.items[].label → formats[]
 *   delivery_note          → summary_note
 */
function shapeLearningJourney(lj) {
  if (!lj) return null;

  const method = {};

  if (lj.steps?.length) {
    method.steps = lj.steps.map((step) => ({
      id: step.id,
      label: step.title,
      parts: [{ text: step.description }],
    }));
  }

  if (lj.distribution?.length) {
    // Use steps[i].id as phase_key (guaranteed to match the hardcoded color
    // maps) and steps[i].title as the display label, so typos in the
    // distribution labels don't break colors or legend text.
    method.split = lj.distribution.map((d, i) => ({
      phase_key: lj.steps?.[i]?.id ?? d.label.toLowerCase(),
      label: lj.steps?.[i]?.title ?? d.label,
      percent: d.percentage,
    }));
  }

  if (lj.highlight) method.note = lj.highlight;

  if (lj.delivered_as?.items?.length) {
    method.formats = lj.delivered_as.items
      .map((item) => ({ label: item.label, icon: item.icon }))
      .filter((item) => item.label);
    // Signal that the backend owns the full chip list — the Curriculum
    // component should skip its static META_PILL_FIELDS addition.
    method.formats_complete = true;
  }

  if (lj.delivery_note) method.summary_note = lj.delivery_note;

  return method;
}

/** The bar's phases, in order. `practice_hf` is a practice variant. */
const SPLIT_PHASES = ["learn", "practice", "apply"];
const PHASE_ALIASES = { practice_hf: "practice" };

/**
 * The curriculum bar's Learn / Practice / Apply split, from each module's
 * `hours` and `learning_phase`. Returns null — keeping the CMS list — unless
 * every module has numeric hours and a known phase, so a half-filled course
 * never shows a wrong bar. Assess has no module hours, so it is not a
 * segment. Percentages are rounded to sum to exactly 100 (largest remainder).
 * Labels come from the method steps (`steps[].id` → `label`).
 */
function splitFromModules(modules, steps) {
  if (!modules?.length) return null;

  const hours = Object.fromEntries(SPLIT_PHASES.map((phase) => [phase, 0]));
  for (const courseModule of modules) {
    const raw = String(courseModule.learning_phase ?? "").trim().toLowerCase();
    const phase = PHASE_ALIASES[raw] ?? raw;
    const value = Number.parseFloat(courseModule.hours);
    if (!(phase in hours) || !(value > 0)) return null;
    hours[phase] += value;
  }

  const total = SPLIT_PHASES.reduce((sum, phase) => sum + hours[phase], 0);
  const present = SPLIT_PHASES.filter((phase) => hours[phase] > 0);
  const exact = present.map((phase) => (hours[phase] / total) * 100);
  const percent = exact.map(Math.floor);
  const byRemainder = exact
    .map((value, i) => [value - percent[i], i])
    .sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < 100 - percent.reduce((a, b) => a + b, 0); k++) {
    percent[byRemainder[k][1]] += 1;
  }

  const labelOf = (phase) =>
    steps?.find((step) => step.id === phase)?.label ??
    phase[0].toUpperCase() + phase.slice(1);

  return present.map((phase, i) => ({
    phase_key: phase,
    label: labelOf(phase),
    percent: percent[i],
  }));
}

function stripFixedAboutFields(about) {
  if (!about) return about;

  const { media: _media, chips: _chips, inclusions, ...rest } = about;
  if (!inclusions) return rest;

  const { banner: _banner, ...restInclusions } = inclusions;
  return { ...rest, inclusions: restInclusions };
}

function toCourse(payload, domain) {
  const { page, components } = payload;

  // A dynamic component (`is_dynamic: true`) carries its render list
  // separately, in `dynamic_data` — `config` on those is section copy only
  // (heading/description/note), not the records themselves. Folded in here,
  // under the CMS's own field name, so nothing downstream needs to know two
  // different shapes exist.
  // Custom HTML blocks: component_slug ends in `_html`, config.html holds the
  // raw HTML string (Tailwind classes already applied by the CMS author).
  // Collected here, before fromCms, so _html slugs are excluded from the
  // standard component map and never reach deepMerge.
  const customBlocks = components
    .filter((c) => c.component_slug.endsWith("_html") && c.config?.html)
    .map((c) => ({ slug: c.component_slug, order: c.sort_order, html: c.config.html }))
    .sort((a, b) => a.order - b.order);

  // sort_order of every standard section — the template uses these to slot
  // custom HTML blocks between sections by order range.
  const sectionOrders = Object.fromEntries(
    components
      .filter((c) => !c.component_slug.endsWith("_html"))
      .map((c) => [c.component_slug, c.sort_order])
  );

  const fromCms = Object.fromEntries(
    components
      .filter((c) => !c.component_slug.endsWith("_html"))
      .map(({ component_slug, config, is_dynamic, dynamic_data }) => [
        component_slug,
        is_dynamic && dynamic_data ? { ...config, dynamic_data } : config,
      ]),
  );

  const { slug, name, category, ...fallback } =
    COURSE_FALLBACKS[page.slug] ?? {};

  // `about` is CMS-connected — the real backend's `about` component
  // (verified against `data-science/ml-model-monitoring-course`) sends
  // `heading`, `body`, `expanded_body` and
  // `inclusions.{label,left_columns,columns}` — but its photo, closing
  // chips and delivery banner are fixed regardless of what that component
  // sends now or later, so those three are stripped by
  // `stripFixedAboutFields` below rather than left to "the CMS just
  // happens not to send them today".
  //
  // `curriculum` and `audience` are CMS-connected too, with no field-level
  // stripping — the same real course's `curriculum` and `audience`
  // components already match `COURSE_DEFAULTS`' field names exactly
  // (`meta`/`method`/`filters`/`heading`/`modules`/`description`/
  // `author_credit`; `roles`/`heading`/`description`/`progression`/
  // `prerequisites`), so a plain `deepMerge` is enough: whatever the CMS
  // sends wins, whatever it omits falls back to the copy authored in
  // `COURSE_DEFAULTS`. `curriculum.method` has no default — it is
  // entirely CMS-driven.
  const { about: cmsAboutRaw, ...cmsRest } = fromCms;
  cmsRest.about = stripFixedAboutFields(cmsAboutRaw);

  // The map section's stats strip is the same on every course:
  // `COURSE_DEFAULTS.mapsectionData.stats`. The CMS sends its own `stats`
  // (empty on every course today); dropped here, since `deepMerge` replaces
  // arrays and an empty list would blank the strip.
  if (cmsRest.mapsectionData) {
    const { stats: _stats, ...mapRest } = cmsRest.mapsectionData;
    cmsRest.mapsectionData = mapRest;
  }

  // Hero buttons are fixed site-wide: always `COURSE_DEFAULTS.hero.actions`,
  // never the CMS's `hero.actions` (a hero saved with an empty list left
  // courses with no CTAs). Same rule on the v2 layout — see `course-v2.js`.
  if (cmsRest.hero?.actions) {
    const { actions: _actions, ...heroRest } = cmsRest.hero;
    cmsRest.hero = heroRest;
  }

  // If the CMS sends `curriculum.learning_journey`, promote it to `method`
  // (the shape the Curriculum component reads) and drop the CMS key so it
  // never reaches JSX. Falls back to COURSE_DEFAULTS.curriculum.method when
  // the CMS sends neither field.
  if (cmsRest.curriculum?.learning_journey) {
    const { learning_journey, ...curriculumRest } = cmsRest.curriculum;
    const method = shapeLearningJourney(learning_journey);
    cmsRest.curriculum = method ? { ...curriculumRest, method } : curriculumRest;
  }

  // Three layers, lowest priority first:
  //   1. COURSE_DEFAULTS  — scaffolding shared by every course
  //   2. per-course JSON  — this course's own unmodeled sections
  //   3. the CMS response — wins on every field it actually sends, except
  //      `about`'s fixed fields, stripped above
  //
  // Layer 1 is what lets a course with no fallback file of its own still
  // render complete: the delivery meta row, hero buttons and section CTAs
  // come from defaults rather than being absent.
  const merged = deepMerge(deepMerge(COURSE_DEFAULTS, fallback), cmsRest);

  // A section exists only when the CMS (or this course's local entry) sends
  // it. These two are the ones COURSE_DEFAULTS could keep alive on its own —
  // `about`'s photo/chips and the map's image/stats — so deleting the
  // component in the CMS must remove the section. The other default-backed
  // sections (curriculum, audience, deliveryModes, stickyFooter) already hide
  // without their CMS lists.
  for (const key of ["about", "mapsectionData"]) {
    if (!fromCms[key] && !fallback[key]) delete merged[key];
  }

  // Ensure every module has a `number` — the CMS omits it on some courses,
  // which causes `id="mod-undefined"` duplicate IDs and broken jump links.
  // Falls back to the 1-based position so existing courses with a real number
  // are unaffected.
  if (merged.curriculum?.modules?.length) {
    merged.curriculum = {
      ...merged.curriculum,
      modules: merged.curriculum.modules.map((m, i) => ({
        ...m,
        number: m.number ?? String(i + 1).padStart(2, "0"),
      })),
    };
  }

  // The curriculum's time-split bar comes from the modules' own hours, so it
  // always agrees with them; the CMS `distribution` percentages are a
  // separate hand-typed list that had drifted (the same 4/13/65/18 on nearly
  // every course).
  const split = splitFromModules(
    merged.curriculum?.modules,
    merged.curriculum?.method?.steps,
  );
  if (split && merged.curriculum.method) {
    merged.curriculum = {
      ...merged.curriculum,
      method: { ...merged.curriculum.method, split },
    };
  }

  // The course's domain brochure PDF, behind its brochure buttons.
  const brochure = page.domain?.meta?.brochure || null;

  return {
    slug: page.slug,
    name: page.title,
    domain,
    banner_image: page.banner_image || null,
    duration: page.duration || null,
    // When the CMS last saved this course — the hero's "Last revised" line.
    updated_at: page.updated_at || null,
    // `page.meta.est_updated_time`, typed in US Eastern by the content team;
    // when set, the "Last revised" line shows it instead of `updated_at`.
    est_updated_time: page.meta?.est_updated_time || null,
    ...merged,
    // The `BrochureGate` drawer's PDF — every brochure button points here —
    // and the domain it belongs to, for the drawer's title.
    brochure,
    domain_name: page.domain?.name || null,
    // `page.meta.noindex: "yes"` keeps the course out of search results.
    noindex: /^(yes|true)$/i.test(String(page.meta?.noindex ?? "").trim()),
    // `page.meta.is_new_design: "yes"` renders the course in the new v2
    // design (`components/templates/training/v2/`); anything else, the old one.
    is_new_design: /^(yes|true)$/i.test(String(page.meta?.is_new_design ?? "").trim()),
    // The domain's trainer-faces strip, shown in the proof bar and the
    // curriculum's author credit. Null falls back to the local strip.
    trainers_thumbnail: page.domain?.meta?.trainers_thumbnail || null,
    hero: merged.hero && {
      ...merged.hero,
      actions: withBrochureActions(merged.hero.actions, brochure, page.domain?.name),
    },
    proof: merged.proof && {
      ...merged.proof,
      actions: withBrochureActions(merged.proof.actions, brochure, page.domain?.name),
    },
    stickyFooter: withBrochureFooter(merged.stickyFooter, brochure, page.domain?.name),
    breadcrumbs: merged.breadcrumbs && {
      ...merged.breadcrumbs,
      items: withBreadcrumbTitles(merged.breadcrumbs.items),
    },
    // Custom HTML blocks authored in the CMS, ordered by sort_order.
    // Empty array when none are present — template renders nothing.
    customBlocks,
    sectionOrders,
  };
}

/**
 * Render a course entirely from local content, for a slug the CMS has not
 * published yet. Mirrors `getDomain`'s CMS-first/local-fallback pattern in
 * `lib/content/domains.js`: `COURSE_FALLBACKS` doubles as the local-only
 * registry, the way `content/domains/`'s `DOMAINS` does there.
 *
 * **Requires its own `name`.** That is what keeps a slug with no
 * intentionally-authored fallback 404ing rather than resolving to a
 * `COURSE_DEFAULTS`-only shell — the same non-negotiable `getDomain`
 * enforces by keying off its own `DOMAINS` registry rather than answering
 * for any slug.
 */
function toLocalCourse(domain, slug) {
  const entry = COURSE_FALLBACKS[`${domain}/${slug}`];
  if (!entry?.name) return null;

  const { name, category, ...fallback } = entry;
  return {
    slug: `${domain}/${slug}`,
    name,
    domain,
    ...deepMerge(COURSE_DEFAULTS, fallback),
  };
}

/* ========================================================================== */
/* READS — the only surface pages depend on                                   */
/* ========================================================================== */

/**
 * One course, scoped to its domain.
 *
 * **Both arguments are required, and that is the point.** A one-argument read
 * would happily render a course under any parent slug, including an industry
 * or vendor (TASTE.md §1.2). The parent is not checked against a domain
 * registry or a domain landing page's own existence — the CMS's own page slug
 * is the only source of truth (see the slug check below), so a course
 * resolves the moment the CMS publishes it, with no local list to keep in
 * sync and no dependency on that domain having a landing page yet.
 *
 * **Ownership is proven by `page.slug`, not `page.meta.category`.** The
 * latter was a temporary CMS field and must not become a dependency anywhere
 * in this codebase — the page's own slug, which the CMS already models as
 * `{domain}/{course}`, is the durable contract.
 *
 * Wrapped in `cache()` so `generateMetadata` and the page body share one
 * request rather than fetching twice (TASTE.md §5.2).
 *
 * @returns {Promise<object|null>} `null` for a missing course, an unpublished
 *   one, or a page whose own slug does not match `{domain}/{slug}`.
 */
export const getCourse = cache(async (domain, slug) => {
  // The CMS models a course page's slug as `{domain}/{slug}`, not the bare
  // course slug — the domain is part of the page identity, not just a field
  // on it.
  const payload = await apiGet(endpoints.cmsPage(`${domain}/${slug}`), {
    revalidate: REVALIDATE.course,
  });

  // **The page's own slug decides which domain owns a course.** Checking it
  // here rather than against a local list is what makes any published course
  // work at its URL with no code change — and still 404 under the wrong
  // parent, because a mismatch fails this test. This does not trust the
  // lookup alone: some backends resolve a page by its trailing segment and
  // would happily return the same record for any domain prefix, so the
  // returned page's slug is checked against what was actually requested.
  const isPublishedHere =
    payload?.page &&
    (!payload.page.status || payload.page.status === "published") &&
    payload.page.slug === `${domain}/${slug}`;

  if (isPublishedHere) return toCourse(payload, domain);

  // No usable CMS record — fall back to a fully local course rather than
  // 404ing outright, the same order `getDomain` uses. `toLocalCourse`
  // returns `null` itself for any slug with no authored fallback, so this
  // stays a real 404 for everything that isn't intentionally local-only.
  return toLocalCourse(domain, slug);
});

/**
 * Every `{ domain, course }` pair on the site.
 *
 * Used by `sitemap.js`. **This is deliberately not the same set as
 * `getPrerenderedCoursePaths`** — catalog pagination is client-side, so the
 * sitemap is the only crawl path to courses beyond page one. Building it from
 * the prerender subset would make the long tail uncrawlable (TASTE.md §2.3).
 */
export const getAllCoursePaths = cache(async () =>
  Object.entries(COURSES_BY_DOMAIN).flatMap(([domain, courses]) =>
    courses.map((course) => ({ domain, course })),
  ),
);

/**
 * The subset prerendered at build time. Everything else renders on first
 * request and is cached from then on (`dynamicParams` stays `true`).
 *
 * The cutoff is the whole catalog while it is small enough to build. See
 * TASTE.md §13 — "top N" needs a real rule (traffic, or a CMS flag) before
 * the catalog reaches a few thousand courses.
 */
export const getPrerenderedCoursePaths = cache(async () => getAllCoursePaths());

/** Course slugs owned by one domain, for that domain's catalog. */
export const getDomainCourseSlugs = cache(
  async (domain) => COURSES_BY_DOMAIN[domain] ?? [],
);

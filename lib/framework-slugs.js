/**
 * Course framework keys, from titles alone (CMS `course_v3_frameworks.items`
 * has no id the site relies on): "Application Onboarding Loop" →
 * "application-onboarding-loop". The slug is the framework's link
 * (`#framework-{slug}`), the key its design is loaded by
 * (`lib/actions/course-framework.js`) and its download's file name.
 *
 * A repeated title gets `-2`, `-3`… in list order, so every slug is unique.
 * Shared by the server (page, Server Action) and the viewer, so all three
 * always agree. Renaming a framework in the CMS changes its slug.
 */
export const toSlug = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** One unique slug per item, in order. */
export function frameworkSlugs(items = []) {
  const seen = new Map();
  return items.map((it) => {
    const base = toSlug(it.title) || "framework";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  });
}

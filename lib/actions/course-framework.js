"use server";

import { getCourse } from "@/lib/content/courses";
import { frameworkSlugs } from "@/lib/framework-slugs";

const SEGMENT = /^[a-z0-9-]+$/;

/**
 * Server Action behind the course frameworks viewer
 * (components/sections/course/v3/course-frameworks-explorer.jsx): returns one
 * framework's full infographic markup (`course_v3_frameworks.items[].html`)
 * when its card is hovered or opened. The page itself carries only each
 * framework's text (for crawlers); the heavy drawings and styles come from
 * here. Same read as the page (`getCourse`, cached and revalidated like it),
 * no extra fetch.
 *
 * `coursePath` is the course's `{domain}/{slug}` (`course.slug`); `slug` is
 * the framework's title slug (`lib/framework-slugs.js`). Anything that is
 * not a known course and framework returns `null`.
 */
export async function fetchFrameworkHtml(coursePath, slug) {
  if (typeof coursePath !== "string" || typeof slug !== "string") return null;
  const [domain, courseSlug, extra] = coursePath.split("/");
  if (extra !== undefined || !SEGMENT.test(domain ?? "") || !SEGMENT.test(courseSlug ?? "")) return null;

  const course = await getCourse(domain, courseSlug);
  // Same list and order as the page (titled items only), so slugs match.
  const items = (course?.course_v3_frameworks?.items ?? []).filter((it) => it.title);
  const i = frameworkSlugs(items).indexOf(slug);
  return i >= 0 ? items[i].html || null : null;
}

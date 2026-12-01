import { notFound } from "next/navigation";

import { getBlogMain, parseListingPage } from "@/lib/content/blog";
import { buildMetadata } from "@/lib/seo/metadata";
import JsonLd from "@/components/seo/json-ld";

import BlogMainPageContent from "@/components/sections/blog/main/blog-main-page-content";

export const revalidate = 300;

/**
 * Blog index pages 2+ — real URLs so crawlers can walk the whole archive
 * (TASTE.md §2.5). `middleware.js` 301s `/blog/page/1` to `/blog` and 404s
 * a page past `last_page` before this renders; the guards here are the
 * fallback. None at build, like `/blog/[slug]`.
 */
export async function generateStaticParams() {
  return [];
}

// Same title and description as `/blog` (page 1): these pages are noindex,
// so they never appear in search, and the page number adds nothing.
const TITLE = "Edstellar Blog: Insights for HR, L&D and Business Leaders";
const DESCRIPTION =
  "Read the Edstellar blog for practical insights on developing people, skills and teams. Explore guides, frameworks and workplace trends for HR, L&D and business leaders.";

export async function generateMetadata({ params }) {
  const page = parseListingPage((await params).n);
  if (!page) return {};

  // Archive pages stay out of search results but their post links are
  // still followed (TASTE.md §2.5). `buildMetadata`'s `noIndex` would also
  // set nofollow, so `robots` is set here.
  return {
    ...buildMetadata({
      title: TITLE,
      absoluteTitle: true,
      description: DESCRIPTION,
      path: `/blog/page/${page}`,
    }),
    robots: { index: false, follow: true },
  };
}

export default async function BlogIndexPagedPage({ params }) {
  const page = parseListingPage((await params).n);
  if (!page) notFound();

  const payload = await getBlogMain(page);
  const lastPage = payload?.blogs?.pagination?.last_page ?? 0;
  if (!payload?.blogs?.data?.length || page > lastPage) notFound();

  const pageUrl = `https://www.edstellar.com/blog/page/${page}`;

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        "url": pageUrl,
        "name": TITLE,
        "description": DESCRIPTION,
        "inLanguage": "en-US"
      }} />
      <BlogMainPageContent
        posts={payload.blogs}
        categories={payload.categories}
      />
    </>
  );
}

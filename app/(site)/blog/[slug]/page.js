import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { getBlogAuthor, getBlogCategory, getBlogMain, getBlogPost } from "@/lib/content/blog";
import { getBlogRailCategories } from "@/lib/content/blog-rail";
import { buildMetadata, stripSiteSuffix } from "@/lib/seo/metadata";
import { SITE } from "@/lib/constants";
// import SchemaOrg from "@/components/seo/schema-org";
import Section from "@/components/ui/Section";
import Breadcrumbs from "@/components/common/breadcrumbs";
import Box from "@/components/ui/Box";
import {
  BlogDetailAccordionInteractivity,
  BlogDetailWhatsNewInteractivity,
  BlogDetailHighlightReveal,
  BlogDetailGamesModal,
  BlogDetailGamesArticle,
} from "@/components/sections/blog/detail/blog-detail-extras-lazy";
import BlogDetailEnquiryPopup from "@/components/sections/blog/detail/blog-detail-enquiry-popup-lazy";
import BlogDetailHero from "@/components/sections/blog/detail/blog-detail-hero";
import BlogDetailAuthorCard from "@/components/sections/blog/detail/blog-detail-author-card";
import BlogDetailContinueReading from "@/components/sections/blog/detail/blog-detail-continue-reading";
import BlogDetailSubscribeCta from "@/components/sections/blog/detail/blog-detail-subscribe-cta";
import BlogDetailToc from "@/components/sections/blog/detail/blog-detail-toc";
import BlogDetailTocMobile from "@/components/sections/blog/detail/blog-detail-toc-mobile";
import BlogDetailCategories from "@/components/sections/blog/detail/blog-detail-categories";
import BlogDetailMoreInsights from "@/components/sections/blog/detail/blog-detail-more-insights";
import BlogRail from "@/components/sections/blog/detail/rail/blog-rail";
import FavoritesBar from "@/components/sections/blog/detail/rail/favorites-bar";
import FavoritesRail from "@/components/sections/blog/detail/rail/favorites-rail";

import JsonLd from "@/components/seo/json-ld";

import "@/components/sections/blog/detail/blog-content/Global.css";

export const revalidate = 300;

/**
 * Nothing is prerendered at build time (SSG is off until launch), but this
 * export is what makes the route ISR: each post is cached on its first visit
 * and re-rendered at most every 5 minutes. Without it the route renders on
 * every request, and a post deactivated in the CMS stays live indefinitely —
 * Next keeps serving the stale cached CMS response, because it only ever
 * replaces a cached fetch with a 200, never with the CMS's 404.
 */
export async function generateStaticParams() {
  return [];
}

const INTERACTIVE_BLOCKS = ["faq", "companies"];

function readBlogContentCss(filename) {
  return fs.readFileSync(
    path.join(
      process.cwd(),
      "components/sections/blog/detail/blog-content",
      filename,
    ),
    "utf8",
  );
}

/**
 * The CMS sends these meta flags as booleans for most posts, but as the
 * string "false" for some edited ones — and a non-empty string is truthy, so
 * `"false"` would switch the flag on. Only a real yes counts.
 */
function isOn(flag) {
  return flag === true || (typeof flag === "string" && ["true", "yes", "1"].includes(flag.trim().toLowerCase()));
}

/**
 * Faq.css / whats-new.css are only relevant to the subset of posts whose CMS
 * meta flags `shows_faqs` / `shows_whats_new` — a global `import` would ship
 * them (Faq.css's `body { ... }` design-token block included) to every blog
 * post regardless. Read once at module load and inlined per-post instead,
 * gated on those flags.
 */
/**
 * These files are authored as standalone-page stylesheets — Faq.css opens
 * with a bare `body { font-size: 16px; ... }` rule, CoporateCompanies.css has
 * bare `tr:nth-child(even)` rules, and so on. Inlined as a raw `<style>` tag,
 * any of those reach past `blog.body`'s own wrapper and restyle the whole
 * page. `@scope` confines every selector in the block to descendants of
 * `.blog-content.blog-content-richtext` — the exact element `blog.body` is
 * rendered into below — so a bare `body {}` rule simply matches nothing
 * instead of overwriting the real one.
 *
 * `@keyframes` can't live inside `@scope` (it has no selector to scope — an
 * animation name is looked up globally regardless), so any are pulled out
 * and kept as top-level rules alongside the scoped block.
 */
function scopeToBlogContent(css, extraRoots = []) {
  const roots = [".blog-content.blog-content-richtext", ...extraRoots].join(", ");
  const keyframes = [];
  const rest = css.replace(
    /@keyframes\s+[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g,
    (match) => {
      keyframes.push(match);
      return "";
    },
  );
  return `${keyframes.join("\n")}\n@scope (${roots}) {\n${rest}\n}`;
}

const FAQ_CSS = scopeToBlogContent(readBlogContentCss("Faq.css"));
const WHATS_NEW_CSS = scopeToBlogContent(readBlogContentCss("whats-new.css"));

/**
 * A post has at most one of these three layout treatments, picked by the
 * CMS's `meta.layout_variant` — so only that one stylesheet is ever loaded,
 * never all three.
 */
const LAYOUT_VARIANT_CSS = {
  "Corporate Companies": scopeToBlogContent(
    readBlogContentCss("CoporateCompanies.css"),
  ),
  "In-demand Skills": scopeToBlogContent(
    readBlogContentCss("InDemandSkills.css"),
  ),
  // The games' fullscreen modal (BlogDetailGamesModal) renders outside
  // `blog.body`, and the demo it opens is cloned into it — so its wrapper is a
  // second scope root, or none of Games.css reaches the modal and its markup
  // shows on the page as plain, unstyled text. The root is the wrapper, not
  // `#fsModal` itself: `@scope` rules only match the root's descendants, so
  // `.fs-modal { display: none }` would never reach the modal element.
  Games: scopeToBlogContent(readBlogContentCss("Games.css"), [".blog-games-modal"]),
};

/**
 * New-format games blogs wrap their body in `.games-article`. Their styles
 * are picked by that wrapper rather than by layout_variant, and they replace
 * Games.css and the old games' demo modal, which only the older games blogs
 * still use: on a new-format page 310 of Games.css's 338 rules matched
 * nothing (Dec 2026), and its one list rule fought the new design's.
 */
const GAMES_ARTICLE_CSS = scopeToBlogContent(readBlogContentCss("GamesArticle.css"));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    return {};
  }

  const { blog } = post;

  return buildMetadata({
    // The layout template adds " | Edstellar"; some CMS titles already end in it.
    title: stripSiteSuffix(blog.meta?.meta_title || blog.title),
    description: blog.meta?.meta_description || blog.excerpt,
    path: `/blog/${blog.slug}`,
    image: blog.meta?.og_image || blog.cover_image,
    twitterImage: blog.meta?.twitter_image,
    type: "article",
  });
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const { blog, author, category } = post;
  // FAQ styles load when the flag is on OR the body actually contains an FAQ
  // block: some posts carry the accordion with the flag off (or saved as the
  // string "false"), and without Faq.css it renders as plain, all-open text.
  const showsFaqs = isOn(blog.meta?.shows_faqs) || post.styleBlocks.includes("faq");
  const showsWhatsNew = isOn(blog.meta?.shows_whats_new);
  const isGamesArticle = post.styleBlocks.includes("gamesArticle");
  // A new-format games blog keeps its "Games" layout_variant in the CMS but
  // needs none of the older games blogs' stylesheet (see GAMES_ARTICLE_CSS).
  const layoutCss =
    isGamesArticle && blog.meta?.layout_variant === "Games"
      ? null
      : LAYOUT_VARIANT_CSS[blog.meta?.layout_variant];
  const railCategories = await getBlogRailCategories();
  // Phones and tablets: a contents box of the article's sections, for posts
  // long enough to need one (3+ sections).
  const tocSections = post.toc.filter((item) => item.level === "h2");
  const mobileToc =
    tocSections.length >= 3 ? <BlogDetailTocMobile items={tocSections} /> : null;

  // The author's tags (CMS `author_tags`, comma-separated). The post API's
  // author object doesn't carry it yet, so it comes from the author endpoint
  // (cached, shared with the author page) until the CMS adds it there.
  const authorTags =
    author?.author_tags ??
    (author?.slug ? (await getBlogAuthor(author.slug)).author?.meta?.author_tags : null);

  // Training enquiry drawer: only for categories the CMS flags with
  // `meta.popup_form: "yes"`. The post endpoint's `category` doesn't carry
  // `meta` yet, so it is read from the category endpoint (cached, shared with
  // the category page) until the CMS adds it there.
  const popupForm =
    category?.meta?.popup_form ??
    (category?.slug ? (await getBlogCategory(category.slug)).category?.meta?.popup_form : null);
  const showsEnquiryPopup =
    popupForm === "yes" && /id=["'](form-btn|get-quote)["']/.test(blog.body ?? "");

  // "More Blog Insights": the newest posts from the listing, minus this one.
  const latest = await getBlogMain(1);
  const morePosts = (latest?.blogs?.data ?? [])
    .filter((item) => item.slug !== blog.slug)
    .slice(0, 6);

  const breadcrumb = [
    { label: "Edstellar", href: "/", title: "Click here to go to the Edstellar homepage" },
    { label: "Blog", href: "/blog", title: "Click here to view the Edstellar blog" },
    ...(category
      ? [
          {
            label: category.name,
            href: category.slug ? `/blog/category/${category.slug}` : undefined,
            title: `Click here to view ${category.name} articles`,
          },
        ]
      : []),
    { label: blog.title },
  ];

  const BASE = "https://www.edstellar.com";
  const pageUrl = `${BASE}/blog/${blog.slug}`;
  const pageTitle = blog.meta?.meta_title || blog.title;
  const pageDescription = blog.meta?.meta_description || blog.excerpt;
  const authorUrl = author?.slug ? `${BASE}/blog/author/${author.slug}` : null;

  return (
    <>
      {/* 1 — WebPage */}
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        "url": pageUrl,
        "name": pageTitle,
        ...(pageDescription && { "description": pageDescription }),
        "inLanguage": "en-US"
      }} />

      {/* 3 — BreadcrumbList */}
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        "itemListElement": breadcrumb.map((item, i) => ({
          "@type": "ListItem",
          "position": i + 1,
          "name": item.label,
          "item": item.href === "/" ? BASE : item.href?.startsWith("http") ? item.href : item.href ? `${BASE}${item.href}` : pageUrl
        }))
      }} />

      {/* 4 — BlogPosting */}
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "@id": `${pageUrl}#article`,
        "url": pageUrl,
        "headline": blog.title,
        ...(pageDescription && { "description": pageDescription }),
        ...(blog.meta?.og_image || blog.cover_image ? { "image": blog.meta?.og_image || blog.cover_image } : {}),
        ...(blog.meta?.site_published_at && { "datePublished": blog.meta.site_published_at }),
        ...(blog.published_at && { "dateModified": blog.published_at }),
        ...(category?.name && { "articleSection": category.name }),
        "inLanguage": "en-US",
        ...(author?.name && {
          "author": {
            "@type": "Person",
            ...(authorUrl && { "@id": `${authorUrl}#person` }),
            "name": author.name,
            ...(author.designation && { "jobTitle": author.designation }),
            ...(author.avatar && { "image": author.avatar }),
            ...(authorUrl && { "url": authorUrl })
          }
        }),
        "publisher": { "@id": `${BASE}/#organization` },
        "mainEntityOfPage": { "@id": `${pageUrl}#webpage` }
      }} />

      {/* 5 — FAQPage, from the FAQ in the post body (getBlogPost's `faqs`):
          only when the body has one, so the questions it lists are the ones
          on the page. */}
      {post.faqs.length > 0 && (
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${pageUrl}#faq`,
          "mainEntity": post.faqs.map(({ question, answer }) => ({
            "@type": "Question",
            "name": question,
            "acceptedAnswer": { "@type": "Answer", "text": answer }
          }))
        }} />
      )}

      {/* <SchemaOrg
        blogPosting={{
          title: blog.title,
          description: blog.excerpt,
          path: `/blog/${blog.slug}`,
          image: blog.cover_image,
          datePublished: blog.published_at,
          dateModified: blog.published_at,
          authorName: author?.name,
        }}
        breadcrumbs={breadcrumb}
      /> */}
      <BlogDetailHero
        title={blog.title}
        excerpt={blog.excerpt}
        category={category?.name}
        categorySlug={category?.slug}
        authorName={author?.name}
        authorSlug={author?.slug}
        authorAvatar={author?.avatar}
        authorDesignation={author?.designation}
        authorVerifiedExpert={author?.verified_expert}
        publishedAt={blog.published_at}
        readMinutes={post.readMinutes}
        showsWhatsNew={showsWhatsNew}
        layoutVariant={blog.meta?.layout_variant}
        shareUrl={`${SITE.url}/blog/${blog.slug}`}
      />

      <Section className="bg-white lg:py-5">
        <Breadcrumbs items={breadcrumb} className="mt-0" newTab />
      </Section>

      <Section className="bg-white pt-0 lg:pt-0">
        <Box className="mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:grid-cols-[200px_minmax(0,1fr)_300px]">
          {/* LEFT - Table of Contents */}
          <Box className="hidden lg:block">
            <BlogDetailToc items={post.toc} />
          </Box>

          {/* MIDDLE - Existing Blog Content */}
          <Box className={`min-w-0 post-${blog.slug}`}>
            {showsFaqs && (
              <style dangerouslySetInnerHTML={{ __html: FAQ_CSS }} />
            )}

            {showsWhatsNew && (
              <style dangerouslySetInnerHTML={{ __html: WHATS_NEW_CSS }} />
            )}

            {layoutCss && (
              <style
                dangerouslySetInnerHTML={{
                  __html: layoutCss,
                }}
              />
            )}

            {isGamesArticle && (
              <style dangerouslySetInnerHTML={{ __html: GAMES_ARTICLE_CSS }} />
            )}

            {post.scopedStyle && (
              <style
                dangerouslySetInnerHTML={{
                  __html: post.scopedStyle,
                }}
              />
            )}

            {/* The body, with the phones-and-tablets contents box after its
                intro: the body is split at `post.introEnd` (its first
                top-level <h2>) into two `.blog-content` blocks with the box
                between. With no clean split point the box goes above it. */}
            {post.introEnd > 0 ? (
              <>
                <Box
                  className="blog-content blog-content-richtext"
                  dangerouslySetInnerHTML={{
                    __html: blog.body.slice(0, post.introEnd),
                  }}
                />
                {mobileToc}
                <Box
                  className="blog-content blog-content-richtext"
                  dangerouslySetInnerHTML={{
                    __html: blog.body.slice(post.introEnd),
                  }}
                />
              </>
            ) : (
              <>
                {mobileToc}
                <Box
                  className="blog-content blog-content-richtext"
                  dangerouslySetInnerHTML={{
                    __html: blog.body,
                  }}
                />
              </>
            )}

            <BlogDetailContinueReading orphanLinks={blog.orphan_links} />

            <Box className="mt-8">
              <BlogDetailAuthorCard
                name={author?.name}
                slug={author?.slug}
                avatar={author?.avatar}
                shortDescription={author?.short_description}
                linkedin={author?.linkedin}
                twitter={author?.twitter}
                facebook={author?.facebook}
                medium={author?.medium}
                tags={authorTags}
              />
            </Box>
          </Box>

          {/* RIGHT - training rail (favorites, explore, catalog, quote,
              coaching). Below lg the grid is one column, so the rail follows
              the article and author card as a plain stack (see RailStack). */}
          <Box className="mt-6 h-full lg:mt-0">
            <BlogRail categories={railCategories} articleTitle={blog.title} />
          </Box>
        </Box>
      </Section>

      {/* Below lg: "Add to favorites" fixed to the bottom of the screen. */}
      <FavoritesBar>
        <FavoritesRail articleTitle={blog.title} variant="sticky" />
      </FavoritesBar>

      <BlogDetailSubscribeCta />

      <BlogDetailMoreInsights posts={morePosts} />

      <BlogDetailCategories
        categories={post.categories}
        currentSlug={category?.slug}
      />

      {post.styleBlocks.some((block) => INTERACTIVE_BLOCKS.includes(block)) && (
        <BlogDetailAccordionInteractivity />
      )}

      {showsWhatsNew && (
        <BlogDetailWhatsNewInteractivity />
      )}

      {post.styleBlocks.includes("highlight") && <BlogDetailHighlightReveal />}

      {blog.meta?.layout_variant === "Games" && !isGamesArticle && (
        <Box className="blog-games-modal">
          <BlogDetailGamesModal />
        </Box>
      )}

      {isGamesArticle && <BlogDetailGamesArticle />}

      {/* Only posts in a `popup_form: "yes"` category whose body has the
          popup CTA render the drawer — and download its JS. */}
      {showsEnquiryPopup && <BlogDetailEnquiryPopup />}
    </>
  );
}

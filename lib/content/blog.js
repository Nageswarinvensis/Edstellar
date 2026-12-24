import { cache } from "react";
import sanitizeHtml from "sanitize-html";
import { format } from "date-fns";

import { apiGet } from "@/lib/api/client";
import { endpoints, REVALIDATE } from "@/lib/api/endpoints";
import { BLOG_IMAGE_ALTS, BLOG_IMAGE_SRC_FIXES } from "@/content/blog/image-alts";

/**
 * Blog content layer (TASTE.md §5: all content reads go through
 * lib/content/). Every read here goes through our own CMS (`CMS_API_URL`),
 * which resolves `author` and `category` to names instead of leaving raw
 * Webflow reference ids on the response.
 */

/**
 * Which of the shared stylesheets under components/sections/blog/detail/blog-content
 * a post needs, keyed by class names that only ever appear in that
 * stylesheet's block. Detected
 * from the post's own markup rather than `main-tag`, because `main-tag` has
 * no reliable mapping to a content type and can't be resolved to a name.
 */
const STYLE_BLOCK_SIGNATURES = {
  faq: ["faq-item", "faq-question", "toggle-icon"],
  skills: ["skill-card", "skill-number", "develop-card"],
  companies: ["co-card", "crit-item", "nz-accordion", "ph-stat"],
  games: ["gdemo", "tabs-wrap", "activity-card"],
  highlight: ["highlet"],
  // New-format games blogs: the body is wrapped in `.games-article`
  // (GamesArticle.css + BlogDetailGamesArticle).
  gamesArticle: ['class="games-article"'],
};

function detectStyleBlocks(html) {
  return Object.entries(STYLE_BLOCK_SIGNATURES)
    .filter(([, markers]) => markers.some((marker) => html.includes(marker)))
    .map(([block]) => block);
}

/**
 * ~1/3 of posts embed their own bespoke `<style>` block instead of relying
 * only on the shared stylesheets. Pulled out and scoped to `.post-{slug}`
 * with native CSS `@scope`, so a post-specific `.template-heading` rule can
 * never bleed onto another post that happens to reuse the same class name.
 */
function extractInlineStyle(html, slug) {
  let css = "";
  const withoutStyleTags = html.replace(
    /<style[^>]*>([\s\S]*?)<\/style>/gi,
    (_, block) => {
      css += `${block}\n`;
      return "";
    },
  );

  if (!css.trim()) {
    return { html: withoutStyleTags, scopedStyle: null };
  }

  return {
    html: withoutStyleTags,
    scopedStyle: `@scope (.post-${slug}) {\n${css}}`,
  };
}

const SANITIZE_OPTIONS = {
  allowedTags: [
    "p", "div", "span", "a", "strong", "em", "b", "i", "u", "br",
    "ul", "ol", "li", "section", "article",
    "h2", "h3", "h4", "h5", "blockquote",
    "img", "figure", "figcaption",
    "table", "thead", "tbody", "tr", "td", "th",
    "button", "svg", "path", "line", "polyline",
    // Basic SVG shapes: without them an icon drawn from a circle or rect plus
    // a path kept only its path (Iceland's stat icons showed as bare arcs).
    "circle", "rect", "ellipse", "polygon", "g",
    "iframe",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "title", "class", "data-fs-toc"],
    img: ["src", "alt", "title", "width", "height", "loading", "class"],
    iframe: ["src", "title", "allow", "allowfullscreen", "loading", "width", "height", "class"],
    th: ["scope", "class", "width", "height", "colspan", "rowspan"],
    td: ["width", "height", "class", "colspan", "rowspan"],
    svg: ["viewbox", "width", "height", "fill", "stroke", "class"],
    path: ["d", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"],
    line: ["x1", "y1", "x2", "y2"],
    polyline: ["points"],
    circle: ["cx", "cy", "r", "fill", "stroke", "stroke-width"],
    rect: ["x", "y", "width", "height", "rx", "ry", "fill", "stroke", "stroke-width"],
    ellipse: ["cx", "cy", "rx", "ry", "fill", "stroke", "stroke-width"],
    polygon: ["points", "fill", "stroke", "stroke-width", "stroke-linejoin"],
    g: ["fill", "stroke", "stroke-width"],
    button: ["type", "title"],
    // `aria-*` and `role` carry the body's accessible names — the CMS sends
    // `aria-label` on every carousel arrow and dot button, and dropping it
    // left hundreds of nameless buttons per post (audit, Nov 2026).
    // `data-title`/`data-sub` are the games demo's per-scene captions, read by
    // BlogDetailGamesModal (as text, never as HTML).
    "*": ["class", "id", "style", "aria-*", "role", "data-title", "data-sub"],
  },
  // Deliberately no `allowedStyles` here: sanitize-html only filters
  // `style="..."` values against an explicit per-property allowlist (see
  // `filterCss` in sanitize-html/index.js — no `allowedStyles` config at all
  // means every declaration passes through unfiltered). Raw table/list
  // embeds use an open-ended, growing set of inline styles for their own
  // layout (flex-wrap chip rows, column widths, etc.) that can't be
  // enumerated up front; curating individual properties meant a new embed
  // shape silently lost its layout until someone noticed and added the
  // missing property here. This is CMS body HTML we control (CLAUDE.md's
  // "no inline styles" rule is a Tailwind-authoring rule and has no lever
  // over it) — the risk is a stray layout-breaking value shipping verbatim,
  // not injection: `<style>` blocks are stripped and re-scoped separately by
  // `extractInlineStyle` above, and non-style/class/id attributes are still
  // governed by `allowedAttributes`.
  allowedIframeHostnames: ["www.youtube.com"],
  transformTags: {
    img: (tagName, attribs) => {
      // Local overrides for broken srcs and audited alt text
      // (content/blog/image-alts.js), matched on the image's file name.
      const src = BLOG_IMAGE_SRC_FIXES[attribs.src?.trim()] ?? attribs.src;
      const file = src?.split(/[?#]/)[0].split("/").pop();
      const alt = BLOG_IMAGE_ALTS[file] ?? attribs.alt;
      // Every described image gets a hover title: the CMS's own, else the
      // alt text. An empty alt marks a decorative image, which gets none.
      const title = attribs.title?.trim() || alt?.trim();
      return {
        tagName,
        attribs: {
          ...attribs,
          // Only when there is one: an image the page fills in later (the
          // games posts' lightbox, `#games-lightbox-image`) has no src, and
          // `src: undefined` came out as an empty `src=""` (audit L3).
          ...(src?.trim() && { src }),
          ...(alt !== undefined && { alt }),
          ...(title && { title }),
          loading: attribs.loading || "lazy",
          // The quote card's round photo (`.testimonial-image`) is drawn at
          // 54×54 by Global.css; the CMS sends no size, so the tag states it
          // too, for audits and so the box is reserved before it loads
          // (audit M4). Any size the CMS did set is kept.
          ...(/\btestimonial-image\b/.test(attribs.class ?? "") && {
            width: attribs.width || "54",
            height: attribs.height || "54",
          }),
          // The in-demand-skills posts' card art (`skill-card-*.svg` in
          // media's blogs/content/) is all drawn on one 820×180 viewBox and
          // the CMS sends no size. Stating it reserves the box before the SVG
          // loads (no layout shift); Tailwind's base `max-width: 100%;
          // height: auto` still scales it to the column. CMS sizes are kept.
          ...(/^skill-card-[\w-]+\.svg$/.test(file ?? "") && {
            width: attribs.width || "820",
            height: attribs.height || "180",
          }),
        },
      };
    },
    // New-tab links get `noopener noreferrer` added to whatever `rel` the CMS
    // set — merged, not replaced, so an editor's `nofollow`/`sponsored`/`ugc`
    // survives (replacing it silently turned nofollow links into followed ones).
    a: (tagName, attribs) => {
      if (attribs.target !== "_blank") return { tagName, attribs };
      const rel = new Set((attribs.rel ?? "").split(/\s+/).filter(Boolean));
      rel.add("noopener").add("noreferrer");
      return { tagName, attribs: { ...attribs, rel: [...rel].join(" ") } };
    },
    // A course card's title (`.blog-ct-heading`) is not a section of the
    // article: as an <h3> it joined the heading outline and the "Content"
    // sidebar beside the real numbered heading. Rendered as a <p>.
    h3: (tagName, attribs) =>
      /\bblog-ct-heading\b/.test(attribs.class ?? "")
        ? { tagName: "p", attribs }
        : { tagName, attribs },
  },
};

/**
 * New-format games blogs (body wrapped in `.games-article`) carry working
 * tools: filters and pickers built from form controls, FAQ `<details>`,
 * quote `<footer>`s, "How to run it" `<video>` players, and `data-*`
 * attributes the script reads (game size, time, stage). Allowed only for those
 * bodies, so every other post is sanitized exactly as before.
 */
const GAMES_ARTICLE_SANITIZE_OPTIONS = {
  ...SANITIZE_OPTIONS,
  allowedTags: [
    ...SANITIZE_OPTIONS.allowedTags,
    "details", "summary", "label", "select", "option", "input", "footer", "small",
    "video", "source",
  ],
  allowedAttributes: {
    ...SANITIZE_OPTIONS.allowedAttributes,
    a: [...SANITIZE_OPTIONS.allowedAttributes.a, "download", "data-*"],
    img: [...SANITIZE_OPTIONS.allowedAttributes.img, "decoding"],
    button: [...SANITIZE_OPTIONS.allowedAttributes.button, "data-*"],
    details: ["open"],
    label: ["for"],
    select: ["title"],
    option: ["value", "selected", "data-*"],
    input: ["type", "min", "max", "value", "title"],
    video: ["controls", "preload", "playsinline", "width", "height", "poster"],
    source: ["src", "type"],
    "*": [...SANITIZE_OPTIONS.allowedAttributes["*"], "title", "hidden", "data-*"],
  },
  // Boolean attributes arrive with no value; sanitize-html drops empty
  // attributes unless listed here (its default keeps only `alt`).
  allowedEmptyAttributes: ["alt", "hidden", "download", "open", "selected", "controls", "playsinline"],
};

function sanitizeBody(html) {
  return sanitizeHtml(
    html,
    html.includes('class="games-article"') ? GAMES_ARTICLE_SANITIZE_OPTIONS : SANITIZE_OPTIONS,
  );
}

/**
 * Column headers in the source tables never carry `scope` — added back for AT.
 * The lookahead requires `th` to be followed by whitespace or `>` so this
 * only ever matches a `<th>` cell, never the `<thead>` tag itself — `<th`
 * is a literal prefix of `<thead`, and without the boundary check the regex
 * mangled `<thead>` into `<th scope="col"ead>`, which browsers can't parse
 * as an element, silently dropping the header row into `<tbody>`.
 */
function addTableHeaderScope(html) {
  return html.replace(/<th(?=[\s>])(?![^>]*\bscope=)([^>]*)>/gi, '<th scope="col"$1>');
}

function slugifyHeadingText(text) {
  return text
    .replace(/<[^>]+>/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Headings ship from the CMS with no `id` — Webflow's Finsweet TOC widget
 * assigned those client-side, and that library isn't part of this pipeline.
 * The "What's New" box's `.custom-scroll` links (and any future in-page TOC)
 * need a real anchor to jump to, so ids are generated here from the heading
 * text, the same way Finsweet's slugs read (lowercase, non-alphanumeric runs
 * collapsed to a single hyphen) — verified against a live post's
 * `data-fs-toc="frequently-asked-questions"` matching its `<h2>Frequently
 * Asked Questions</h2>`.
 */
function addHeadingIds(html) {
  const seen = new Map();
  return html.replace(
    /<(h[234])(\s[^>]*)?>([\s\S]*?)<\/\1>/gi,
    (match, tag, attrs = "", inner) => {
      if (/\bid=/.test(attrs)) return match;
      const slug = slugifyHeadingText(inner);
      if (!slug) return match;
      const count = seen.get(slug) || 0;
      seen.set(slug, count + 1);
      const id = count > 0 ? `${slug}-${count + 1}` : slug;
      return `<${tag}${attrs} id="${id}">${inner}</${tag}>`;
    },
  );
}

/**
 * Body links ship from the CMS without a `title`. Each gets the site-wide
 * hover title, "Click here to view the {link text}" — an image-only link
 * uses its image's alt. A `title` the CMS did set is kept; a link with no
 * text and no alt is left alone. Runs on sanitized HTML, so the text is
 * already entity-escaped; only `"` needs escaping for the attribute.
 */
function addLinkTitles(html) {
  return html.replace(/<a(\s[^>]*)?>([\s\S]*?)<\/a>/gi, (match, attrs = "", inner) => {
    if (/\stitle=/i.test(attrs)) return match;
    const text =
      inner.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() ||
      inner.match(/<img[^>]*\salt="([^"]*)"/i)?.[1]?.trim();
    if (!text) return match;
    return `<a${attrs} title="Click here to view the ${text.replace(/"/g, "&quot;")}">${inner}</a>`;
  });
}

/**
 * The "What's New" box's `#last-revised-date` ships with a date typed into
 * the body when the post was first written (e.g. "Jan 03, 2025"), which goes
 * stale. Replaced here with `updated_on` — the date the hero's "Updated"
 * label shows — so crawlers and readers see one date, not two.
 */
function fillRevisedDate(html, publishedAt) {
  if (!publishedAt) return html;
  return html.replace(
    /(<span[^>]*\bid="last-revised-date"[^>]*>)[\s\S]*?(<\/span>)/i,
    `$1<b>${format(new Date(publishedAt), "MMM d, yyyy")}</b>$2`,
  );
}

/**
 * Webflow's rich-text editor left `<p>\u200d</p>` spacers in many posts: a
 * paragraph holding only a zero-width joiner. It renders as a blank line with
 * a full paragraph margin — extra space above blocks like the stats cards —
 * and carries no content, so it is dropped. (The CMS escapes it as `&zwj;` or
 * `&#8205;` in some posts.) Blank `<li>`s are dropped for the same reason:
 * some posts' lists pad each real item with empty ones, which render as
 * bare arrow bullets.
 */
function removeEmptySpacerParagraphs(html) {
  return html
    .replace(/<p(?:\s[^>]*)?>\s*(?:\u200d|&zwj;|&#8205;|&#x200d;)\s*<\/p>/gi, "")
    .replace(/<li(?:\s[^>]*)?>(?:\s|&nbsp;|\u200d|&zwj;|&#8205;)*<\/li>/gi, "");
}

/** Shared by both upstreams: sanitize, scope any embedded `<style>`, detect
 * which stylesheet blocks a post needs, drop empty spacer paragraphs, add heading
 * anchors and link titles, and set the "What's New" revised date. */
function processBody(html, slug, publishedAt) {
  const { html: withoutStyleTags, scopedStyle } = extractInlineStyle(html || "", slug);
  const styleBlocks = detectStyleBlocks(withoutStyleTags);
  const contentHtml = fillRevisedDate(
    addLinkTitles(addHeadingIds(addTableHeaderScope(removeEmptySpacerParagraphs(sanitizeBody(withoutStyleTags))))),
    publishedAt,
  );
  return { contentHtml, scopedStyle, styleBlocks };
}

/**
 * The post's FAQ as `[{ question, answer }]`, for the page's FAQPage JSON-LD.
 *
 * Read from the raw CMS body, before sanitizing: the FAQ block carries
 * schema.org microdata (`itemtype=".../FAQPage"`, `itemprop="name"` on each
 * question, `itemprop="text"` on each answer), and the sanitizer strips those
 * attributes, so without this the questions reach the page with no schema.
 * A few older FAQs have the same accordion with no microdata; for those the
 * `faq-question` / `faq-answer` classes mark the same two parts.
 *
 * `sanitize-html` is used here only as the parser: its `exclusiveFilter` is
 * handed each element as it closes, with that element's full decoded text
 * (children included), in document order. Questions and answers are paired
 * in order; if the counts differ the markup is not what this expects and no
 * FAQ is returned — no schema is better than mismatched schema.
 */
function extractFaqs(html) {
  if (!html) return [];

  const gamesFaq = extractGamesFaqs(html);
  if (gamesFaq.length) return gamesFaq;

  // Microdata first; when its questions and answers don't pair up (an answer
  // split over two `itemprop="text"` paragraphs, as on chinese-workplace-
  // culture), the faq-question / faq-answer blocks, which wrap each whole
  // question and answer, are read instead.
  if (html.includes("schema.org/FAQPage")) {
    const faqs = pairFaqs(html, (attribs) => attribs.itemprop === "name", (attribs) => attribs.itemprop === "text");
    if (faqs.length) return faqs;
  }
  if (!html.includes("faq-question")) return [];
  const hasClass = (attribs, name) =>
    (attribs.class ?? "").split(/\s+/).includes(name);
  return pairFaqs(html, (attribs) => hasClass(attribs, "faq-question"), (attribs) => hasClass(attribs, "faq-answer"));
}

/** Questions and answers matched by `isQuestion` / `isAnswer`, paired in
 * order — or none when the counts differ (no schema beats mismatched
 * schema). */
function pairFaqs(html, isQuestion, isAnswer) {
  const questions = [];
  const answers = [];

  // The returned HTML is discarded — this pass only reads text — so every
  // tag is let through (`allowVulnerableTags` silences the script/style
  // warning, which would otherwise print on every post render).
  sanitizeHtml(html, {
    allowedTags: false,
    allowedAttributes: false,
    allowVulnerableTags: true,
    exclusiveFilter: ({ attribs, text }) => {
      const clean = text.replace(/\s+/g, " ").trim();
      if (isQuestion(attribs)) questions.push(clean);
      if (isAnswer(attribs)) answers.push(clean);
      return false;
    },
  });

  if (!questions.length || questions.length !== answers.length) return [];
  return questions
    .map((question, i) => ({ question, answer: answers[i] }))
    .filter(({ question, answer }) => question && answer);
}

/**
 * The FAQ of a new-format games blog: `<div class="games-faq">` holding one
 * `<details>` per question, the `<summary>` the question and the rest of the
 * `<details>` its answer. No microdata and no faq-* classes, so
 * `extractFaqs`'s other two readers found nothing and these posts had no
 * FAQPage schema (audit M1). Only the `games-faq` block is read — other
 * `<details>` in the body (tips, game cards) are not questions.
 */
function extractGamesFaqs(html) {
  const start = html.search(/<div[^>]*class="[^"]*\bgames-faq\b[^"]*"/);
  if (start === -1) return [];

  // The block runs to its matching </div>, found by counting nested divs.
  const tag = /<\/?div\b[^>]*>/g;
  tag.lastIndex = start;
  let depth = 0;
  let end = html.length;
  for (let m = tag.exec(html); m; m = tag.exec(html)) {
    depth += m[0][1] === "/" ? -1 : 1;
    if (depth === 0) {
      end = m.index + m[0].length;
      break;
    }
  }

  const faqs = [];
  let question = null;
  sanitizeHtml(html.slice(start, end), {
    allowedTags: false,
    allowedAttributes: false,
    allowVulnerableTags: true, // output discarded; see extractFaqs
    exclusiveFilter: ({ tag: name, text }) => {
      const clean = text.replace(/\s+/g, " ").trim();
      // A <summary> closes before its <details>, so the question is known
      // when the details arrives; the answer is the details' text after it.
      if (name === "summary") question = clean;
      if (name === "details" && question) {
        const answer = clean.startsWith(question) ? clean.slice(question.length).trim() : "";
        if (answer) faqs.push({ question, answer });
        question = null;
      }
      return false;
    },
  });
  return faqs;
}

/**
 * The article's contents list, `[{ id, text, level }]` for each `<h2>`/`<h3>`
 * of the processed body (ids from `addHeadingIds`), in document order.
 *
 * Built here, on the server, so the contents links are in the page's HTML:
 * the desktop rail (`BlogDetailToc`) used to build them in the browser from
 * the rendered headings, so crawlers and audits saw a long article with no
 * in-page links, and phones got no contents at all (audit L2). Text is the
 * heading's full text, children included — what `textContent` gave before.
 */
function extractToc(html) {
  const items = [];
  sanitizeHtml(html, {
    allowedTags: false,
    allowedAttributes: false,
    allowVulnerableTags: true, // output discarded; see extractFaqs
    exclusiveFilter: ({ tag, attribs, text }) => {
      if ((tag === "h2" || tag === "h3") && attribs.id) {
        const clean = text.replace(/\s+/g, " ").trim();
        if (clean) items.push({ id: attribs.id, text: clean, level: tag });
      }
      return false;
    },
  });
  return items;
}

/** Container tags counted by `findIntroEnd` to tell whether a point in the
 * body is at its top level (every one opened before it is also closed). */
const BLOCK_CONTAINERS = ["div", "section", "article", "ul", "ol", "table", "blockquote", "figure", "details"];

/**
 * Where the body's intro ends: the index of its first `<h2>`, when that
 * heading sits at the top level of the body, so the HTML before it is a
 * complete fragment and the page can put the mobile contents box between
 * the two halves. 0 when there is no such point (no `<h2>`, or the first one
 * is inside a wrapper such as `.games-article`) — the box then goes above
 * the body instead.
 */
function findIntroEnd(html) {
  const index = html.search(/<h2[\s>]/i);
  if (index <= 0) return 0;
  const before = html.slice(0, index);
  const count = (re) => (before.match(re) || []).length;
  const balanced = BLOCK_CONTAINERS.every(
    (tag) =>
      count(new RegExp(`<${tag}[\\s>]`, "gi")) === count(new RegExp(`</${tag}>`, "gi")),
  );
  if (!balanced || !before.replace(/<[^>]+>/g, "").trim()) return 0;
  return index;
}

/** ~200wpm, rounded to the nearest minute (minimum 1) — derived from the
 * sanitized body text itself, not a CMS field. */
function estimateReadMinutes(contentHtml) {
  const words = contentHtml
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/**
 * Single-post detail read — `/api/v2/blog/{slug}` on our own CMS
 * (`CMS_API_URL`). The response already resolves `author` and `category` to
 * names, so both are returned verbatim (CLAUDE.md #10: components read the
 * CMS's field names as-is, no adapter layer) alongside the sanitized
 * `blog.body` and the derived reading-time estimate.
 */
export const getBlogPost = cache(async (slug) => {
  const payload = await apiGet(endpoints.blogPost(slug), {
    revalidate: REVALIDATE.blogPost,
  });
  if (!payload?.blog) return null;

  const { author, category, ...blog } = payload.blog;
  const { contentHtml, scopedStyle, styleBlocks } = processBody(blog.body, blog.slug, blog.updated_on);

  return {
    blog: { ...blog, body: contentHtml },
    author: author ?? null,
    category: category ?? null,
    // Sibling of `blog` in the payload, not nested under it — same category's
    // other posts: `{ category_name, tag_title, blogs: [{ id, name, slug }] }`.
    relatedBlogs: payload.related_blogs ?? null,
    // Also a sibling of `blog` — every blog endpoint (this one, authors,
    // categories, the index) now sends the full category list on its own
    // response, so no page needs a second call just to get it.
    categories: payload.categories ?? null,
    scopedStyle,
    styleBlocks,
    readMinutes: estimateReadMinutes(contentHtml),
    faqs: extractFaqs(blog.body),
    toc: extractToc(contentHtml),
    // Index into `blog.body` (the processed body above) where its intro ends.
    introEnd: findIntroEnd(contentHtml),
  };
});

/**
 * A blog author's profile plus their paginated post list — `/api/v2/blog/authors/{slug}`,
 * same CMS as `getBlogPost`. Returned verbatim (snake_case field names, CLAUDE.md #10):
 * `author.meta` carries the bio/socials, `author.blogs.data` the post list, and
 * `author.blogs.pagination` the page info. The author page's URL never carries the
 * page number (pagination swaps posts client-side via `lib/actions/blog-author.js`),
 * so `page` here is only ever called with 1 from the route and with the clicked
 * page number from that Server Action.
 */
export const getBlogAuthor = cache(async (slug, page = 1, q) => {
  const payload = await apiGet(endpoints.blogAuthor(slug, page, q), {
    revalidate: REVALIDATE.author,
  });
  return {
    author: payload?.author ?? null,
    // Sibling of `author` — same full category list every blog endpoint sends.
    categories: payload?.categories ?? null,
  };
});

/**
 * A blog category's name/description plus its paginated post list —
 * `/api/v2/blog/categories/{slug}`. Same shape as `getBlogAuthor`'s `blogs`
 * (CLAUDE.md #10, read verbatim): `category.meta.h1`/`description` for the
 * heading copy, `category.blogs.data`/`blogs.pagination` for the post list.
 * Unlike an author, a category has no avatar or socials.
 */
export const getBlogCategory = cache(async (slug, page = 1, q) => {
  const payload = await apiGet(endpoints.blogCategory(slug, page, q), {
    revalidate: REVALIDATE.category,
  });
  return {
    category: payload?.category ?? null,
    // Sibling of `category` — same full category list every blog endpoint sends.
    categories: payload?.categories ?? null,
  };
});

/**
 * Walks every page of a paginated blog listing and returns the first
 * page's payload with ALL posts in `{key}.blogs.data` (`pagination` stays
 * the first page's, so `per_page` and `last_page` still describe the
 * paging). Category and author pages render every post into the HTML,
 * off-page cards `hidden`, so crawlers see every post without page URLs
 * (TASTE.md §2.5). Requests go through `apiGet`'s throttle, one page at a
 * time.
 */
async function withAllPosts(getPage, slug, key) {
  const first = await getPage(slug, 1);
  if (!first[key]) return first;

  const lastPage = first[key].blogs?.pagination?.last_page ?? 1;
  const rest = [];
  for (let page = 2; page <= lastPage; page += 1) {
    rest.push(await getPage(slug, page));
  }
  const data = [first, ...rest].flatMap(
    (result) => result[key]?.blogs?.data ?? [],
  );

  return { ...first, [key]: { ...first[key], blogs: { ...first[key].blogs, data } } };
}

/** A category with every one of its posts (largest: 78 posts, 7 calls). */
export const getBlogCategoryWithAllPosts = cache((slug) =>
  withAllPosts(getBlogCategory, slug, "category"),
);

/** An author with every one of their posts. */
export const getBlogAuthorWithAllPosts = cache((slug) =>
  withAllPosts(getBlogAuthor, slug, "author"),
);

/**
 * The blog index's paginated post list — `/api/v2/blog`. Its `blogs.data`
 * items carry `category_name` instead of the nested `category` shape
 * `getBlogAuthor`/`getBlogCategory` return; every endpoint dates a post with
 * `updated_on` (the CMS renamed `published_at`, Dec 2026) — a real difference between CMS endpoints, not something to paper
 * over with an adapter (CLAUDE.md #10). Also carries `categories`, the full
 * category list with post counts (read by `getBlogCategories`).
 */
export const getBlogMain = cache(async (page = 1, q) => {
  const payload = await apiGet(endpoints.blogMain(page, q), {
    revalidate: REVALIDATE.main,
  });
  return payload ?? null;
});

/**
 * Every blog category that has posts, as the CMS sends it
 * (`{ id, name, slug, tag_title, blogs_count }`). There is no category index
 * endpoint; the full list rides along on the blog index response.
 */
export const getBlogCategories = cache(async () =>
  ((await getBlogMain(1))?.categories ?? []).filter((category) => category.slug && category.blogs_count > 0),
);

/**
 * Every published post as `{ slug, title }`. The CMS has no slug-index
 * endpoint with titles, so this walks the index listing page by page —
 * `last_page` comes from the first response. Requests go through `apiGet`'s
 * throttle, so the walk is paced rather than fanned out.
 */
export const getAllBlogPosts = cache(async () => {
  const first = await getBlogMain(1);
  const lastPage = first?.blogs?.pagination?.last_page ?? 1;
  const pages = [first];
  for (let page = 2; page <= lastPage; page += 1) {
    pages.push(await getBlogMain(page));
  }
  return pages.flatMap((payload) =>
    (payload?.blogs?.data ?? [])
      .filter((item) => item.slug)
      .map((item) => ({ slug: item.slug, title: item.title })),
  );
});

/** Every published post's slug, for `generateStaticParams`. */
export const getAllBlogSlugs = cache(async () =>
  (await getAllBlogPosts()).map((post) => post.slug),
);

/**
 * The page number in a `/blog/page/{n}` URL, or null when it is not a listing page 2+ (`1` lives at the listing's
 * own URL; `middleware.js` 301s `/page/1` there and 404s anything else, this
 * is the page's own guard behind it). See TASTE.md §2.5.
 */
export function parseListingPage(n) {
  if (!/^[1-9]\d*$/.test(n ?? "")) return null;
  const page = Number(n);
  return page >= 2 ? page : null;
}

import Text from "@/components/ui/Text";
import Box from "@/components/ui/Box";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import CourseFrameworksExplorer from "@/components/sections/course/v3/course-frameworks-explorer";
import CourseFrameworkInfographic from "@/components/sections/course/v3/course-framework-infographic";
import styles from "@/components/sections/course/v3/course-frameworks.module.css";
import { frameworkSlugs } from "@/lib/framework-slugs";

/**
 * "Proven Frameworks from Edstellar Subject Experts Your Team Will Learn in
 * This Training" — the framework library (v1 layout): heading and lead, then
 * the framework cards and their viewer (a client leaf).
 *
 * The card thumbnails and the infographics are rendered here, on the server,
 * and handed to the explorer as elements. `styles.fw` wraps both, since the
 * infographic CSS is scoped under it (the dialog is still its descendant).
 *
 * Data is the CMS `course_v3_frameworks` component, read verbatim: heading
 * (italic phrase in `<span>`), lead, noun, card_cta, items[] with title,
 * description, thumb (inline SVG) and `html`, the framework's whole
 * infographic as markup with its own diagram `<style>`; the base styles every
 * template shares live in `public/css/frameworks-base.css`, which the explorer
 * links once it loads a design (not render-blocking on page load). The title
 * is each item's key (`lib/framework-slugs.js`); `id` and `code` are not
 * used. That markup is ~25 KB a framework, almost all drawings
 * and CSS, so the page carries only its *text* — `frameworkText()` below,
 * ~1 KB, in the viewer panel where crawlers read it — and the viewer loads
 * the full design on demand (`lib/actions/course-framework.js`) when a card
 * is hovered or opened. An item with structured `diagram` fields instead is
 * drawn here by `CourseFrameworkInfographic`.
 *
 * Every item with a title gets a card; one without `html` (or `diagram`)
 * yet opens a viewer with just its header until the CMS adds it. With no
 * titled items the section renders nothing.
 */
export default function CourseFrameworks({ data, coursePath, children = null }) {
  const items = (data?.items ?? []).filter((it) => it.title);
  if (!data?.heading || !items.length) return null;
  const slugs = frameworkSlugs(items);

  return (
    <Section
      id="toolkit"
      className="scroll-mt-[calc(44px_+_var(--mobile-toc-h,0px))] border-t border-ink/10 @container lg:scroll-mt-[calc(4px_+_var(--mobile-toc-h,0px))]"
    >
      <RichHeading heading={data.heading} className="mb-3.5" />
      {data.lead && (
        <Text as="p" className="mb-6.5 max-w-[62ch] text-[16.5px] leading-[1.7] text-ink-muted">
          {data.lead}
        </Text>
      )}
      <Box className={styles.fw}>
        <CourseFrameworksExplorer
          coursePath={coursePath}
          data={{
            card_cta: data.card_cta,
            noun: data.noun,
            items: items.map(({ title, description, html }, i) => ({ slug: slugs[i], title, description, has_html: Boolean(html) })),
          }}
          thumbs={items.map((it, i) => (
            // Thumbnail art: inline SVG markup from the data; `.nx-fm > svg` styles it.
            <span key={slugs[i]} className="nx-fm" aria-hidden="true" dangerouslySetInnerHTML={{ __html: it.thumb ?? "" }} />
          ))}
          figures={items.map((it, i) =>
            it.html ? (
              // The infographic's text only; the explorer swaps in the full design.
              <Box key={slugs[i]} dangerouslySetInnerHTML={{ __html: frameworkText(it.html) }} />
            ) : it.diagram ? (
              <CourseFrameworkInfographic key={slugs[i]} item={it} />
            ) : null,
          )}
        />
      </Box>
      {/* Extra blocks that close the section, e.g. the tools card. */}
      {children}
    </Section>
  );
}

/** Tags kept in a framework's text: its headings, paragraphs and lists. */
const TEXT_TAGS = new Set(["h3", "p", "ul", "ol", "li", "b", "strong", "small", "br"]);

/** `html` without every element marked `aria-hidden="true"` (and its
 * content): the design's arrows, icons and connectors, decorative there and
 * empty once their drawing is stripped — an arrow `<li>` would otherwise
 * become an empty list item. Matches each opening tag to its own closing tag. */
function dropHidden(html) {
  const open = /<([a-z][a-z0-9]*)\b[^>]*\saria-hidden=["']true["'][^>]*>/i;
  let out = html;
  for (let m = out.match(open); m; m = out.match(open)) {
    const tag = m[1].toLowerCase();
    const start = m.index;
    let end = start + m[0].length;
    if (!m[0].endsWith("/>")) {
      const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
      re.lastIndex = end;
      for (let depth = 1, t; depth && (t = re.exec(out)); ) {
        if (t[0].endsWith("/>")) continue;
        depth += t[1] ? -1 : 1;
        end = re.lastIndex;
      }
    }
    out = out.slice(0, start) + out.slice(end);
  }
  return out;
}

/**
 * A framework's text from its CMS infographic markup: the same words, in
 * the same headings, paragraphs and lists, without the drawings (`<svg>`),
 * CSS (`<style>`) or layout wrappers, and with every attribute dropped
 * (classes, inline styles, ids — the full design reuses those ids). This is
 * what the page carries for crawlers; it is the content users see once the
 * design loads, not separate copy.
 *
 * Decorative parts (`aria-hidden`) go, as do list items left empty. Two
 * chips side by side (a status pill and an output pill: `<span>Unchecked</span>
 * <span>Unchecked result</span>`) get a " · " between them, so their words do
 * not run together as "Unchecked Unchecked result".
 */
function frameworkText(html) {
  return dropHidden(
    String(html)
      .replace(/<(style|svg|script)\b[\s\S]*?<\/\1>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, ""),
  )
    // Wrappers left empty (an icon box whose <svg> is gone).
    .replace(/<span\b[^>]*>\s*<\/span>/gi, "")
    // Adjacent inline chips: keep their texts apart.
    .replace(/<\/span>\s*<span\b/gi, "</span> · <span")
    .replace(/<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi, (_, close, tag) => {
      const name = tag.toLowerCase();
      // Step and box titles ("Ask", "The outcome") are labels inside the
      // framework, not headings: bold text, so the framework's own h3 title
      // is its only heading.
      if (name === "h4") return close ? "</b></p>" : "<p><b>";
      return TEXT_TAGS.has(name) ? `<${close}${name}>` : " ";
    })
    .replace(/\s+/g, " ")
    // A separator with nothing after it, or before a block, is not needed.
    .replace(/\s*·\s*(?=<\/?(?:li|ol|ul|p|h3|h4)>|$)/g, " ")
    .replace(/(<(?:li|ol|ul|p|h3|h4)>)\s*·\s*/g, "$1")
    // List items left empty, then lists left empty.
    .replace(/<li>\s*<\/li>/g, "")
    .replace(/<(ol|ul)>\s*<\/\1>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

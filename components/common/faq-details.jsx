import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Reveal from "@/components/common/reveal";
import { cn } from "@/lib/utils";
import { newTabProps } from "@/lib/links";

const EMAIL = /([\w.+-]+@[\w-]+\.[\w.]*\w)/;
const pad = (n) => String(n).padStart(2, "0");

/** An answer with email addresses as `mailto:` links and optional inline
 * links via `links: [{ text, href }]` — internal ones open in the same tab.
 * Content stays plain text for JSON-LD. */
function Answer({ text, links = [] }) {
  // Build a regex that matches emails OR any of the link texts
  const linkTexts = links.map((l) => l.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = linkTexts.length
    ? new RegExp(`(${EMAIL.source}|${linkTexts.join("|")})`)
    : EMAIL;

  return text.split(pattern).map((part, index) => {
    if (!part) return null;
    const inlineLink = links.find((l) => l.text === part);
    if (inlineLink) {
      return (
        <a key={index} href={inlineLink.href} title={inlineLink.title} {...(inlineLink.href.startsWith("/") ? {} : newTabProps(inlineLink.href))} className="font-semibold text-olive underline underline-offset-2">
          {part}
        </a>
      );
    }
    if (EMAIL.test(part)) {
      return (
        <a key={index} href={`mailto:${part}`} title="Click Here to Email Edstellar" className="border-b border-current text-olive">
          {part}
        </a>
      );
    }
    return part;
  });
}

/**
 * A numbered FAQ list of native `<details>` disclosures — they open and
 * close with no JavaScript, and every answer is in the HTML. The first
 * question starts open; a plus turns into a minus on a navy disc.
 *
 * `items`: `{ question, answer }[]` (plain-text answers). `startAt` numbers
 * from a later value and `openFirst={false}` keeps every item closed, for a
 * list split across columns.
 *
 * Design: corporate-training-pricing-v2 / Learning_Development_Resources
 * `.faq`, `details`, `.q`, `.pm`, `.a`.
 */
export default function FaqDetails({ items, className, startAt = 1, openFirst = true }) {
  if (!items?.length) return null;

  return (
    <Reveal className={cn("border-t border-ink/12", className)}>
      {items.map((item, index) => (
        <Box as="details" key={item.question} open={openFirst && index === 0} className="group border-b border-ink/12">
          <Box
            as="summary"
           
            className="flex cursor-pointer list-none items-start gap-4.5 py-5.5 transition-colors duration-200 hover:text-olive [&::-webkit-details-marker]:hidden"
          >
            <Text
              as="span"
              aria-hidden="true"
              className="flex-[0_0_24px] pt-1.25 font-mono text-[11px] leading-none font-medium tracking-widest text-olive"
            >
              {pad(index + startAt)}
            </Text>
            <Text as="h3" className="flex-1 text-[17px] leading-[1.4] font-medium tracking-[-0.015em] text-inherit">
              {item.question}
            </Text>
            <Box
              as="span"
              aria-hidden="true"
              className={cn(
                "relative size-7.5 flex-none rounded-full border border-ink/22 transition-[background-color,border-color,color] duration-250",
                "group-open:border-navy group-open:bg-navy group-open:text-lime",
                "before:absolute before:top-1/2 before:left-1/2 before:h-[1.5px] before:w-2.75 before:-translate-1/2 before:bg-current before:content-['']",
                "after:absolute after:top-1/2 after:left-1/2 after:h-[1.5px] after:w-2.75 after:-translate-1/2 after:rotate-90 after:bg-current after:transition-transform after:duration-250 after:content-[''] group-open:after:rotate-0",
              )}
            />
          </Box>
          <Text as="p" className="pr-0 pb-5.5 pl-10.5 text-[15.5px] leading-[1.8] sm:pr-12 sm:pb-6">
            <Answer text={item.answer} links={item.answer_links} />
          </Text>
        </Box>
      ))}
    </Reveal>
  );
}

import { ChevronDown } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";

/**
 * The article's contents on phones and tablets: a collapsed "Contents" box
 * between the intro and the first section, listing the `<h2>` sections only.
 * Desktop has the sticky rail instead (`BlogDetailToc`), so this is hidden
 * from `lg` up. A native `<details>`, so it opens and closes with no
 * JavaScript, and the links are in the page's HTML (audit L2).
 *
 * `items` is `getBlogPost`'s `toc`, already filtered to `h2`s by the page.
 */
export default function BlogDetailTocMobile({ items }) {
  if (!items?.length) return null;

  return (
    <Box
      as="details"
      className="group my-7 rounded-2xl border border-ink/12 bg-paper lg:hidden"
    >
      <Box
        as="summary"
        className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden"
      >
        <Text
          as="span"
          className="font-display text-[16px] leading-tight font-semibold text-ink"
        >
          Contents
        </Text>
        <Text
          as="span"
          className="flex items-center gap-2 font-mono text-[11px] leading-none uppercase tracking-[0.12em] text-ink-muted"
        >
          {items.length} sections
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="text-ink transition-transform duration-200 group-open:rotate-180"
          />
        </Text>
      </Box>

      <Box
        as="nav"
        aria-label="Article contents"
        className="border-t border-ink/12 px-5 pt-2 pb-3"
      >
        <Box as="ol" className="m-0 list-none p-0">
          {items.map((item) => (
            <Box as="li" key={item.id} className="border-b border-ink/8 last:border-b-0">
              <a
                href={`#${item.id}`}
                title={`Click here to jump to ${item.text}`}
                className="block py-2.5 font-body text-[14px] leading-[1.4] text-ink transition-colors hover:text-olive"
              >
                {item.text}
              </a>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

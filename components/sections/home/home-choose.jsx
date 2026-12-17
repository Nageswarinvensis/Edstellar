import Box from "@/components/ui/Box";
import { cn } from "@/lib/utils";
import Reveal from "@/components/common/reveal";
import HomeWrap from "@/components/sections/home/home-wrap";
import HomeSectionHead from "@/components/sections/home/home-section-head";

/**
 * "How to choose a learning and development partner." — a 3-column comparison
 * table: question | why it matters | how Edstellar answers (navy header).
 *
 * One markup for every screen: a real <table> from `md` up, and below it the
 * same table restyled as one card per row (question → why → answer, the
 * answer in a navy bar), with each cell's column name shown above it from
 * `data-label`. There used to be a second, aria-hidden card list for phones:
 * crawlers read the rows twice and its cards put the answer before the
 * question. The explicit `role`s keep the table a table for screen readers
 * where the cards' `display: block/flex` would otherwise drop it (Safari).
 *
 * Design: `edstellar-homepage-ld-solutions.html` → `#choose`
 * (`.cmp.ask`, thead navy on last th, `.split-head`).
 */
/** Column name above a cell, on the phone cards only. */
const CARD_LABEL =
  "max-md:before:mb-1 max-md:before:block max-md:before:font-mono max-md:before:text-[9px] max-md:before:font-medium max-md:before:uppercase max-md:before:tracking-[0.07em] max-md:before:content-[attr(data-label)]";

export default function HomeChoose({ data }) {
  if (!data?.rows?.length) return null;
  const { heading, lede, col_question, col_why, col_answer, rows } = data;

  return (
    <HomeWrap
      id="choose"
      aria-labelledby="choose-heading"
      className="scroll-mt-16 border-y border-ink/8 bg-white"
    >
      <HomeSectionHead id="choose-heading" heading={heading} lede={lede} />

      <Reveal className="md:overflow-x-auto">
        <Box
          as="table"
          role="table"
          className="w-full border-collapse text-[14px] max-md:block md:min-w-170 md:overflow-hidden md:rounded-[12px] md:border md:border-ink/12 md:bg-white"
        >
          {/* Column headers: visible in the table, read by screen readers on
              phones too (the cards show the names from data-label). */}
          <thead role="rowgroup" className="max-md:sr-only">
            <tr role="row">
              <Box
                as="th"
                role="columnheader"
                scope="col"
                className="border-b border-ink/8 bg-paper-warm px-4 py-3.5 text-left font-mono text-[10px] font-medium uppercase tracking-[0.07em] text-ink-muted"
              >
                {col_question}
              </Box>
              <Box
                as="th"
                role="columnheader"
                scope="col"
                className="border-b border-ink/8 bg-paper-warm px-4 py-3.5 text-left font-mono text-[10px] font-medium uppercase tracking-[0.07em] text-ink-muted"
              >
                {col_why}
              </Box>
              <Box
                as="th"
                role="columnheader"
                scope="col"
                className="bg-navy px-4 py-3.5 text-left font-mono text-[10px] font-medium uppercase tracking-[0.07em] text-lime"
              >
                {col_answer}
              </Box>
            </tr>
          </thead>
          <tbody role="rowgroup" className="max-md:flex max-md:flex-col max-md:gap-4">
            {rows.map((row, i) => (
              <tr
                key={i}
                role="row"
                className={cn(
                  "max-md:flex max-md:flex-col max-md:overflow-hidden max-md:rounded-[12px] max-md:border max-md:border-ink/12 max-md:bg-white",
                  i % 2 === 1 && "md:bg-paper-warm/40",
                )}
              >
                <Box
                  as="td"
                  role="cell"
                  data-label={col_question}
                  className={cn(
                    "px-4 align-top font-medium text-ink max-md:pt-3 max-md:pb-1.5 max-md:leading-normal max-md:before:text-ink-muted md:border-t md:border-ink/8 md:py-3.5",
                    CARD_LABEL,
                  )}
                >
                  {row.question}
                </Box>
                <Box
                  as="td"
                  role="cell"
                  data-label={col_why}
                  className={cn(
                    "px-4 align-top text-ink-muted max-md:pt-1.5 max-md:pb-3 max-md:text-[12px] max-md:leading-[1.55] max-md:before:text-ink-muted md:border-t md:border-ink/8 md:py-3.5",
                    CARD_LABEL,
                  )}
                >
                  {row.why}
                </Box>
                <Box
                  as="td"
                  role="cell"
                  data-label={col_answer}
                  className={cn(
                    "px-4 align-top font-semibold max-md:bg-navy max-md:py-3 max-md:leading-normal max-md:text-paper max-md:before:text-lime md:border-t md:border-ink/8 md:bg-paper-warm/60 md:py-3.5 md:text-ink",
                    CARD_LABEL,
                  )}
                >
                  {row.answer}
                </Box>
              </tr>
            ))}
          </tbody>
        </Box>
      </Reveal>
    </HomeWrap>
  );
}

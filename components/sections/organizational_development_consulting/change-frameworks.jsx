"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ArrowRight, ChevronDown } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";
import {
  Accordion,
  AccordionItem,
  AccordionContent,
} from "@/components/ui/accordion";

/**
 * "The frameworks and models behind Edstellar's change management consulting" —
 * one accordion row per established change model. Each row opens to the model's
 * one-line summary and the three phases Edstellar puts to work, each with a
 * subtitle and three worked examples. Every row's body is in the initial HTML
 * (base-ui keeps closed panels mounted), so it stays crawlable.
 *
 * Change-management-specific, so it lives in this page's own section folder
 * (TASTE.md §6.1).
 *
 * Design: `change-management-consulting (18).html` → `#frameworks`, `.mcards`,
 * `.acc`, `.acc-head`, `.acc-meta`, `.acc-panel`, `.muse-grid`, `.muse`.
 */

const MONO_LABEL = "font-mono text-[10px] leading-[1.7] tracking-[0.14em] uppercase";

/**
 * The design's own line icon per model, by `item.id` — the `.acc-ic` SVG from
 * each page's frameworks section. These are the designs' bespoke strokes, not a
 * library set, so each model shows exactly what its design draws. Anything
 * unmapped gets a neutral default.
 */
const ICON_PATHS = {
  // change-management-consulting
  lewin: (
    <>
      <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8" />
      <path d="M20 3v5h-5" />
      <path d="M20 12a8 8 0 0 1-13.7 5.6L4 16" />
      <path d="M4 21v-5h5" />
    </>
  ),
  kotter: <path d="M4 20h4v-4h4v-4h4v-4h4" />,
  bridges: (
    <>
      <path d="M3 16v-3M21 16v-3M3 13a9 5 0 0 1 18 0" />
      <path d="M3 16h18M8 16v-3M16 16v-3M12 13v3" />
    </>
  ),
  "kubler-ross": (
    <>
      <path d="M3 6C6 6 6 18 12 18s6-12 9-12" />
      <circle cx="3" cy="6" r="1" />
      <circle cx="21" cy="6" r="1" />
    </>
  ),
  rogers: (
    <>
      <circle cx="8" cy="9" r="2.6" />
      <circle cx="16" cy="9" r="2.6" />
      <path d="M3.5 19a4.5 4.5 0 0 1 9 0M11.5 19a4.5 4.5 0 0 1 9 0" />
    </>
  ),
  nudge: (
    <path d="M14 11V6a2 2 0 0 0-4 0v7l-2-1.5a1.8 1.8 0 0 0-2.4 2.6l3.4 4.2a4 4 0 0 0 3.1 1.5H16a3 3 0 0 0 3-3v-3a2 2 0 0 0-2-2z" />
  ),
  // ADKAR: change one person at a time — a person and a tick.
  adkar: (
    <>
      <circle cx="9" cy="7.5" r="3" />
      <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
      <path d="M15.5 11.5l2.2 2.2L22 9.4" />
    </>
  ),

  // culture-transformation-consulting
  schein: (
    <>
      <path d="M12 3l9 5-9 5-9-5 9-5z" />
      <path d="M3 13l9 5 9-5M3 16.5l9 5 9-5" />
    </>
  ),
  "competing-values": (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
      <path d="M12 3.5v17M3.5 12h17" />
    </>
  ),
  hofstede: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  "cultural-web": (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.6" />
    </>
  ),
  handy: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
      <path d="M9 3.5v17M15 3.5v17M3.5 9h17M3.5 15h17" />
    </>
  ),
  trompenaars: (
    <>
      <circle cx="9.2" cy="10" r="4.8" />
      <circle cx="14.8" cy="10" r="4.8" />
      <circle cx="12" cy="14.6" r="4.8" />
    </>
  ),

  // dei-consulting
  "thomas-ely": (
    <>
      <circle cx="9.2" cy="10" r="4.8" />
      <circle cx="14.8" cy="10" r="4.8" />
      <circle cx="12" cy="14.6" r="4.8" />
    </>
  ),
  gdib: (
    <>
      <path d="M4 20h16" />
      <path d="M7 20v-4M12 20v-8.5M17 20v-13" />
    </>
  ),
  "diversity-wheel": (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.6" />
    </>
  ),
  "psychological-safety": (
    <>
      <path d="M12 3l7 2.5v5.6c0 4.4-3 7.8-7 9.4-4-1.6-7-5-7-9.4V5.5z" />
      <path d="M9 12l2.2 2.2L15.5 10" />
    </>
  ),
  intersectionality: (
    <>
      <ellipse cx="9.6" cy="12" rx="3.9" ry="7.6" />
      <ellipse cx="14.4" cy="12" rx="3.9" ry="7.6" />
    </>
  ),
  "implicit-bias": (
    <>
      <path d="M12 4.6v15M6.5 19.6h11M4.6 8.6h14.8" />
      <path d="M4.6 8.6 2.5 13a2.1 2.1 0 0 0 4.2 0z" />
      <path d="M19.4 8.6 17.3 13a2.1 2.1 0 0 0 4.2 0z" />
      <circle cx="12" cy="5" r="1.25" />
    </>
  ),

  // strategic-workforce-planning-consulting
  "human-capital": (
    <>
      <path d="M12 21v-7" />
      <path d="M12 14c0-3-2-5-5-5 0 3 2 5 5 5z" />
      <path d="M12 12c0-3 2-6 6-6 0 3-2 6-6 6z" />
    </>
  ),
  "workforce-segmentation": (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
      <path d="M9 3.5v17M15 3.5v17M3.5 9h17M3.5 15h17" />
    </>
  ),
  "scenario-planning": (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
      <path d="M12 3.5v17M3.5 12h17" />
    </>
  ),
  "resource-based-view": (
    <>
      <path d="M12 3l9 5-9 5-9-5 9-5z" />
      <path d="M3 13l9 5 9-5M3 16.5l9 5 9-5" />
    </>
  ),
  "markov-modeling": (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="12" r="2" />
      <path d="M7 6h6a4 4 0 0 1 4 4v0M7 18h6a4 4 0 0 0 4-4" />
    </>
  ),

  // leadership-effectiveness-consulting
  situational: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
      <path d="M12 3.5v17M3.5 12h17" />
    </>
  ),
  transformational: (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="12" r="2" />
      <path d="M7 6h6a4 4 0 0 1 4 4v0M7 18h6a4 4 0 0 0 4-4" />
    </>
  ),
  servant: (
    <>
      <path d="M8 11l2.5-2.5a2 2 0 0 1 2.8 0L18 13" />
      <path d="M3 8l4-2 5 3M21 8l-4-2-2 1" />
      <path d="M7 13l3 3M10 16l2 2M13 18l2 1" />
    </>
  ),
  ei: (
    <>
      <path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5.8V15a3 3 0 0 0 4 2.8" />
      <path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5.8V15a3 3 0 0 1-4 2.8" />
      <path d="M12 4v14" />
    </>
  ),
  grow: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3.3" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22" />
    </>
  ),
  "five-practices": (
    <path d="M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10" />
  ),

  // organization-design-consulting
  star: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  congruence: (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="12" r="2" />
      <path d="M7 6h6a4 4 0 0 1 4 4v0M7 18h6a4 4 0 0 0 4-4" />
    </>
  ),
  mintzberg: (
    <>
      <path d="M12 3l9 17H3z" />
      <path d="M7.5 12h9M9.7 7.5h4.6" />
    </>
  ),
  weisbord: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
      <path d="M9 3.5v17M15 3.5v17M3.5 9h17M3.5 15h17" />
    </>
  ),
  mechanistic: (
    <>
      <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8" />
      <path d="M20 3v5h-5" />
      <path d="M20 12a8 8 0 0 1-13.7 5.6L4 16" />
      <path d="M4 21v-5h5" />
    </>
  ),
  greiner: (
    <>
      <path d="M3 6C6 6 6 18 12 18s6-12 9-12" />
      <circle cx="3" cy="6" r="1" />
      <circle cx="21" cy="6" r="1" />
    </>
  ),

  // employee-engagement-consulting
  "jd-r": (
    <>
      <path d="M12 4.6v15M6.5 19.6h11M4.6 8.6h14.8" />
      <path d="M4.6 8.6 2.5 13a2.1 2.1 0 0 0 4.2 0z" />
      <path d="M19.4 8.6 17.3 13a2.1 2.1 0 0 0 4.2 0z" />
      <circle cx="12" cy="5" r="1.25" />
    </>
  ),
  sdt: (
    <>
      <path d="M12 21v-7" />
      <path d="M12 14c0-3-2-5-5-5 0 3 2 5 5 5z" />
      <path d="M12 12c0-3 2-6 6-6 0 3-2 6-6 6z" />
    </>
  ),
  herzberg: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
      <path d="M12 3.5v17M3.5 12h17" />
    </>
  ),
  maslow: (
    <>
      <path d="M12 3l9 17H3z" />
      <path d="M7.5 12h9M9.7 7.5h4.6" />
    </>
  ),
  kahn: (
    <>
      <path d="M12 3l7 2.5v5.6c0 4.4-3 7.8-7 9.4-4-1.6-7-5-7-9.4V5.5z" />
      <path d="M9 12l2.2 2.2L15.5 10" />
    </>
  ),
  jcm: (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="12" r="2" />
      <path d="M7 6h6a4 4 0 0 1 4 4v0M7 18h6a4 4 0 0 0 4-4" />
    </>
  ),

  // performance-management-consulting
  mbo: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3.3" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22" />
    </>
  ),
  bsc: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
      <path d="M7 9h4M7 13h4M7 17h2" />
      <path d="M14.5 8.5l1.5 1.5 3-3" />
    </>
  ),
  okr: <path d="M4 20h4v-4h4v-4h4v-4h4" />,
  smart: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
      <path d="M12 3.5v17M3.5 12h17" />
    </>
  ),
  "goal-setting": (
    <>
      <path d="M4 18a8 8 0 1 1 16 0" />
      <path d="M12 18l4-5" />
      <circle cx="12" cy="18" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  "360-feedback": (
    <>
      <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8" />
      <path d="M20 3v5h-5" />
      <path d="M20 12a8 8 0 0 1-13.7 5.6L4 16" />
      <path d="M4 21v-5h5" />
    </>
  ),

  // succession-planning-consulting
  "leadership-pipeline": (
    <path d="M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10" />
  ),
  rothwell: (
    <>
      <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8" />
      <path d="M20 3v5h-5" />
      <path d="M20 12a8 8 0 0 1-13.7 5.6L4 16" />
      <path d="M4 21v-5h5" />
    </>
  ),
  "9-box": (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
      <path d="M9 3.5v17M15 3.5v17M3.5 9h17M3.5 15h17" />
    </>
  ),
  "70-20-10": (
    <>
      <path d="M4 20h16" />
      <path d="M7 20v-4M12 20v-8.5M17 20v-13" />
    </>
  ),
  "talent-review": (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
      <path d="M7 9h4M7 13h4M7 17h2" />
      <path d="M14.5 8.5l1.5 1.5 3-3" />
    </>
  ),
};

const DEFAULT_ICON = (
  <>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="1.6" />
  </>
);

/**
 * The row for one model. The heading (h3) holds only the model name; the
 * number and author sit beside it, outside the heading (audit L1: the h3
 * read "Model 01 Lewin's Change Model Kurt Lewin"). The trigger button is
 * inside the h3 and stretched over the whole row (`after:inset-0`), so the
 * row is still clickable everywhere and looks as before.
 */
function FrameworkTrigger({ item }) {
  return (
    <AccordionPrimitive.Header
      render={<div />}
      className="group/acc relative flex w-full items-center gap-4 px-[22px] py-[17px] text-left hover:bg-paper-warm has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-navy max-[640px]:gap-3.25 max-[640px]:px-4"
    >
        <Box
          as="span"
          aria-hidden="true"
          className="grid size-10 flex-none place-items-center rounded-[11px] bg-navy text-lime"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-[22px]"
          >
            {ICON_PATHS[item.id] ?? DEFAULT_ICON}
          </svg>
        </Box>

        <Box className="flex min-w-0 flex-1 flex-col gap-0.5">
          {item.model_no ? (
            <Text as="span" className={`${MONO_LABEL} text-ink-muted`}>
              {item.model_no}
            </Text>
          ) : null}
          <Text
            as="h3"
            className="font-display text-[16px] leading-[1.22] font-semibold text-ink"
          >
            <AccordionPrimitive.Trigger className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:content-['']">
              {item.name}
            </AccordionPrimitive.Trigger>
          </Text>
          {item.author ? (
            <Text
              as="span"
              className="font-mono text-[10.5px] leading-[1.4] tracking-[0.03em] text-ink-muted uppercase"
            >
              {item.author}
            </Text>
          ) : null}
        </Box>

        <ChevronDown
          size={20}
          strokeWidth={2}
          aria-hidden="true"
          className="flex-none text-ink-muted transition-transform duration-300 group-data-open/acc:rotate-180 group-data-open/acc:text-navy"
        />
    </AccordionPrimitive.Header>
  );
}

/** One phase: a lime top rule, title, subtitle and lime-bulleted examples. */
function PhaseColumn({ phase }) {
  return (
    <Box className="border-t-2 border-lime pt-2.75">
      <Text
        as="p"
        className="mb-0.75 font-display text-[12.5px] leading-[1.25] font-semibold text-ink"
      >
        {phase.title}
      </Text>
      {phase.subtitle ? (
        <Text as="p" className="text-[12px] leading-[1.45] text-ink-muted">
          {phase.subtitle}
        </Text>
      ) : null}
      {phase.examples?.length ? (
        <Box as="ul" className="mt-2.25 flex flex-col gap-1.25">
          {phase.examples.map((example) => (
            <Box
              as="li"
              key={example}
              className="relative pl-3.5 text-[11.5px] leading-[1.5] text-ink-muted"
            >
              <Box
                aria-hidden="true"
                className="absolute top-1.5 left-0 size-[5px] rounded-[1px] bg-lime"
              />
              {example}
            </Box>
          ))}
        </Box>
      ) : null}
    </Box>
  );
}

export default function ChangeFrameworks({ data }) {
  if (!data?.items?.length) return null;

  const { section_id, heading, description, items } = data;

  return (
    <Section
      id={section_id ?? "frameworks"}
      className="scroll-mt-20 border-t border-ink/12 bg-paper-warm"
    >
      <Box className="mb-11 max-w-[62ch]">
        <Reveal>
          <RichHeading
            heading={heading}
            className="text-[clamp(32px,4vw,40px)] leading-[1.08] hyphens-none"
            emphasisClassName="font-normal"
          />
        </Reveal>
        {description ? (
          <Reveal delay={1}>
            <Text
              as="p"
              className="mt-4 max-w-[60ch] text-[clamp(16px,1.2vw,18px)] leading-[1.7] text-ink-muted hyphens-none"
            >
              {description}
            </Text>
          </Reveal>
        ) : null}
      </Box>

      <Reveal delay={2}>
        {/* `hiddenUntilFound` keeps closed panels in the HTML (as the FAQ
            does), so every framework's content is crawlable. */}
        <Accordion
          hiddenUntilFound
          defaultValue={items[0] ? [items[0].id] : []}
          className="mx-auto flex max-w-[970px] flex-col gap-3"
        >
          {items.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              className="overflow-hidden rounded-[14px] border border-ink/12 border-l-[3px] border-l-lime bg-white shadow-sm"
            >
              <FrameworkTrigger item={item} />

              <AccordionContent className="pt-0.5 pr-6 pb-5.5 pl-[78px] max-[640px]:px-4">
                {item.description ? (
                  <Text
                    as="p"
                    className="mb-4.5 max-w-[660px] text-[13.5px] leading-[1.55] text-ink-muted"
                  >
                    {item.description}
                  </Text>
                ) : null}

                {item.phases?.length ? (
                  <Box className="grid grid-cols-3 gap-6 max-[640px]:grid-cols-1 max-[640px]:gap-3.5">
                    {item.phases.map((phase) => (
                      <PhaseColumn key={phase.title} phase={phase} />
                    ))}
                  </Box>
                ) : null}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>

      {/* Section footer — static design caption tying every model back to
          Edstellar's 5A method. Hardcoded by design: the same line sits under
          the frameworks accordion on every OD sub-page and the CMS does not
          carry it. */}
      <Reveal delay={3}>
        <Box className="mt-9 flex items-center justify-center gap-2.5 text-center">
          <ArrowRight
            size={18}
            strokeWidth={2}
            aria-hidden="true"
            className="flex-none text-ink"
          />
          <Text
            as="p"
            className="font-display text-[clamp(15px,1.4vw,17px)] leading-[1.3] font-bold tracking-[-0.01em] text-ink"
          >
            Every framework feeds the Edstellar{" "}
            <Text
              as="span"
              className="font-serif text-[1.08em] leading-[1.3] font-normal italic"
            >
              5A method
            </Text>
          </Text>
        </Box>
      </Reveal>
    </Section>
  );
}

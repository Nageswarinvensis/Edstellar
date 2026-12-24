"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { Clock, List } from "lucide-react";

import Box from "@/components/ui/Box";
import LabelText from "@/components/common/label-text";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";
import ModulePractice, { hasModulePractice } from "@/components/sections/course/v3/module-practice";
import {
  Accordion,
  AccordionItem,
  AccordionContent,
} from "@/components/ui/accordion";

const BAND_CLASSES = {
  learn: "bg-green-50 text-green-700",
  practice: "bg-blue-50 text-blue-600",
  apply: "bg-violet-50 text-violet-600",
};

// Decimal hours, as the course designs and the duration total write them:
// "4 h", "2.5 h" (never "2.30 h", which reads as 2.3 hours — audit L1).
// Up to two decimals, so a quarter hour would show as "2.25 h".
function formatHours(hours) {
  return `${Number(hours.toFixed(2))} h`;
}

function ModuleStat({ icon: Icon, iconClassName, children }) {
  return (
    <Text
      as="span"
      className="inline-flex items-center gap-1.5 font-mono text-[11.5px] whitespace-nowrap text-ink/70"
    >
      <Icon size={14} className={cn("flex-none", iconClassName)} aria-hidden="true" />
      {children}
    </Text>
  );
}

function ModuleMeta({ module }) {
  const hasHours = Number.isFinite(module.hours);

  return (
    <Box as="span" className="flex items-center gap-2.5">
      {module.topics ? (
        <>
          <ModuleStat icon={List} iconClassName="text-blue-600">
            {module.topics} topics
          </ModuleStat>
          {hasHours ? (
            <Box
              as="span"
              className="h-4.25 w-px flex-none bg-ink/12"
              aria-hidden="true"
            />
          ) : null}
        </>
      ) : null}
      {hasHours ? (
        <ModuleStat icon={Clock} iconClassName="text-amber-600">
          {/* A fixed minimum width (the mono font's "~2.5 h") so "~4 h" and
              "~2.5 h" take the same space and the rows still line up. */}
          <Box as="span" className="inline-block min-w-[6ch]">
            ~{formatHours(module.hours)}
          </Box>
        </ModuleStat>
      ) : null}
    </Box>
  );
}

function ModuleExpandIcon({ className }) {
  return (
    <Box
      as="span"
      aria-hidden="true"
      className={cn(
        "relative flex size-7.5 flex-none items-center justify-center rounded-full border border-ink/22 transition-[transform,background-color,border-color,color] duration-300 group-data-open/mod-trigger:rotate-[135deg] group-data-open/mod-trigger:border-navy group-data-open/mod-trigger:bg-navy group-data-open/mod-trigger:text-lime",
        className,
      )}
    >
      <span className="absolute h-px w-3.5 bg-current" />
      <span className="absolute h-3.5 w-px bg-current" />
    </Box>
  );
}

/**
 * One line at `sm+` — number, title, meta stats, expand toggle — matching
 * the design's compact `.eds-mod-row`. Below `sm` the meta stats drop to
 * their own line under the title rather than force the row to wrap, since
 * the design's own mobile breakpoint (1023px) does the same.
 */
function ModuleTrigger({ module }) {
  // The header is a plain div and only the title sits in the <h3>, so the
  // heading outline reads "Prompt Foundations" rather than
  // "01Prompt Foundations4 topics". The trigger's `after:` overlay stretches
  // over the whole row to keep it one click target; the number, icon and
  // meta are siblings of the heading, not part of it.
  return (
    <AccordionPrimitive.Header
      render={<div />}
      className="group/mod-trigger relative flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-3.5 sm:px-5"
    >
      <Box className="flex items-start gap-3 sm:contents">
        <Text
          as="span"
          className="w-6 flex-none pt-0.5 font-mono text-[11.5px] tracking-[0.06em] text-ink-muted sm:pt-0"
        >
          {module.number}
        </Text>

        <Text
          as="h3"
          className="min-w-0 flex-1 font-display text-[15px] leading-[1.5] font-bold tracking-[-0.015em] text-ink"
        >
          <AccordionPrimitive.Trigger
            title={`Expand ${module.title} module to view topics`}
            className="block w-full cursor-pointer text-left outline-none after:absolute after:inset-0 after:content-[''] sm:truncate">
            {module.title}
          </AccordionPrimitive.Trigger>
        </Text>

        <ModuleExpandIcon className="pointer-events-none sm:order-last" />
      </Box>

      <Box className="pl-9 sm:pl-0">
        <ModuleMeta module={module} />
      </Box>
    </AccordionPrimitive.Header>
  );
}

function phaseId(phase) {
  return typeof phase === "string" ? phase.trim().toLowerCase() : "";
}

/**
 * "All modules" plus one chip per distinct `learning_phase`, in the order
 * the phases first appear. No chip bar when the modules don't span at least
 * two phases — a single-phase filter would hide nothing.
 */
function buildPhaseFilters(modules = []) {
  const phases = new Map();
  for (const module of modules) {
    const id = phaseId(module.learning_phase);
    if (id && !phases.has(id)) phases.set(id, module.learning_phase.trim());
  }
  if (phases.size < 2) return [];

  return [
    { id: "all", label: "All modules" },
    ...[...phases].map(([id, label]) => ({ id, label })),
  ];
}

/**
 * Curriculum's interactive body: a focus-area filter and the module
 * accordion. Kept as the smallest client leaf — the section heading, lede,
 * and method diagram around it stay server-rendered.
 *
 * Design: `.focus-bar`, `#modList`, `.mod`, `.mod-head`, `.mod-body`.
 */
export default function CurriculumModules({ modules, topic }) {
  const [activeFilter, setActiveFilter] = useState("all");
  const filters = useMemo(() => buildPhaseFilters(modules), [modules]);
  const filtersRef = useRef(null);

  // Center the active filter chip in its scroll container — matches the
  // page-level TOC chip bar's behavior above it. Triggered directly from the
  // click handler (not a `useEffect` watching `activeFilter`) so it only ever
  // runs in response to a real click: an effect fires on mount too, and since
  // this bar sits below the fold on load, `scrollIntoView` would drag the
  // whole page down to it instead of just centering the chip within its own
  // strip.
  function selectFilter(id) {
    setActiveFilter(id);
    filtersRef.current
      ?.querySelector(`[data-filter="${id}"]`)
      ?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
  }

  // Publishes this bar's own height as a CSS var, same pattern as PageToc's
  // `--mobile-toc-h` — module anchors (`#mod-N`) need to clear the header,
  // the mobile TOC chip bar, AND this filter bar, since all three can be
  // stacked and sticky at once.
  useEffect(() => {
    const bar = filtersRef.current;
    if (!bar || typeof ResizeObserver === "undefined") return;

    const setHeight = () => {
      document.documentElement.style.setProperty(
        "--module-filter-h",
        `${bar.offsetHeight}px`,
      );
    };

    const observer = new ResizeObserver(setHeight);
    observer.observe(bar);
    setHeight();

    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--module-filter-h");
    };
  }, [filters]);

  if (!modules?.length) return null;

  return (
    <Box>
      {filters?.length ? (
        <Box
          ref={filtersRef}
          className="no-scrollbar sticky top-[calc(68px_+_var(--mobile-toc-h,0px))] z-10 -mx-1 mb-7 flex flex-nowrap gap-2.5 overflow-x-auto bg-paper px-1 py-3 md:flex-wrap md:overflow-visible"
        >
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              title={
                filter.id === "all"
                  ? `Click here to view all ${topic ? `${topic} ` : ""}training modules`
                  : `Click here to view ${topic ? `${topic} ` : ""}training modules in the ${filter.label.toLowerCase()} stage`
              }
              data-filter={filter.id}
              // A filter toggle: which stage is showing.
              aria-pressed={activeFilter === filter.id}
              onClick={() => selectFilter(filter.id)}
              className={cn(
                "flex flex-none cursor-pointer items-center gap-1.75 rounded-full border px-3.25 py-1.75 font-mono text-[10.5px] tracking-[0.08em] whitespace-nowrap uppercase transition-colors duration-200",
                activeFilter === filter.id
                  ? "border-navy bg-navy text-lime"
                  : "border-ink/22 text-ink-muted hover:border-navy hover:text-ink",
              )}
            >
              {filter.label}
              {filter.id === "all" ? (
                <Text
                  as="span"
                  className={cn(
                    "grid size-4.5 place-items-center rounded-full font-mono text-[9px] normal-case",
                    activeFilter === "all"
                      ? "bg-white/20 text-lime"
                      : "bg-ink/8 text-ink-muted",
                  )}
                >
                  {modules.length}
                </Text>
              ) : null}
            </button>
          ))}
        </Box>
      ) : null}

      <Accordion
        multiple
        hiddenUntilFound
        className="w-full overflow-hidden rounded-2xl border border-ink/12 bg-white"
      >
        {modules.map((module) => {
          const visible =
            activeFilter === "all" ||
            phaseId(module.learning_phase) === activeFilter;

          return (
            <AccordionItem
              key={module.number}
              id={`mod-${module.number}`}
              value={module.number}
              className={cn(
                "scroll-mt-[calc(68px_+_var(--mobile-toc-h,0px)_+_var(--module-filter-h,0px)_+_16px)] border-b border-ink/10 last:border-b-0",
                !visible && "hidden",
              )}
            >
              <ModuleTrigger module={module} />

              {/* Phones: the trigger's own 16px on both sides, so the panel
                  uses the card's full width. sm and up: left padding =
                  trigger padding + `w-6` number + gap (20+24+14), so the
                  panel starts on the title's first letter. Change those
                  together. */}
              <AccordionContent className="border-t border-ink/8 bg-paper-warm/50 px-4 pt-5.5 pb-5.5 sm:pr-6 sm:pl-14.5">
                {/* With practice details, the lab moves into ModulePractice below. */}
                {module.lab?.description && !hasModulePractice(module) ? (
                  <Text
                    as="p"
                    className="mb-3.5 max-w-[44rem] text-[13.5px] leading-[1.6] text-ink-muted"
                  >
                    {module.lab.description}
                  </Text>
                ) : null}

                {module.learning_phase ? (
                  <Text
                    as="span"
                    className={cn(
                      "mb-3.5 inline-block rounded-[5px] px-2.25 py-1 font-mono text-[9.5px] font-medium tracking-[0.1em] uppercase",
                      BAND_CLASSES[module.learning_phase.toLowerCase()],
                    )}
                  >
                    {module.learning_phase}
                  </Text>
                ) : null}

                {/* The module's topics: a list, not one heading per topic. */}
                <Box as="ul" className="m-0 grid list-none grid-cols-1 gap-x-10 gap-y-4.5 p-0 sm:grid-cols-2">
                  {module.subtitles?.map((subtitle, subtitleIndex) => (
                    <Box as="li" key={subtitle} className="flex gap-1">
                      <Text
                        as="span"
                        className="flex-none font-display text-sm font-semibold text-ink-muted"
                      >
                        {String.fromCharCode(97 + subtitleIndex)})
                      </Text>
                      <LabelText
                        as="span"
                        className="block font-display text-sm font-semibold text-ink"
                      >
                        {subtitle}
                      </LabelText>
                    </Box>
                  ))}
                </Box>

                <ModulePractice module={module} />
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </Box>
  );
}

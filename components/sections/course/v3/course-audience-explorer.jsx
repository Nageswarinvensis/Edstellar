"use client";

import { useId, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

import Box from "@/components/ui/Box";
import LabelText from "@/components/common/label-text";
import Text from "@/components/ui/Text";
import CtaButton from "@/components/common/cta-button";
import { cn } from "@/lib/utils";

const MONO_KEY = "font-mono text-[10.5px] leading-normal font-semibold tracking-[0.1em] uppercase";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

/** Arrow-key movement inside a row of tabs (wraps at both ends). */
function arrowIndex(event, index, count) {
  if (event.key === "ArrowRight" || event.key === "ArrowDown") return (index + 1) % count;
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") return (index - 1 + count) % count;
  if (event.key === "Home") return 0;
  if (event.key === "End") return count - 1;
  return null;
}

/**
 * Opens a curriculum module's accordion when its focus chip is followed — the
 * chip's `#mod-XX` link scrolls there, this expands it. Same markup contract
 * as the design's script: Base UI's accordion item, header `h3 > button`.
 */
function openModule(number) {
  const item = document.getElementById(`mod-${number}`);
  const panel = item?.querySelector('[data-slot="accordion-content"]');
  if (panel?.hidden) item.querySelector("h3 button")?.click();
}

/**
 * The interactive part of `CourseAudience`: an Industry/Department lens
 * switch, the lens's team list and the selected team's panel, then the CTA.
 *
 * Every lens's list and every team's panel is in the server HTML — inactive
 * ones carry `hidden` — so crawlers read the whole section (memory: tabs
 * render every panel). State only decides which are visible.
 *
 * `moduleNumbers` are the curriculum modules on this page: a focus chip links
 * only to one that exists, otherwise it renders as plain text.
 */
export default function CourseAudienceExplorer({ data, moduleNumbers = [] }) {
  // Pairs each lens tab with its panel (aria-controls / aria-labelledby).
  const uid = useId().replace(/[^\w-]/g, "");
  const { lenses = [] } = data;
  const [lens, setLens] = useState(lenses[0]?.key);
  // The selected team per lens, so switching back keeps the earlier pick.
  const [picked, setPicked] = useState({});
  const lensRefs = useRef([]);
  const itemRefs = useRef({});
  const panelRefs = useRef({});

  const available = new Set(moduleNumbers);

  function chooseLens(key) {
    setLens(key);
  }

  function pick(lensKey, index) {
    setPicked((p) => ({ ...p, [lensKey]: index }));
    // Narrow screens stack the list over the panel: bring the panel in view.
    if (window.matchMedia("(max-width: 899px)").matches) {
      requestAnimationFrame(() =>
        panelRefs.current[`${lensKey}-${index}`]?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }

  if (!lenses.length) return null;

  return (
    <Box className="grid gap-4.5">
      {/* Lens switch */}
      <Box className="flex flex-wrap items-center gap-3.5">
        <Text as="span" className={cn(MONO_KEY, "tracking-[0.12em] text-ink-muted")}>
          {data.lens_label}
        </Text>
        <Box role="tablist" aria-label={data.lens_label} className="inline-flex gap-1 rounded-full bg-paper-cream/70 p-1">
          {lenses.map((l, i) => {
            const on = l.key === lens;
            return (
              <button
                key={l.key}
                ref={(el) => (lensRefs.current[i] = el)}
                type="button"
                role="tab"
                id={`${uid}-lens-tab-${l.key}`}
                aria-controls={`${uid}-lens-panel-${l.key}`}
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                onClick={() => chooseLens(l.key)}
                onKeyDown={(e) => {
                  const n = arrowIndex(e, i, lenses.length);
                  if (n === null) return;
                  e.preventDefault();
                  chooseLens(lenses[n].key);
                  lensRefs.current[n]?.focus();
                }}
                className={cn(
                  "cursor-pointer rounded-full px-4 py-2 font-body text-sm font-semibold transition-colors duration-200",
                  FOCUS,
                  on ? "bg-navy text-white" : "text-ink-muted hover:text-navy",
                )}
              >
                {l.label}
              </button>
            );
          })}
        </Box>
      </Box>

      {lenses.map((l) => {
        const sel = picked[l.key] ?? 0;
        return (
          <Box
            key={l.key}
            role="tabpanel"
            id={`${uid}-lens-panel-${l.key}`}
            aria-labelledby={`${uid}-lens-tab-${l.key}`}
            hidden={l.key !== lens}
            className="grid grid-cols-1 gap-4 @min-[820px]:grid-cols-[minmax(0,290px)_minmax(0,1fr)] @min-[820px]:items-start"
          >
            {/* Team list: a column on wide screens, a sideways pill row below 820px */}
            <Box
              role="tablist"
              aria-label={`Teams by ${l.label.toLowerCase()}`}
              className="no-scrollbar grid gap-1.5 @max-[819px]:flex @max-[819px]:overflow-x-auto @max-[819px]:pb-0.5"
            >
              {l.items.map((item, i) => {
                const on = i === sel;
                const id = `au-${l.key}-${i}`;
                return (
                  <button
                    key={item.title}
                    ref={(el) => (itemRefs.current[id] = el)}
                    type="button"
                    role="tab"
                    id={`${id}-tab`}
                    aria-selected={on}
                    aria-controls={`${id}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => pick(l.key, i)}
                    onKeyDown={(e) => {
                      const n = arrowIndex(e, i, l.items.length);
                      if (n === null) return;
                      e.preventDefault();
                      setPicked((p) => ({ ...p, [l.key]: n }));
                      itemRefs.current[`au-${l.key}-${n}`]?.focus();
                    }}
                    className={cn(
                      "group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl border-[1.5px] px-3 py-2.5 text-left transition-colors duration-200",
                      "@max-[819px]:w-auto @max-[819px]:flex-none @max-[819px]:grid-cols-[auto_auto] @max-[819px]:rounded-full @max-[819px]:py-1.5 @max-[819px]:pr-3.5 @max-[819px]:pl-1.5",
                      FOCUS,
                      on ? "border-navy bg-navy" : "border-ink/12 bg-white hover:border-navy",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-7 place-items-center rounded-lg font-mono text-[11px] font-bold text-navy",
                        on ? "bg-lime" : "bg-lime-soft/60",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <b className={cn("font-display text-[15px] leading-[1.3] font-semibold", on ? "text-white" : "text-navy")}>
                      {item.title}
                    </b>
                    <ArrowRight
                      size={14}
                      strokeWidth={2.2}
                      aria-hidden="true"
                      className={cn("transition-opacity duration-200 @max-[819px]:hidden", on ? "text-lime opacity-100" : "opacity-0")}
                    />
                  </button>
                );
              })}
            </Box>

            {/* Panels */}
            <Box>
              {l.items.map((item, i) => {
                const id = `au-${l.key}-${i}`;
                return (
                  <Box
                    as="article"
                    key={item.title}
                    ref={(el) => (panelRefs.current[`${l.key}-${i}`] = el)}
                    id={`${id}-panel`}
                    role="tabpanel"
                    aria-labelledby={`${id}-tab`}
                    hidden={i !== sel}
                    className="grid scroll-mt-24 gap-2 rounded-[18px] border-[1.5px] border-ink/12 bg-white px-6 py-5.5 max-sm:px-4.5"
                  >
                    <Text as="h3" className="text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] text-navy">
                      {item.heading}
                    </Text>
                    <Text as="p" className="mb-2 text-[15.5px] leading-[1.6] text-ink">
                      {item.summary}
                    </Text>

                    {item.cases?.length > 0 && (
                      <>
                        {/* Repeated on every team: a label, not a heading. */}
                        <LabelText className={cn(MONO_KEY, "mb-2.5 text-olive")}>
                          {data.cases_heading}{" "}
                          {data.cases_note && (
                            <span className="font-body font-medium tracking-normal normal-case text-ink-muted">
                              {data.cases_note}
                            </span>
                          )}
                        </LabelText>
                        <Box as="ul" className="m-0 grid list-none border-t border-ink/12 p-0">
                          {item.cases.map((c) => (
                            <li
                              key={c.text}
                              className="flex items-center justify-between gap-3 border-b border-ink/12 py-2.5 @max-[639px]:flex-col @max-[639px]:items-start @max-[639px]:gap-1.5"
                            >
                              <Text as="span" className="text-sm leading-[1.45] font-medium text-ink">
                                {c.text}
                              </Text>
                              {c.tag && (
                                <Text
                                  as="span"
                                  className="flex-none rounded-full bg-lime-soft/60 px-2 py-0.75 font-mono text-[10px] tracking-[0.08em] text-olive uppercase"
                                >
                                  {c.tag}
                                </Text>
                              )}
                            </li>
                          ))}
                        </Box>
                      </>
                    )}

                    {item.modules?.length > 0 && (
                      <Box className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                        <Text as="span" className={cn(MONO_KEY, "mr-1 text-olive")}>
                          {data.modules_heading}
                        </Text>
                        {item.modules.map((m) => {
                          const chip = "inline-flex items-baseline gap-1.5 rounded-full border border-ink/15 bg-white px-2.5 py-1.25 font-body text-[13px] font-semibold text-ink";
                          const inner = (
                            <>
                              <b className="font-mono text-[11px] text-olive">{m.number}</b>
                              {m.label}
                            </>
                          );
                          return available.has(m.number) ? (
                            <a
                              key={m.number}
                              href={`#mod-${m.number}`}
                              title={m.title}
                              onClick={() => openModule(m.number)}
                              className={cn(chip, FOCUS, "transition-colors duration-200 hover:border-navy")}
                            >
                              {inner}
                            </a>
                          ) : (
                            <span key={m.number} title={m.title} className={chip}>
                              {inner}
                            </span>
                          );
                        })}
                      </Box>
                    )}
                  </Box>
                );
              })}
            </Box>
          </Box>
        );
      })}

      {data.cta?.heading && (
        <Box className="flex flex-wrap items-center justify-between gap-4 rounded-full bg-navy py-3.5 pr-4 pl-5.5 @max-[639px]:rounded-2xl">
          <Text as="p" className="font-display text-[16.5px] leading-[1.4] font-semibold text-white">
            {data.cta.heading}
          </Text>
          {data.cta.label && (
            <CtaButton
              color="lime"
              arrow
              render={<a href={data.cta.href || "#apply"} />}
              title={data.cta.title}
              className="max-sm:whitespace-normal max-sm:text-center"
            >
              {data.cta.label}
            </CtaButton>
          )}
        </Box>
      )}
    </Box>
  );
}

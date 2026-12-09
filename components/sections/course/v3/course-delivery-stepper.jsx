"use client";

import { useRef, useState } from "react";
import { ArrowRight, Award, Check, Clock, Code, Laptop, MessageSquare, Target } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

import styles from "./course-delivery.module.css";

/** `stages[].icon` names → icons. */
const ICONS = {
  "message-square": MessageSquare,
  clock: Clock,
  target: Target,
  code: Code,
  laptop: Laptop,
  award: Award,
};

const MONO_KEY = "font-mono text-[10px] leading-normal font-semibold tracking-[0.1em] uppercase";

/** Arrow-key movement inside a row of tabs/radios (wraps at both ends). */
function arrowIndex(event, index, count) {
  if (event.key === "ArrowRight" || event.key === "ArrowDown") return (index + 1) % count;
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") return (index - 1 + count) % count;
  if (event.key === "Home") return 0;
  if (event.key === "End") return count - 1;
  return null;
}

/**
 * The interactive part of `CourseDelivery`: format tabs, a team-scale
 * switch, six stage tabs and the selected stage's panel.
 *
 * Every stage panel and every format/scale variant is in the server HTML —
 * the inactive ones carry `hidden` — so crawlers read the whole section
 * (memory: tabs render every panel). State only decides which are visible.
 */
export default function CourseDeliveryStepper({ data }) {
  const { formats = [], scales = [], stages = [] } = data;
  const [fmt, setFmt] = useState(formats[0]?.key);
  const [scale, setScale] = useState(scales[0]?.key);
  const [stage, setStage] = useState(0);
  // Bumped on every format/scale change: re-keys the visible variants so
  // their highlight flash replays (the design's `is-fx-*`).
  const [flash, setFlash] = useState({ kind: null, n: 0 });

  const stepRefs = useRef([]);
  const fmtRefs = useRef([]);
  const scaleRefs = useRef([]);

  const fmtItem = formats.find((f) => f.key === fmt) ?? formats[0];
  const scaleItem = scales.find((s) => s.key === scale) ?? scales[0];

  function chooseFmt(key) {
    setFmt(key);
    setFlash((f) => ({ kind: "fmt", n: f.n + 1 }));
  }
  function chooseScale(key) {
    setScale(key);
    setFlash((f) => ({ kind: "scale", n: f.n + 1 }));
  }
  function goStage(i) {
    const next = Math.max(0, Math.min(stages.length - 1, i));
    setStage(next);
    // On narrow screens the steps scroll sideways: bring the new one in view.
    const el = stepRefs.current[next];
    const row = el?.closest("ol");
    if (row && row.scrollWidth > row.clientWidth) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
  }

  function onKey(event, index, items, refs, choose) {
    const next = arrowIndex(event, index, items.length);
    if (next === null) return;
    event.preventDefault();
    choose(next);
    refs.current[next]?.focus();
  }

  const flashClass = (kind) =>
    flash.kind === kind ? (kind === "fmt" ? styles.flashFmt : styles.flashScale) : undefined;
  const flashKey = (kind) => (flash.kind === kind ? flash.n : 0);

  if (!stages.length) return null;

  return (
    <Box className="mt-2 grid gap-4.5">
      {/* Controls: format tabs (left) and team scale (right) */}
      <Box className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-ink/12">
        <Box role="tablist" aria-label="Delivery format" className="flex flex-wrap">
          {formats.map((f, i) => {
            const on = f.key === fmt;
            return (
              <button
                key={f.key}
                ref={(el) => (fmtRefs.current[i] = el)}
                type="button"
                role="tab"
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                onClick={() => chooseFmt(f.key)}
                onKeyDown={(e) => onKey(e, i, formats, fmtRefs, (n) => chooseFmt(formats[n].key))}
                className="group relative mr-5.5 cursor-pointer px-1.5 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                <Text as="span" className={cn("mb-1.25 block text-[10px] tracking-[0.14em] font-mono uppercase text-ink-muted", styles.dotFmt)}>
                  {f.kicker}
                </Text>
                <Text
                  as="span"
                  className={cn(
                    "font-display text-base leading-normal font-semibold tracking-[-0.01em] transition-colors duration-200 group-hover:text-ink",
                    on ? "text-ink" : "text-ink-muted",
                  )}
                >
                  {f.label}
                </Text>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -bottom-px left-0 h-0.5 bg-lime transition-[width] duration-300",
                    on ? "w-full" : "w-0",
                  )}
                />
              </button>
            );
          })}
        </Box>

        <Box className="flex flex-wrap items-center gap-2.5 pb-2.5">
          <Text as="span" className={cn(MONO_KEY, "tracking-[0.12em] text-ink-muted", styles.dotScale)}>
            {data.scale_label}
          </Text>
          <Box role="radiogroup" aria-label={data.scale_label} className="inline-flex max-w-full flex-wrap gap-0.75 rounded-full bg-paper-cream/70 p-0.75">
            {scales.map((s, i) => {
              const on = s.key === scale;
              return (
                <button
                  key={s.key}
                  ref={(el) => (scaleRefs.current[i] = el)}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  tabIndex={on ? 0 : -1}
                  onClick={() => chooseScale(s.key)}
                  onKeyDown={(e) => onKey(e, i, scales, scaleRefs, (n) => chooseScale(scales[n].key))}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1.5 font-body text-[13px] leading-normal font-semibold whitespace-nowrap max-sm:px-2.5 @max-[359px]:px-2 @max-[359px]:text-xs @max-[359px]:leading-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
                    on ? "bg-navy text-white" : "text-ink-muted",
                  )}
                >
                  {s.label}
                </button>
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* Stage tabs: six across, a sideways scroller below 820px */}
      <Box
        as="ol"
        role="tablist"
        aria-label="Delivery stages"
        className="no-scrollbar relative m-0 grid list-none grid-cols-6 gap-2 p-0 @max-[819px]:flex @max-[819px]:snap-x @max-[819px]:snap-proximity @max-[819px]:overflow-x-auto"
      >
        {stages.map((st, i) => {
          const Icon = ICONS[st.icon];
          const on = i === stage;
          const done = i < stage;
          return (
            <li key={st.name} className="@max-[819px]:w-37.5 @max-[819px]:flex-none @max-[819px]:snap-start">
              <button
                ref={(el) => (stepRefs.current[i] = el)}
                type="button"
                role="tab"
                id={`dl-step-${i}`}
                aria-selected={on}
                aria-controls={`dl-panel-${i}`}
                tabIndex={on ? 0 : -1}
                onClick={() => goStage(i)}
                onKeyDown={(e) => onKey(e, i, stages, stepRefs, goStage)}
                className={cn(
                  "grid size-full cursor-pointer grid-cols-[auto_1fr] content-start items-center gap-x-2 gap-y-1 rounded-[14px] border-[1.5px] p-3 text-left transition-colors duration-200 [grid-template-areas:'ic_n'_'b_b'_'s_s'] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
                  on ? "border-navy bg-navy" : "border-ink/12 bg-white hover:border-navy",
                )}
              >
                <span
                  className={cn(
                    "grid size-7.5 place-items-center rounded-[9px] text-navy [grid-area:ic]",
                    on || done ? "bg-lime" : "bg-lime-soft/60",
                  )}
                >
                  {Icon && <Icon size={16} strokeWidth={2} aria-hidden="true" />}
                </span>
                <span className={cn("justify-self-end font-mono text-[11px] font-bold [grid-area:n]", on ? "text-white/70" : "text-ink-muted")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <b className={cn("mt-1.5 font-display text-[15px] font-semibold [grid-area:b]", on ? "text-white" : "text-navy")}>
                  {st.name}
                </b>
                <small className={cn("font-body text-xs leading-[1.4] [grid-area:s]", on ? "text-white/70" : "text-ink-muted")}>
                  {st.summary}
                </small>
              </button>
            </li>
          );
        })}
      </Box>

      {/* Panel */}
      <Box className="rounded-[18px] border-[1.5px] border-ink/12 bg-white px-6 py-5.5 max-sm:px-4.5">
        <Box className="mb-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-dashed border-ink/12 pb-3">
          <Text as="p" className="font-display text-sm leading-[1.7] font-semibold text-navy">
            {/* Every format and scale tag is in the HTML (crawlers read them
                all); only the selected one shows, re-keyed so it flashes. */}
            {formats.map((f) =>
              f.key === fmtItem?.key ? (
                <span key={`f-${f.key}-${flashKey("fmt")}`} className={cn(styles.tagFmt, flashClass("fmt"))}>
                  {f.tag}
                </span>
              ) : (
                <span key={`f-${f.key}`} hidden>
                  {f.tag}
                </span>
              ),
            )}{" "}
            {data.context}{" "}
            {scales.map((sc) =>
              sc.key === scaleItem?.key ? (
                <span key={`s-${sc.key}-${flashKey("scale")}`} className={cn(styles.tagScale, flashClass("scale"))}>
                  {sc.tag}
                </span>
              ) : (
                <span key={`s-${sc.key}`} hidden>
                  {sc.tag}
                </span>
              ),
            )}
          </Text>
          <Text as="p" className={cn(MONO_KEY, "flex gap-3.5 tracking-[0.08em] text-ink-muted")}>
            <span className={styles.dotFmt}>{data.format_legend}</span>
            <span className={styles.dotScale}>{data.scale_legend}</span>
          </Text>
        </Box>

        {stages.map((st, i) => (
          <Box
            as="article"
            key={st.name}
            id={`dl-panel-${i}`}
            role="tabpanel"
            aria-labelledby={`dl-step-${i}`}
            hidden={i !== stage}
            className={cn("grid gap-2", styles.panelIn)}
          >
            <Text as="span" className={cn(MONO_KEY, "text-[10.5px] tracking-[0.12em] text-ink-muted")}>
              Stage {String(i + 1).padStart(2, "0")} of {String(stages.length).padStart(2, "0")} · {st.name}
            </Text>
            <Text as="h3" className="text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] text-navy">
              {st.title}
            </Text>
            <Text as="p" className="mb-2 max-w-[80ch] text-[15px] leading-[1.6] text-ink">
              {st.intro}
            </Text>

            <Box className="grid grid-cols-1 gap-2.5 @min-[760px]:grid-cols-3">
              <Variants
                notes={st.format_notes}
                items={formats}
                active={fmt}
                kind="fmt"
                keyLabel={(f) => f.tag}
                flashKey={flashKey("fmt")}
                flashClass={flashClass("fmt")}
              />
              <Variants
                notes={st.scale_notes}
                items={scales}
                active={scale}
                kind="scale"
                keyLabel={(s) => s.label}
                flashKey={flashKey("scale")}
                flashClass={flashClass("scale")}
              />
              <Variants
                notes={st.coordination_notes}
                items={scales}
                active={scale}
                kind="scale"
                keyLabel={() => "Coordination"}
                flashKey={flashKey("scale")}
                flashClass={flashClass("scale")}
              />
            </Box>

            {st.benefits?.length > 0 && (
              <Box className="mt-1.5 grid grid-cols-1 gap-2 @min-[760px]:grid-cols-2">
                {st.benefits.map((b) => (
                  <Text
                    as="p"
                    key={b.label}
                    className="flex items-start gap-2.5 rounded-xl bg-lime-soft/35 px-3.5 py-3 text-sm leading-normal text-ink"
                  >
                    <span className="mt-0.5 grid size-5 flex-none place-items-center rounded-full bg-navy text-lime">
                      <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <span>
                      <b className={cn(MONO_KEY, "mb-0.5 block text-olive")}>{b.label}</b>
                      {b.text}
                    </span>
                  </Text>
                ))}
              </Box>
            )}

            <Box className="mt-2.5 flex justify-between gap-2.5 border-t border-ink/12 pt-3">
              <button
                type="button"
                onClick={() => goStage(i - 1)}
                disabled={i === 0}
                className="inline-flex cursor-pointer items-center gap-1.75 rounded-full border border-ink/15 bg-white px-3.5 py-1.75 font-body text-[13px] font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-default disabled:opacity-40"
              >
                <ArrowRight size={14} strokeWidth={2.2} className="rotate-180" aria-hidden="true" />
                Previous stage
              </button>
              <button
                type="button"
                onClick={() => goStage(i + 1)}
                disabled={i === stages.length - 1}
                className="inline-flex cursor-pointer items-center gap-1.75 rounded-full border border-navy bg-navy px-3.5 py-1.75 font-body text-[13px] font-semibold text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-default disabled:opacity-40"
              >
                {i === stages.length - 1 ? "Last stage" : `Next: ${stages[i + 1].name}`}
                <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/**
 * One slot of a stage: a card per format (or per scale), only the active one
 * visible. All are rendered so every variant is in the page's HTML.
 */
function Variants({ notes = {}, items, active, kind, keyLabel, flashKey, flashClass }) {
  return (
    <Box>
      {items.map((item) =>
        notes[item.key] ? (
          <Box
            key={item.key === active ? `${item.key}-${flashKey}` : item.key}
            hidden={item.key !== active}
            className={cn(
              "box-border grid h-full content-start gap-1 rounded-[14px] border px-4 py-3.5",
              kind === "fmt" ? styles.varFmt : styles.varScale,
              item.key === active && flashClass,
            )}
          >
            <Text as="span" className={cn(MONO_KEY, kind === "fmt" ? cn("text-olive", styles.dotFmt) : cn(styles.scaleText, styles.dotScale))}>
              {keyLabel(item)}
            </Text>
            <b className="font-display text-[15px] font-semibold text-navy">{item.note_title}</b>
            <Text as="p" className="text-[13.5px] leading-[1.55] text-ink">
              {notes[item.key]}
            </Text>
          </Box>
        ) : null,
      )}
    </Box>
  );
}

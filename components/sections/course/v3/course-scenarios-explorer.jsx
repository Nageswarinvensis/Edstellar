"use client";

import { useState } from "react";
import { ArrowRight, ArrowUpRight, FlaskConical, MessageSquare, Users } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import CourseStepViewer, {
  CapabilityCard,
  FOCUS,
  MONO_KEY,
  StepHead,
  Worksheet,
} from "@/components/sections/course/v3/course-step-viewer";
import { cn } from "@/lib/utils";

const two = (n) => String(n).padStart(2, "0");

/**
 * The module a scenario's "Explore Module" link goes to. Read from the
 * "Module NN" the reader actually sees (the module title, then the link
 * label), so the link always matches its text; `module.number` is only a
 * fallback. The CMS `module.number` has drifted from the label before —
 * Agentic AI's were all one too high, so "Module 01" opened #mod-02.
 */
function scenarioModule(s) {
  for (const text of [s.module?.title, s.capability?.link_label]) {
    const match = /\bModule\s+0*(\d+)\b/i.exec(text || "");
    if (match) return two(match[1]);
  }
  return s.module?.number ? two(s.module.number) : null;
}

/** Opens a curriculum module's accordion (Base UI item, header `h3 > button`). */
function openModule(number) {
  const item = document.getElementById(`mod-${number}`);
  if (!item) return;
  const panel = item.querySelector('[data-slot="accordion-content"]');
  if (panel?.hidden) item.querySelector("h3 button")?.click();
  item.scrollIntoView({ behavior: "smooth", block: "start" });
}

/**
 * The interactive part of `CourseScenarios`: the scenario cards and their
 * full-screen "Scenario library" viewer (`CourseStepViewer`), with
 * Practice / Discuss / Reflect steps per scenario.
 *
 * Practice: picking an approach reveals the question the instructor puts to
 * the group. Discuss: two readings to choose between, then the instructor
 * prompt. Reflect: a scratch worksheet (never saved or sent).
 *
 * `moduleNumbers` are the curriculum modules on this page: "Explore Module"
 * appears only for one that exists.
 */
export default function CourseScenariosExplorer({ data, moduleNumbers = [] }) {
  const { items = [] } = data;
  // Per scenario: the chosen approach and the chosen reading.
  const [choice, setChoice] = useState({});
  const [reading, setReading] = useState({});
  const available = new Set(moduleNumbers);
  const scenarioModules = items.map(scenarioModule);
  if (!items.length) return null;

  return (
    <CourseStepViewer
      items={items}
      noun={data.noun || "Scenario"}
      label={data.viewer_label}
      stepLabels={data.step_labels ?? ["Practice", "Discuss", "Reflect"]}
      hashPrefix="scenario-"
      returnId="lab"
      renderCards={({ cur, open, cardRef }) => (
        <Box as="ul" className="m-0 grid list-none grid-cols-1 gap-3.5 p-0 @min-[520px]:grid-cols-2 @min-[820px]:grid-cols-3">
          {items.map((s, i) => (
            <li key={s.title}>
              <button
                ref={cardRef(i)}
                type="button"
                aria-haspopup="dialog"
                onClick={(e) => {
                  open(i, e.currentTarget);
                }}
                className="group flex h-full w-full cursor-pointer text-left font-[inherit] flex-col overflow-hidden rounded-2xl border-[1.5px] border-ink/12 bg-white text-inherit no-underline transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.75 hover:border-navy hover:shadow-[0_16px_30px_-20px_rgba(10,22,40,0.45)] focus-visible:-translate-y-0.75 focus-visible:border-navy focus-visible:outline-none"
              >
                <span className="relative grid aspect-[16/8.4] place-items-center border-b border-ink/12 bg-paper-warm">
                  <span className="absolute top-3 left-3 grid h-5.5 min-w-7.5 place-items-center rounded-full bg-navy px-2 font-mono text-[11px] font-semibold text-lime">
                    {two(i + 1)}
                  </span>
                  {s.image && (
                    <img
                      src={s.image}
                      alt={s.image_alt || s.title}
                      title={s.image_alt || s.title}
                      width={480}
                      height={250}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-[72%] transition-transform duration-300 group-hover:scale-104"
                    />
                  )}
                </span>
                <span className="flex flex-1 flex-col gap-1.5 px-4 pt-3.5">
                  <span className="font-mono text-[10.5px] tracking-[0.08em] text-ink-muted uppercase">{s.kicker}</span>
                  <b className="font-display text-[16.5px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink">{s.title}</b>
                  <span className="flex-1 font-body text-[13.5px] leading-normal text-ink-muted">{s.summary}</span>
                  <span className="-mx-4 mt-2.5 flex items-center justify-between border-t border-ink/12 px-4 py-3 font-body text-[13px] font-semibold text-ink group-hover:text-olive">
                    {data.card_cta}
                    <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </Box>
      )}
      renderContext={(s, i, { close }) => (
        <>
          <Text as="p" className="mb-2 font-mono text-[11px] leading-normal font-semibold tracking-[0.1em] text-olive uppercase">
            {s.module?.title}
          </Text>
          <Text as="h3" className="mb-2 text-[clamp(24px,2.6vw,34px)] leading-[1.12] font-semibold tracking-[-0.03em]">
            {s.title}
          </Text>
          <Text as="p" className="mb-4.5 text-[15px] leading-[1.55] text-ink-muted">
            {s.summary}
          </Text>

          {s.situation?.quote && (
            <Box as="figure" className="m-0 rounded-2xl bg-paper-warm px-4.5 py-4">
              <Text as="span" className={cn(MONO_KEY, "text-ink-muted")}>{s.situation.heading}</Text>
              <Box className="mt-2.5 flex items-start gap-3.5">
                {data.speaker_image && (
                  <img
                    src={data.speaker_image}
                    alt={data.speaker_image_alt || s.situation.speaker || ""}
                    title={data.speaker_image_alt || s.situation.speaker || undefined}
                    width={56}
                    height={56}
                    // Inside the closed dialog: lazy, so React does not add a
                    // <link rel="preload"> that competes with the hero (LCP).
                    loading="lazy"
                    decoding="async"
                    className="size-14 flex-none"
                  />
                )}
                <blockquote className="m-0">
                  <Text as="p" className="mb-1.5 font-serif text-[20px] leading-[1.4] text-ink italic max-sm:text-lg max-sm:leading-[1.4]">
                    {s.situation.quote}
                  </Text>
                  <cite className="font-body text-[12.5px] text-ink-muted not-italic">{s.situation.speaker}</cite>
                </blockquote>
              </Box>
            </Box>
          )}

          {(s.format || s.lab) && (
            <Text as="p" className="my-3.5 flex flex-wrap gap-1.5">
              {s.format && (
                <Pill>
                  <Users size={13} strokeWidth={2} aria-hidden="true" />
                  {s.format}
                </Pill>
              )}
              {s.lab && (
                <Pill>
                  <FlaskConical size={13} strokeWidth={2} aria-hidden="true" />
                  {s.lab}
                </Pill>
              )}
            </Text>
          )}

          {s.capability && (
            <CapabilityCard heading={s.capability.heading} text={s.capability.text}>
              {scenarioModules[i] && available.has(scenarioModules[i]) && (
                <a
                  href={`#mod-${scenarioModules[i]}`}
                  onClick={(e) => {
                    e.preventDefault();
                    const n = scenarioModules[i];
                    close({ focus: false, hash: `mod-${n}`, then: () => openModule(n) });
                  }}
                  className={cn("inline-flex w-fit items-center gap-1.25 font-body text-[13.5px] font-semibold whitespace-nowrap text-olive underline underline-offset-3", FOCUS)}
                >
                  {s.capability.link_label}
                  <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                </a>
              )}
            </CapabilityCard>
          )}
        </>
      )}
      renderStep={(s, i, k) => {
        if (k === 0) {
          const picked = choice[i];
          const opt = s.practice?.options?.[picked];
          return (
            <>
              <StepHead heading={s.practice?.heading} intro={s.practice?.intro} />
              <Box role="group" aria-label={data.choice_label} className="grid gap-2">
                {s.practice?.options?.map((o, n) => {
                  const on = picked === n;
                  return (
                    <button
                      key={o.label}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setChoice((c) => ({ ...c, [i]: n }))}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl border-[1.5px] px-4 py-3.25 text-left font-body text-[14.5px] font-semibold text-ink transition-colors duration-200 hover:border-navy",
                        FOCUS,
                        on ? "border-navy bg-lime-soft/20" : "border-ink/15 bg-white",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid size-4.5 flex-none place-items-center rounded-full border-2",
                          on ? "border-navy" : "border-olive",
                        )}
                      >
                        {on && <span className="size-2 rounded-full bg-navy" />}
                      </span>
                      {o.label}
                    </button>
                  );
                })}
              </Box>
              <Box className="mt-3.5" aria-live="polite">
                {opt ? (
                  <Box className="rounded-r-xl border-l-4 border-lime bg-paper px-4 py-3.5">
                    <Text as="span" className={cn(MONO_KEY, "text-ink-muted")}>
                      {data.answer_heading} · {opt.label}
                    </Text>
                    <Text as="p" className="mt-1 font-display text-base leading-[1.45] text-ink">{opt.question}</Text>
                  </Box>
                ) : (
                  <Text as="p" className="rounded-xl border-[1.5px] border-dashed border-ink/15 px-4 py-3.5 text-[13.5px] leading-normal text-ink-muted">
                    {data.choice_hint}
                  </Text>
                )}
              </Box>
              {/* The questions behind each approach, for crawlers and for
                  anyone reading without making a choice. */}
              <Box hidden>
                {s.practice?.options?.map((o) => (
                  <p key={o.label}>
                    {o.label}: {o.question}
                  </p>
                ))}
              </Box>
            </>
          );
        }
        if (k === 1) {
          return (
            <>
              <StepHead heading={s.discuss?.heading} intro={s.discuss?.intro} />
              <Box className="relative mb-3.5 grid gap-2.5 min-[640px]:grid-cols-2 min-[640px]:gap-5.5">
                {s.discuss?.readings?.map((r, n) => {
                  const on = reading[i] === n;
                  return (
                    <button
                      key={r.title}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setReading((c) => ({ ...c, [i]: n }))}
                      className={cn(
                        "grid cursor-pointer content-start gap-1.5 rounded-[14px] border-[1.5px] px-4 py-3.5 text-left transition-colors duration-200 hover:border-navy",
                        FOCUS,
                        on ? "border-navy bg-lime-soft/20" : "border-ink/15 bg-white",
                      )}
                    >
                      <span className={cn(MONO_KEY, "tracking-[0.1em] text-olive")}>{r.label}</span>
                      <b className="font-display text-[15px] leading-[1.4] text-ink">{r.title}</b>
                      <ul className="m-0 list-disc pl-4.5 font-body text-[13px] leading-normal text-ink-muted">
                        {r.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
                {s.discuss?.readings?.length === 2 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 left-1/2 z-1 hidden size-7.5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-navy font-mono text-[10.5px] text-lime min-[640px]:grid"
                  >
                    vs
                  </span>
                )}
              </Box>
              {s.discuss?.prompt && (
                <Box className="flex gap-3 rounded-xl bg-navy px-4 py-3.5 text-white">
                  <MessageSquare size={16} strokeWidth={2} className="mt-0.5 flex-none text-lime" aria-hidden="true" />
                  <Box>
                    <Text as="span" className={cn(MONO_KEY, "text-lime")}>{s.discuss.prompt_heading}</Text>
                    <Text as="p" className="mt-1 font-display text-[15px] leading-[1.45] text-white">{s.discuss.prompt}</Text>
                  </Box>
                </Box>
              )}
            </>
          );
        }
        return (
          <>
            <StepHead heading={s.reflect?.heading} intro={s.reflect?.intro} />
            <Worksheet heading={s.reflect?.sheet_heading} title={s.reflect?.sheet_title} fields={s.reflect?.fields} note={s.reflect?.note} />
          </>
        );
      }}
    />
  );
}

function Pill({ children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-white px-2.75 py-1.25 font-body text-[12.5px] font-semibold text-ink">
      {children}
    </span>
  );
}

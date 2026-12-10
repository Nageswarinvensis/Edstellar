"use client";

import { ArrowRight, Check, MessageCircleQuestion } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import CourseStepViewer, {
  CapabilityCard,
  Fine,
  MONO_KEY,
  StepHead,
  Worksheet,
} from "@/components/sections/course/v3/course-step-viewer";
import { cn } from "@/lib/utils";

const two = (n) => String(n).padStart(2, "0");

/** Bar colour and label colour per responsibility state (see the data file). */
const LEVEL = {
  current: { bar: "bg-navy", text: "text-navy" },
  past: { bar: "bg-lime-soft", text: "text-ink" },
  all: { bar: "bg-linear-to-b from-lime to-lime-soft", text: "text-ink" },
  "": { bar: "bg-ink/8", text: "text-ink-muted" },
};
/** Bars step up in height: Configures < Reviews < Owns. */
const BAR_H = ["h-3.5", "h-6.5", "h-9.5"];

/**
 * The interactive part of `CourseFit`: the cohort cards and their
 * full-screen "Learning fit" viewer (`CourseStepViewer`), with Learn /
 * Practice / Apply steps per cohort.
 */
export default function CourseFitExplorer({ data }) {
  const { cohorts = [] } = data;
  if (!cohorts.length) return null;

  return (
    <CourseStepViewer
      items={cohorts}
      noun={data.noun || "Cohort"}
      label={data.viewer_label}
      stepLabels={data.step_labels ?? ["Learn", "Practice", "Apply"]}
      hashPrefix="learning-fit-"
      returnId="fit"
      renderCards={({ cur, open, cardRef }) => (
        <Box as="ul" className="m-0 grid list-none grid-cols-1 gap-3.5 p-0 @min-[520px]:grid-cols-2 @min-[820px]:grid-cols-3 @min-[820px]:gap-4">
          {cohorts.map((c, i) => {
            const on = i === cur;
            return (
              <li key={c.title}>
                <a
                  ref={cardRef(i)}
                  href={`#learning-fit-${two(i + 1)}`}
                  aria-haspopup="dialog"
                  onClick={(e) => {
                    e.preventDefault();
                    open(i, e.currentTarget);
                  }}
                  className={cn(
                    "group flex h-full flex-col overflow-hidden rounded-2xl border-[1.5px] bg-white text-inherit no-underline transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.75 hover:border-navy hover:shadow-[0_16px_30px_-20px_rgba(10,22,40,0.45)] focus-visible:-translate-y-0.75 focus-visible:border-navy focus-visible:outline-none",
                    on ? "border-olive" : "border-ink/12",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-42 place-items-center border-b border-ink/12 transition-colors duration-250 group-hover:bg-lime-soft/35 group-focus-visible:bg-lime-soft/35 @max-[519px]:h-35",
                      on ? "bg-lime-soft/35" : "bg-paper-warm",
                    )}
                  >
                    {c.image && (
                      <img
                        src={c.image}
                        alt={c.image_alt || c.title}
                        title={c.image_alt || c.title}
                        width={480}
                        height={270}
                        loading="lazy"
                        decoding="async"
                        className="block h-33 w-auto max-w-[90%] transition-transform duration-300 group-hover:scale-104 @max-[519px]:h-27.5"
                      />
                    )}
                  </span>
                  <span className="flex flex-1 flex-col gap-1.5 px-4 pt-3.5">
                    <span className="flex items-center justify-between font-mono text-[10.5px] tracking-[0.08em] text-ink-muted uppercase">
                      {c.kicker}
                      {on ? (
                        <span className="grid size-4.5 place-items-center rounded-full bg-olive text-white" aria-hidden="true">
                          <Check size={11} strokeWidth={3} />
                        </span>
                      ) : (
                        <ArrowRight size={14} strokeWidth={2.2} className="text-olive" aria-hidden="true" />
                      )}
                    </span>
                    <b className="font-display text-[17.5px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink">{c.title}</b>
                    <span className="flex-1 font-body text-[13.5px] leading-normal text-ink-muted">{c.summary}</span>
                    <span className="-mx-4 mt-2.5 flex items-center justify-between border-t border-ink/12 px-4 py-3 font-body text-[13px] font-semibold text-ink group-hover:text-olive">
                      {data.card_cta}
                      <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </Box>
      )}
      renderContext={(c) => (
        <>
          <Text as="p" className="mb-2 font-mono text-[11px] leading-normal font-semibold tracking-[0.1em] text-olive uppercase">
            {c.label}
          </Text>
          <Text as="h3" className="mb-2 text-[clamp(24px,2.6vw,34px)] leading-[1.12] font-semibold tracking-[-0.03em]">
            {c.title}
          </Text>
          <Text as="p" className="mb-4.5 text-[15px] leading-[1.55] text-ink-muted">
            {c.description}
          </Text>
          {c.image && (
            <Box className="mt-4 mb-3 grid place-items-center rounded-2xl bg-lime-soft/35 pt-2.5 pb-1">
              <img
                src={c.image}
                alt={c.image_alt || c.title}
                title={c.image_alt || c.title}
                width={480}
                height={270}
                loading="lazy"
                decoding="async"
                className="block h-auto w-[min(44%,200px)]"
              />
            </Box>
          )}
          {c.responsibility && (
            <Box className="mb-3 grid gap-2.5 rounded-[14px] border border-ink/12 bg-white px-4 py-3.5">
              <Text as="span" className={cn(MONO_KEY, "text-ink-muted")}>{c.responsibility.heading}</Text>
              {/* Bars and labels in separate rows, so a label that wraps
                  never lifts its bar off the shared baseline. */}
              <Box className="grid grid-cols-3 items-end gap-x-1.5 gap-y-1.5">
                {c.responsibility.levels.map((l, k) => (
                  <i
                    key={l.label}
                    aria-hidden="true"
                    className={cn("block rounded-t-md rounded-b-[3px]", BAR_H[k] ?? BAR_H[2], (LEVEL[l.state] ?? LEVEL[""]).bar)}
                  />
                ))}
                {c.responsibility.levels.map((l) => (
                  <span
                    key={l.label}
                    className={cn("self-start text-center font-body text-[12.5px] leading-snug font-semibold", (LEVEL[l.state] ?? LEVEL[""]).text)}
                  >
                    {l.label}
                  </span>
                ))}
              </Box>
              <Text as="p" className="text-[13.5px] leading-normal text-ink">{c.responsibility.note}</Text>
            </Box>
          )}
          {c.capability && <CapabilityCard heading={c.capability.heading} text={c.capability.text} />}
        </>
      )}
      renderStep={(c, i, k) => {
        if (k === 0) {
          return (
            <>
              <StepHead heading={c.learn?.heading} intro={c.learn?.intro} />
              <Box as="ol" className="m-0 mt-4 grid list-none gap-2.5 p-0">
                {c.learn?.topics?.map((t, n) => (
                  <li key={t.title} className="flex items-start gap-3.5 rounded-[14px] border border-ink/12 bg-white px-4 py-3.5">
                    <span className="grid size-8.5 flex-none place-items-center rounded-full bg-lime-soft font-mono text-xs font-bold text-navy">{two(n + 1)}</span>
                    <span>
                      <b className="mb-0.75 block font-display text-base font-semibold text-navy">{t.title}</b>
                      <Text as="span" className="text-sm leading-[1.55] text-ink-muted">{t.text}</Text>
                    </span>
                  </li>
                ))}
              </Box>
            </>
          );
        }
        if (k === 1) {
          return (
            <>
              <StepHead heading={c.practice?.heading} intro={c.practice?.intro} />
              {c.practice?.case && (
                <Box className="mt-4 mb-3.5 rounded-[14px] border border-ink/12 bg-paper p-4">
                  <Text as="p" className="text-[15px] leading-[1.65] text-ink-muted">
                    <span className={cn(MONO_KEY, "text-ink-muted")}>{c.practice.case_heading}</span>
                    <br />
                    {c.practice.case}
                  </Text>
                </Box>
              )}
              {c.practice?.questions?.length > 0 && (
                <Box className="flex gap-3 rounded-xl bg-navy px-4 py-3.5 text-white">
                  <MessageCircleQuestion size={18} strokeWidth={2} className="mt-0.5 flex-none text-lime" aria-hidden="true" />
                  <Box>
                    <Text as="span" className={cn(MONO_KEY, "text-lime")}>{c.practice.questions_heading}</Text>
                    <Box as="ol" className="mt-1.5 grid list-decimal gap-1.5 pl-4.5">
                      {c.practice.questions.map((q) => (
                        <li key={q} className="font-body text-sm leading-normal">{q}</li>
                      ))}
                    </Box>
                  </Box>
                </Box>
              )}
              {c.practice?.note && <Fine>{c.practice.note}</Fine>}
            </>
          );
        }
        return (
          <>
            <StepHead heading={c.apply?.heading} intro={c.apply?.intro} />
            <Worksheet heading={c.apply?.sheet_heading} title={c.apply?.sheet_title} fields={c.apply?.fields} note={c.apply?.note} />
          </>
        );
      }}
    />
  );
}

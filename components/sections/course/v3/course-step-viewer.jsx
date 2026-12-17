"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";

import Box from "@/components/ui/Box";
import LabelText from "@/components/common/label-text";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

export const MONO_KEY = "font-mono text-[10.5px] leading-normal font-semibold tracking-[0.12em] uppercase";
export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";
const two = (n) => String(n).padStart(2, "0");

/**
 * Cards that open a full-screen step viewer — shared by `CourseFit`
 * ("Learning fit") and `CourseScenarios` ("Scenario library").
 *
 * The viewer is a native `<dialog>` (modal, focus-trapped, Esc closes). Each
 * item has a context column and three steps; the header pages between items,
 * the footer between steps (and on to the next item after the last step);
 * ← / → do the same from the keyboard. `#{hashPrefix}02` opens item 02 on
 * load, and closing returns the URL to `#{returnId}`.
 *
 * Every item pane and every step is in the server HTML — the inactive ones
 * carry `hidden` — so crawlers read the whole section (memory: tabs render
 * every panel).
 *
 * The caller renders the parts that differ:
 * - `renderCards({ cur, open, cardRef })` — the card grid; call
 *   `open(i, event.currentTarget)` from a card and pass `cardRef(i)` as its ref.
 * - `renderContext(item, i, { close })` — the pane's left column;
 *   `close({ focus: false, hash, then })` leaves to another target.
 * - `renderStep(item, i, k)` — step `k`'s panel content.
 */
export default function CourseStepViewer({
  items,
  noun = "Item",
  label,
  stepLabels,
  hashPrefix,
  returnId,
  renderCards,
  renderContext,
  renderStep,
}) {
  // Pairs each step tab with its panel (aria-controls / aria-labelledby).
  const uid = useId().replace(/[^\w-]/g, "");
  const [cur, setCur] = useState(0);
  const [step, setStep] = useState(0);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const bodyRef = useRef(null);
  const cardRefs = useRef([]);
  const openerRef = useRef(null);
  const lastStep = stepLabels.length - 1;

  const base = () => window.location.pathname + window.location.search;

  function show(i) {
    const next = (i + items.length) % items.length;
    setCur(next);
    setStep(0);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    window.history.replaceState(null, "", `${base()}#${hashPrefix}${two(next + 1)}`);
  }

  function open(i, opener) {
    openerRef.current = opener ?? null;
    show(i);
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) dlg.showModal();
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
  }

  // `close({ focus: false, hash: "mod-02" })` hands the page to another
  // target (e.g. a curriculum module) instead of returning to the card.
  const closeOptsRef = useRef({});
  function close(opts = {}) {
    closeOptsRef.current = opts;
    dialogRef.current?.close();
  }

  function goStep(k) {
    setStep(Math.max(0, Math.min(lastStep, k)));
    // Stacked layout (narrow): keep the steps in view rather than the top.
    if (window.matchMedia("(max-width: 899px)").matches) {
      const body = bodyRef.current;
      const act = body?.querySelector(`[data-viewer-act="${cur}"]`);
      if (act && body.scrollTop > act.offsetTop) body.scrollTop = act.offsetTop - 8;
    }
  }

  function next() {
    if (step < lastStep) goStep(step + 1);
    else if (cur < items.length - 1) show(cur + 1);
    else close();
  }

  // Closing (button, Esc, backdrop): unlock the page, restore the hash and
  // return focus to the card that opened the viewer.
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    function onClose() {
      const opts = closeOptsRef.current;
      closeOptsRef.current = {};
      document.documentElement.style.overflow = "";
      window.history.replaceState(null, "", `${base()}#${opts.hash ?? returnId}`);
      if (opts.focus !== false) (openerRef.current ?? cardRefs.current[cur])?.focus();
      opts.then?.();
    }
    dlg.addEventListener("close", onClose);
    return () => dlg.removeEventListener("close", onClose);
  }, [cur, returnId]);

  // Deep link: `#{hashPrefix}02` opens that item on load.
  useEffect(() => {
    const m = window.location.hash.match(new RegExp(`^#${hashPrefix}(\\d+)$`));
    if (!m) return;
    const i = Number(m[1]) - 1;
    if (i >= 0 && i < items.length) open(i);
    // Runs once on mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onDialogKey(event) {
    // Arrow keys belong to whatever text field has focus.
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      if (step < lastStep) goStep(step + 1);
      else show(cur + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (step > 0) goStep(step - 1);
      else show(cur - 1);
    }
  }

  if (!items?.length) return null;

  const nextLabel =
    step < lastStep ? `Next: ${stepLabels[step + 1]}` : cur < items.length - 1 ? `Next ${noun.toLowerCase()}` : "Finish";

  return (
    <>
      {renderCards({ cur, open, cardRef: (i) => (el) => (cardRefs.current[i] = el) })}

      <dialog
        ref={dialogRef}
        aria-label={label}
        onKeyDown={onDialogKey}
        onClick={(e) => e.target === dialogRef.current && close()}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-paper p-0 text-ink backdrop:bg-navy/60 open:flex open:flex-col"
      >
        <header className="flex flex-none items-center justify-between gap-3 bg-navy px-[clamp(14px,3vw,32px)] py-2.5 text-white">
          <span className="flex min-w-0 items-center gap-3.5">
            {/* Lazy: the dialog starts closed, and an eager <img> would get a
                React-added preload competing with the hero (LCP). */}
            <img src="/course/edstellar.svg" alt="Edstellar" title="Edstellar" width={86} height={30} loading="lazy" decoding="async" className="h-7.5 w-auto brightness-0 invert max-sm:h-6.5" />
            <span className="border-l border-white/22 pl-3.5 font-mono text-[11px] tracking-[0.12em] whitespace-nowrap text-lime uppercase max-sm:hidden">
              {label}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <ViewerIcon label={`Previous ${noun.toLowerCase()}`} onClick={() => show(cur - 1)} className="max-sm:hidden">
              <ArrowRight size={16} strokeWidth={2.2} className="rotate-180" />
            </ViewerIcon>
            <span className="px-1 font-mono text-xs font-semibold tracking-[0.1em] whitespace-nowrap uppercase" aria-live="polite">
              {noun} {two(cur + 1)} / {two(items.length)}
            </span>
            <ViewerIcon label={`Next ${noun.toLowerCase()}`} onClick={() => show(cur + 1)} className="max-sm:hidden">
              <ArrowRight size={16} strokeWidth={2.2} />
            </ViewerIcon>
            <ViewerIcon ref={closeRef} label="Close" onClick={() => close()} className="ml-2 bg-white/8">
              <X size={16} strokeWidth={2.2} />
            </ViewerIcon>
          </span>
        </header>

        <Box ref={bodyRef} className="flex-1 overflow-auto overscroll-contain">
          {items.map((item, i) => (
            <Box
              as="section"
              key={item.title}
              hidden={i !== cur}
              aria-label={item.title}
              className="mx-auto grid max-w-[1240px] gap-[clamp(20px,3vw,44px)] px-[clamp(16px,3vw,40px)] py-[clamp(18px,3vw,40px)] min-[900px]:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] min-[900px]:items-start"
            >
              <Box className="min-[900px]:sticky min-[900px]:top-0">{renderContext(item, i, { close })}</Box>

              <Box data-viewer-act={i} className="min-w-0 rounded-[18px] border border-ink/12 bg-white p-[clamp(16px,2.4vw,28px)]">
                <Box role="tablist" aria-label={`${noun} steps`} className="mb-5 flex w-fit max-w-full gap-1.5 rounded-full bg-paper-warm p-1 max-sm:w-full">
                  {stepLabels.map((stepLabel, k) => {
                    const on = i === cur && k === step;
                    const done = i === cur && k < step;
                    return (
                      <button
                        key={stepLabel}
                        type="button"
                        role="tab"
                        id={`${uid}-tab-${i}-${k}`}
                        aria-controls={`${uid}-panel-${i}-${k}`}
                        aria-selected={on}
                        onClick={() => goStep(k)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.75 rounded-full px-4 py-2 font-body text-[13.5px] font-semibold whitespace-nowrap max-sm:flex-1 max-sm:justify-center max-sm:px-1.5",
                          FOCUS,
                          on ? "bg-navy text-white" : "text-ink-muted",
                        )}
                      >
                        <span className={cn("font-mono text-[11px]", on ? "text-lime" : done && "text-olive")}>{two(k + 1)}</span>
                        {stepLabel}
                      </button>
                    );
                  })}
                </Box>
                {stepLabels.map((stepLabel, k) => (
                  <Box
                    key={stepLabel}
                    role="tabpanel"
                    id={`${uid}-panel-${i}-${k}`}
                    aria-labelledby={`${uid}-tab-${i}-${k}`}
                    hidden={k !== step}
                  >
                    {renderStep(item, i, k)}
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>

        <footer className="flex flex-none items-center justify-between gap-3 border-t border-ink/12 bg-white px-[clamp(14px,3vw,32px)] py-3 shadow-[0_-10px_24px_-18px_rgba(10,22,40,0.35)]">
          <button
            type="button"
            onClick={() => goStep(step - 1)}
            disabled={step === 0}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/15 px-5 py-2.75 font-body text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-40 max-sm:px-4",
              FOCUS,
            )}
          >
            <ArrowRight size={15} strokeWidth={2.2} className="rotate-180" aria-hidden="true" />
            <span className="max-sm:sr-only">Back</span>
          </button>
          <span className="flex gap-1.5" aria-hidden="true">
            {stepLabels.map((stepLabel, k) => (
              <i
                key={stepLabel}
                className={cn(
                  "h-1.5 rounded-[3px] transition-[background-color,width] duration-200",
                  k === step ? "w-8.5 bg-navy max-[359px]:w-5" : k < step ? "w-5.5 bg-lime max-[359px]:w-3" : "w-5.5 bg-ink/15 max-[359px]:w-3",
                )}
              />
            ))}
          </span>
          <button
            type="button"
            onClick={next}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full bg-navy px-5 py-2.75 font-body text-sm font-semibold whitespace-nowrap text-lime transition-transform duration-200 hover:-translate-y-px max-sm:px-4 max-[359px]:px-3.5",
              FOCUS,
            )}
          >
            {nextLabel}
            <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </footer>
      </dialog>
    </>
  );
}

function ViewerIcon({ label, onClick, className, children, ref }) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "grid size-9 cursor-pointer place-items-center rounded-full border border-white/22 text-white transition-colors duration-200 hover:border-lime hover:bg-lime hover:text-navy focus-visible:border-lime focus-visible:bg-lime focus-visible:text-navy focus-visible:outline-none",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** A step's question line and intro line. The question repeats on every
 * item ("What Would You Do?"), so it is styled text, not a heading. */
export function StepHead({ heading, intro }) {
  return (
    <>
      {heading && (
        <LabelText className="mb-1.5 text-[19px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink">
          {heading}
        </LabelText>
      )}
      {intro && (
        <Text as="p" className="mb-4 text-[15px] leading-[1.6] text-ink">
          {intro}
        </Text>
      )}
    </>
  );
}

/** Small print under a step ("Your notes stay on this page only…"). */
export function Fine({ children }) {
  return (
    <Text as="p" className="mt-3 text-[12.5px] leading-normal text-ink-muted">
      {children}
    </Text>
  );
}

/** The "Capability participants build" card in a pane's context column. */
export function CapabilityCard({ heading, text, children }) {
  return (
    <Box className="grid gap-1.5 rounded-r-[14px] border-l-4 border-lime bg-white px-4.5 py-3.5">
      <Text as="span" className={cn(MONO_KEY, "text-ink-muted")}>{heading}</Text>
      <Text as="p" className="font-display text-[15px] leading-[1.45] text-ink">{text}</Text>
      {children}
    </Box>
  );
}

/**
 * A worksheet of scratch textareas — notes are never submitted or stored, as
 * the `note` line under it tells the user.
 */
export function Worksheet({ heading, title, fields = [], note }) {
  return (
    <Box className="grid gap-2.5 rounded-[14px] border border-ink/12 bg-paper p-4">
      <Text as="p" className="mb-1 grid gap-0.5">
        <span className={cn(MONO_KEY, "text-ink-muted")}>{heading}</span>
        <b className="font-display text-base text-ink">{title}</b>
      </Text>
      {fields.map((f) => (
        <label key={f.label} className="grid gap-1">
          <span className="font-body text-[13px] font-semibold text-ink">{f.label}</span>
          <textarea
            rows={2}
            placeholder={f.placeholder}
            className="resize-y rounded-[10px] border border-ink/15 bg-white px-3 py-2.5 font-body text-sm focus:outline-2 focus:outline-offset-1 focus:outline-navy"
          />
        </label>
      ))}
      {note && <Fine>{note}</Fine>}
    </Box>
  );
}

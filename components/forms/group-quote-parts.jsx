import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

/**
 * The group-quote wizard's markup that has no state of its own: the card, its
 * tabs, the step dots and step 1's team-size choices. Shared by the real
 * wizard (`group-quote-wizard.jsx`) and the placeholder that stands in for it
 * until its code loads (`group-quote-lazy.jsx`), so the two look identical and
 * swapping one for the other moves nothing on the page.
 *
 * No hooks and no directive: it renders inside whichever of the two imports it.
 */

export const TABS = [
  { id: "one-time", label: "One-time training", title: "Request a proposal for a one-time training program" },
  { id: "multiple", label: "Multiple training", title: "Request a proposal for multiple or recurring training programs" },
];

export const TEAM_SIZE_OPTIONS = ["1-10", "11-25", "26-50", "51-100", "custom"];

/** "26-50" → "Select a team size of 26 to 50 people". */
const teamSizeTitle = (option) =>
  option === "custom"
    ? "Enter a custom team size"
    : `Select a team size of ${option.replace("-", " to ")} people`;

export function pathFor(mode) {
  return mode === "multiple"
    ? ["size", "programs", "frequency", "review"]
    : ["size", "frequency", "review"];
}

/** The white card the wizard sits in. */
export function QuoteCard({ ref, children }) {
  return (
    <Box
      ref={ref}
      className="overflow-hidden rounded-[20px] border border-ink/15 bg-white shadow-[0_1px_0_rgba(10,22,40,0.04),0_30px_60px_-40px_rgba(10,22,40,0.4)]"
    >
      {children}
    </Box>
  );
}

/** "One-time training" / "Multiple training". Without `onTab` (the
 * placeholder) the tabs render but do nothing. */
export function QuoteTabs({ mode, tabId, panelId, onTab, onKeyDown }) {
  return (
    <Box
      role="tablist"
      aria-label="Quote request type"
      className="flex border-b border-ink/10 bg-paper-warm"
    >
      {TABS.map((tab) => (
        <button
          key={tab.id}
          id={tabId(tab.id)}
          type="button"
          role="tab"
          title={tab.title}
          aria-selected={mode === tab.id}
          aria-controls={panelId}
          tabIndex={mode === tab.id ? 0 : -1}
          onClick={onTab ? () => onTab(tab.id) : undefined}
          onKeyDown={onKeyDown}
          className={cn(
            "flex-1 border-b-2 px-3 py-4 font-body text-[13px] font-semibold transition-colors duration-200 sm:px-5 sm:text-[14px]",
            mode === tab.id
              ? "border-navy bg-white text-ink"
              : "border-transparent text-ink-muted hover:text-ink",
          )}
        >
          {tab.label}
        </button>
      ))}
    </Box>
  );
}

/** The numbered step dots above each step. */
export function StepDots({ path, stepIndex }) {
  return (
    <Box as="ol" aria-hidden="true" className="mb-8 flex items-center justify-center">
      {path.map((key, index) => (
        <Box as="li" key={key} className="flex items-center">
          {index > 0 ? (
            <Box className="h-px w-8 flex-none border-t border-dashed border-ink/25 sm:w-14" />
          ) : null}
          <Box
            className={cn(
              "grid size-7.5 flex-none place-items-center rounded-full border font-mono text-[12px] transition-colors duration-200",
              index === stepIndex
                ? "border-navy bg-white text-ink"
                : index < stepIndex
                  ? "border-lime bg-lime text-ink"
                  : "border-ink/20 bg-white text-ink-muted",
            )}
          >
            {index + 1}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

/** Step 1's question and its team-size choices. Without `onSelect` (the
 * placeholder) nothing is selectable yet. */
export function TeamSizeChoices({ teamSize = "", onSelect }) {
  return (
    <>
      <Text
        as="h3"
        className="mb-6 text-center font-display text-[clamp(19px,2vw,25px)] font-medium tracking-tight text-ink"
      >
        How many team members need training?
      </Text>

      <Box className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {TEAM_SIZE_OPTIONS.map((option) => (
          <Box
            as="label"
            key={option}
            title={teamSizeTitle(option)}
            className={cn(
              "flex cursor-pointer items-center justify-center rounded-xl border px-4 py-4 text-center text-[14px] text-ink transition-colors duration-200",
              teamSize === option
                ? "border-navy bg-lime/15 shadow-[0_0_0_3px_rgba(10,22,40,0.07)]"
                : "border-ink/15 hover:border-navy",
            )}
          >
            <input
              type="radio"
              name="gq-team-size"
              value={option}
              aria-label={option === "custom" ? "Custom team size" : `${option} people`}
              checked={teamSize === option}
              onChange={onSelect ? () => onSelect(option) : undefined}
              readOnly={!onSelect}
              className="sr-only"
            />
            {option === "custom" ? "Custom" : `${option} people`}
          </Box>
        ))}
      </Box>
    </>
  );
}

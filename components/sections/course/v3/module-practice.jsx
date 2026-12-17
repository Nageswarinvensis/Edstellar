import { Pencil } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

const KICKER = "inline-flex items-center gap-1.5 font-mono text-[10.5px] leading-normal font-semibold tracking-[0.12em] text-ink-muted uppercase";
const LEGEND = "inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.08em] text-ink-muted uppercase";
const TAG = "rounded-full px-2.75 py-1.25 font-body text-[11.5px] font-medium text-ink";

/** "~2 h", "~1.5 h" — the design's legend format. */
const hrs = (h) => `~${Number(h)} h`;

/**
 * The CMS sends hours as strings ("2") and leaves unset ones `null`; an empty
 * value must not count as 0 hours, so it becomes NaN.
 */
const toHours = (v) => (v === null || v === undefined || v === "" ? NaN : Number(v));

/**
 * `frameworks` comes from the CMS as one string, one framework per line
 * ("OWASP …\nNIST …"); each line becomes its own tag. A list is accepted too.
 */
const toList = (v) =>
  (Array.isArray(v) ? v : typeof v === "string" ? v.split(/\r?\n/) : [])
    .map((x) => String(x).trim())
    .filter(Boolean);

/** Learn/practice hours, or null unless both are real numbers. */
function hoursSplit(module) {
  const learn = toHours(module?.learn_hours);
  const practice = toHours(module?.practice_hours);
  return Number.isFinite(learn) && Number.isFinite(practice) ? { learn, practice } : null;
}

/** True when a module carries any of the fields this block shows. */
export function hasModulePractice(module) {
  return Boolean(
    module?.lab?.title ||
      module?.lab?.details ||
      module?.tools?.length ||
      toList(module?.frameworks).length ||
      hoursSplit(module),
  );
}

/**
 * A curriculum module's practice details, under its topics: the lab (title
 * and description), the learn/practice split of its hours, and the tools
 * and frameworks the team practises with.
 *
 * Every part renders only when its data is there, and the whole block only
 * when `hasModulePractice(module)` — a module without these fields keeps the
 * panel exactly as before. Fields of the CMS `curriculum` module, read
 * verbatim: lab: { title, details, description }, learn_hours,
 * practice_hours (strings), tools: [string], frameworks (string, one per line).
 * `lab.details` is the lab's practice copy; the short `lab.description` (the
 * old one-line lab note) is shown here only when there is no `details`.
 */
/** "1 hour", "2.5 hours": the unit agrees with the number. */
const hours = (value) => `${value} ${Number(value) === 1 ? "hour" : "hours"}`;

export default function ModulePractice({ module }) {
  if (!hasModulePractice(module)) return null;

  const { lab } = module;
  const tools = module.tools ?? [];
  const frameworks = toList(module.frameworks);
  const split = hoursSplit(module);
  const hasSplit = Boolean(split);
  const total = hasSplit ? split.learn + split.practice : 0;
  const learnPct = total > 0 ? Math.round((split.learn / total) * 100) : 50;
  const labText = lab?.details || lab?.description;
  const hasLab = Boolean(lab?.title || labText);

  return (
    <Box className="mt-5 grid gap-3.5 border-t border-ink/12 pt-4.5">
      {(hasLab || hasSplit) && (
        <Box className={cn("grid gap-3", hasLab && hasSplit && "sm:grid-cols-[minmax(0,1fr)_220px] sm:items-stretch")}>
          {hasLab && (
            <Box className="grid gap-1.25 rounded-r-xl border border-l-3 border-ink/12 border-l-lime bg-white px-3.75 py-3">
              {lab.title && (
                <Text as="span" className={KICKER}>
                  <Pencil size={12} strokeWidth={2} aria-hidden="true" />
                  Lab · {lab.title}
                </Text>
              )}
              {labText && (
                <Text as="p" className="text-[13.5px] leading-[1.6] text-ink">
                  {labText}
                </Text>
              )}
            </Box>
          )}
          {hasSplit && (
            <Box className="grid content-center gap-2.25 rounded-xl border border-ink/12 bg-white px-3.5 py-3">
              <Box
                role="img"
                aria-label={`Learn about ${hours(module.learn_hours)}, practice about ${hours(module.practice_hours)}`}
                className="flex h-2.5 overflow-hidden rounded-full bg-paper-warm"
              >
                {/* Widths are the module's own split; no utility can carry a computed percentage. */}
                <i className="block bg-blue-300" style={{ width: `${learnPct}%` }} />
                <i className="block border-l border-navy bg-lime" style={{ width: `${100 - learnPct}%` }} />
              </Box>
              <Box className="flex flex-wrap gap-x-3.5 gap-y-1.5">
                <Text as="span" className={LEGEND}>
                  <i className="size-2.25 rounded-[3px] bg-blue-300" aria-hidden="true" />
                  Learn {hrs(module.learn_hours)}
                </Text>
                <Text as="span" className={LEGEND}>
                  <i className="size-2.25 rounded-[3px] bg-lime" aria-hidden="true" />
                  Practice {hrs(module.practice_hours)}
                </Text>
              </Box>
            </Box>
          )}
        </Box>
      )}

      {tools.length > 0 && (
        <TagRow label="Tools your team practices with" items={tools} tagClassName="bg-blue-50" />
      )}
      {frameworks.length > 0 && (
        <TagRow label="Frameworks your team practices applying" items={frameworks} tagClassName="bg-lime/22" />
      )}
    </Box>
  );
}

function TagRow({ label, items, tagClassName }) {
  return (
    <Box className="grid gap-1.5">
      <Text as="span" className={KICKER}>
        {label}
      </Text>
      <Box className="flex flex-wrap gap-1.25">
        {items.map((t) => (
          <Text as="span" key={t} className={cn(TAG, tagClassName)}>
            {t}
          </Text>
        ))}
      </Box>
    </Box>
  );
}

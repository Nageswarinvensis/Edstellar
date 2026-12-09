import { Pencil } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";

const KICKER = "inline-flex items-center gap-1.5 font-mono text-[10.5px] leading-normal font-semibold tracking-[0.12em] text-ink-muted uppercase";
const LEGEND = "inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.08em] text-ink-muted uppercase";
const TAG = "rounded-full px-2.75 py-1.25 font-body text-[11.5px] font-medium text-ink";

/** "~2 h", "~1.5 h" — the design's legend format. */
const hrs = (h) => `~${Number(h)} h`;

/** True when a module carries any of the fields this block shows. */
export function hasModulePractice(module) {
  return Boolean(
    module?.lab?.title ||
      module?.tools?.length ||
      module?.frameworks?.length ||
      (Number.isFinite(module?.learn_hours) && Number.isFinite(module?.practice_hours)),
  );
}

/**
 * A curriculum module's practice details, under its topics: the lab (title
 * and description), the learn/practice split of its hours, and the tools
 * and frameworks the team practises with.
 *
 * Every part renders only when its data is there, and the whole block only
 * when `hasModulePractice(module)` — a module without these fields keeps the
 * panel exactly as before. Fields, snake_case as the CMS will send them:
 *   lab: { title, description }, learn_hours, practice_hours,
 *   tools: [string], frameworks: [string]
 */
export default function ModulePractice({ module }) {
  if (!hasModulePractice(module)) return null;

  const { lab, tools = [], frameworks = [] } = module;
  const hasSplit = Number.isFinite(module.learn_hours) && Number.isFinite(module.practice_hours);
  const total = hasSplit ? module.learn_hours + module.practice_hours : 0;
  const learnPct = total > 0 ? Math.round((module.learn_hours / total) * 100) : 50;
  const hasLab = Boolean(lab?.title || lab?.description);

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
              {lab.description && (
                <Text as="p" className="text-[13.5px] leading-[1.6] text-ink">
                  {lab.description}
                </Text>
              )}
            </Box>
          )}
          {hasSplit && (
            <Box className="grid content-center gap-2.25 rounded-xl border border-ink/12 bg-white px-3.5 py-3">
              <Box
                role="img"
                aria-label={`Learn about ${module.learn_hours} hours, practice about ${module.practice_hours} hours`}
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

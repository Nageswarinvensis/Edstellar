import { Check } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";
import CourseCtaCard from "@/components/sections/course/v3/course-cta-card";
import { cn } from "@/lib/utils";

/**
 * Course skills — a two-column ticked checklist, one row per capability.
 * No interaction: a static list reads better here than a click-to-reveal
 * card, and it's what the approved design shows.
 *
 * Design: `#skills`, `.eds-skl-list`, `.eds-skl-item`.
 *
 * `progression` is the CMS `course_v3_skills_progression` component:
 * { cta, progression }. Each renders only when present — `cta` as the CTA
 * card, `progression` as the "How Skills Grow" table — under the list. The
 * section itself needs the CMS `skills.items`; without them nothing renders.
 */
export default function Skills({ skills, progression }) {
  if (!skills?.items?.length) return null;

  return (
    <Section
      id="skills"
      className="scroll-mt-[calc(44px_+_var(--mobile-toc-h,0px))] lg:scroll-mt-[calc(4px_+_var(--mobile-toc-h,0px))] border-t border-ink/10 @container"
    >
      <Reveal delay={1}>
        <RichHeading heading={skills.heading} className="mb-3.5 max-w-[20ch]" />
      </Reveal>

      <Reveal delay={2}>
        <Text
          as="p"
          className="mb-6.5 max-w-[62ch] text-[16.5px] leading-[1.7] text-ink-muted"
        >
          {skills.description}
        </Text>
      </Reveal>

      <Reveal delay={2}>
        <Box
          as="ul"
          className="grid grid-cols-1 gap-x-13 min-[860px]:grid-flow-col min-[860px]:grid-cols-2 min-[860px]:grid-rows-4"
        >
          {skills.items.map((item, i) => (
            <Box
              as="li"
              key={`${i}-${item.title}`}
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.25 border-t border-ink/12 py-3.75"
            >
              <Box className="row-span-2 mt-0.75 grid size-4.25 flex-none place-items-center rounded-[6px] bg-lime-soft text-[#4d6208]">
                <Check size={10} strokeWidth={3} aria-hidden="true" />
              </Box>
              <Text
                as="p"
                className="text-[15px] font-semibold tracking-[-0.015em] text-ink min-[860px]:text-[16.5px]"
              >
                {item.title}
              </Text>
              <Text as="p" className="text-[13.5px] leading-[1.55] text-ink-muted">
                {item.description}
              </Text>
            </Box>
          ))}
        </Box>
      </Reveal>

      <CourseCtaCard cta={progression?.cta} />
      <SkillGrowth progression={progression?.progression} />
    </Section>
  );
}

/**
 * "How Skills Grow Across the Program": per skill, a track over the level
 * scale — the typical starting level in lime-soft, the levels reached in
 * navy, the rest a faint rail. `rows[].entry` / `exit` index into `levels`.
 * Below 640px of the section the level header hides and each skill stacks
 * over its track; the "Aware → Skilled" caption carries the meaning there.
 */
function SkillGrowth({ progression }) {
  const levels = progression?.levels ?? [];
  const rows = (progression?.rows ?? []).filter(
    (r) => Number.isInteger(r.entry) && Number.isInteger(r.exit) && r.exit >= r.entry && r.exit < levels.length,
  );
  if (!levels.length || !rows.length) return null;

  const cols = { gridTemplateColumns: `repeat(${levels.length}, minmax(0, 1fr))` };
  const GRID = "grid gap-x-6 @min-[640px]:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] @min-[640px]:items-center";

  return (
    <Box className="mt-7 rounded-2xl border border-ink/12 bg-white px-6.5 pt-6 pb-5 max-sm:px-4.5">
      {progression.heading && (
        <RichHeading
          heading={progression.heading}
          as="h3"
          className="mb-1.5 text-[20px] leading-[1.25] font-semibold tracking-[-0.02em]"
        />
      )}
      {progression.description && (
        <Text as="p" className="mb-5 text-sm leading-[1.6] text-ink-muted">
          {progression.description}
        </Text>
      )}

      <Box role="table" aria-label={progression.description || "Skill levels"}>
        <Box role="row" className={cn(GRID, "border-b border-ink/12 pb-3 @max-[639px]:hidden")}>
          <Text as="span" role="columnheader" className="font-mono text-[10.5px] font-semibold tracking-[0.12em] text-ink-muted uppercase">
            {progression.skill_label ?? "Skill"}
          </Text>
          {/* Column count comes from the data; no utility can carry it. */}
          <Box role="columnheader" className="grid" style={cols}>
            {levels.map((l) => (
              <Text as="span" key={l} className="text-center font-mono text-[10px] font-semibold tracking-[0.1em] text-ink-muted uppercase">
                {l}
              </Text>
            ))}
          </Box>
        </Box>

        {rows.map((r) => (
          <Box role="row" key={r.skill} className={cn(GRID, "gap-y-2 border-b border-ink/12 py-3.5 last:border-b-0")}>
            <Text as="span" role="cell" className="text-[14.5px] leading-[1.4] font-semibold text-ink">
              {r.skill}
            </Text>
            <Box role="cell" aria-label={`From ${levels[r.entry]} to ${levels[r.exit]}`}>
              <Box className="grid" style={cols} aria-hidden="true">
                {levels.map((l, k) => (
                  <i
                    key={l}
                    className={cn(
                      "block h-2.5",
                      k === r.entry ? "rounded-l-full bg-lime-soft" : k > r.entry && k <= r.exit ? "bg-navy" : "my-0.75 h-1 rounded-full bg-ink/8",
                      k === r.exit && "rounded-r-full",
                    )}
                  />
                ))}
              </Box>
              <Box className="mt-1.5 grid" style={cols}>
                {/* The caption starts under the starting level, as in the design. */}
                <Text
                  as="span"
                  className="font-body text-xs font-semibold whitespace-nowrap text-ink-muted"
                  style={{ gridColumnStart: r.entry + 1 }}
                >
                  {levels[r.entry]} → {levels[r.exit]}
                </Text>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>

      {(progression.entry_label || progression.exit_label) && (
        <Box className="mt-4 flex flex-wrap gap-x-4.5 gap-y-2">
          {progression.entry_label && (
            <Text as="span" className="inline-flex items-center gap-2 text-[12.5px] text-ink-muted">
              <i className="block h-2.5 w-4.5 rounded-full bg-lime-soft" aria-hidden="true" />
              {progression.entry_label}
            </Text>
          )}
          {progression.exit_label && (
            <Text as="span" className="inline-flex items-center gap-2 text-[12.5px] text-ink-muted">
              <i className="block h-2.5 w-4.5 rounded-full bg-navy" aria-hidden="true" />
              {progression.exit_label}
            </Text>
          )}
        </Box>
      )}
    </Box>
  );
}

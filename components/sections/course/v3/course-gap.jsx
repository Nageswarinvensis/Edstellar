import { Gauge, ShieldAlert, Target, TrendingUp, Users } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import CourseCtaCard from "@/components/sections/course/v3/course-cta-card";

/** `stats[].icon` names → icons. An unknown name renders no icon tile. */
const ICONS = {
  "trending-up": TrendingUp,
  "shield-alert": ShieldAlert,
  target: Target,
  users: Users,
  gauge: Gauge,
};

/**
 * "Where … Breaks Down, and What Your Team Learns" — the course's gap section
 * (v1 layout): a pill eyebrow, a left-aligned heading with an italic accent,
 * a lead, a rail of sourced stat cards and a CTA card with a lime rule.
 *
 * Data is the CMS `course_v3_gap` component (`course.course_v3_gap`), read
 * verbatim: { heading, lead, stats: [{ icon, label, value, description, source }],
 * cta: { heading, description, label, href } }. `stats[].label` is the
 * optional pill above the number. A course without that
 * component renders nothing here.
 *
 * Each card spans five rows of the rail's grid (`grid-rows-subgrid`), so the
 * icon, label, number, description and source line up across a row of cards
 * even when one description wraps to more lines than its neighbours.
 */
export default function CourseGap({ data }) {
  if (!data?.heading) return null;
  const { tagline, heading, lead, stats = [], cta } = data;

  return (
    <Section id="gap" className="border-t border-ink/10 bg-paper-warm @container">
      {tagline && (
        <Box className="mb-3 flex flex-wrap items-center gap-2.5">
          <Text
            as="span"
            className="rounded-full bg-lime-soft px-2.75 py-1.25 font-mono text-[10.5px] leading-none font-semibold tracking-[0.12em] text-olive uppercase"
          >
            {tagline}
          </Text>
        </Box>
      )}

      <RichHeading heading={heading} className="mb-3.5" />

      {lead && (
        <Text as="p" className="mb-6.5 max-w-[62ch] text-[16.5px] leading-[1.7] text-ink-muted">
          {lead}
        </Text>
      )}

      {stats.length > 0 && (
        <Box className="mt-1 grid grid-cols-1 gap-3 @min-[520px]:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">
          {stats.map((stat) => {
            const Icon = ICONS[stat.icon];
            return (
              <Box
                as="article"
                key={`${stat.value}-${stat.description}`}
                className="row-span-5 grid grid-rows-subgrid gap-2 rounded-2xl border border-ink/12 bg-white p-4.5"
              >
                {Icon && (
                  <Text
                    as="span"
                    className="row-start-1 grid size-8.5 place-items-center rounded-[10px] bg-navy text-lime"
                  >
                    <Icon size={18} strokeWidth={2} aria-hidden="true" />
                  </Text>
                )}
                {/* The problem this stat supports ("Sign-in and sessions"). */}
                {stat.label && (
                  <Text
                    as="span"
                    className="row-start-2 mt-0.5 justify-self-start self-start rounded-full bg-lime-soft px-2 py-0.75 font-mono text-[9.5px] leading-normal font-semibold tracking-[0.12em] text-olive uppercase"
                  >
                    {stat.label}
                  </Text>
                )}
                <Text
                  as="p"
                  className="row-start-3 mt-1.5 font-display text-[length:clamp(24px,2.4vw,34px)] leading-none font-medium tracking-[-0.04em] whitespace-nowrap text-ink"
                >
                  {stat.value}
                </Text>
                <Text as="p" className="row-start-4 text-sm leading-normal text-ink">
                  {stat.description}
                </Text>
                {stat.source && (
                  <Text
                    as="span"
                    className="row-start-5 font-mono text-[10px] leading-normal tracking-[0.08em] text-ink-muted uppercase"
                  >
                    Source: {stat.source}
                  </Text>
                )}
              </Box>
            );
          })}
        </Box>
      )}

      <CourseCtaCard cta={cta} />
    </Section>
  );
}

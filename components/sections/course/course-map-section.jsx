import Image from "next/image";
import {
  MessageCircle,
  Route,
  UserCheck,
  Wrench,
  Rocket,
  Award,
  PencilLine,
  Settings,
  FlaskConical,
  User,
  Globe,
  ChartColumn,
} from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";
import { cn } from "@/lib/utils";

/**
 * Fixed regardless of which domain sends `feature.icon` — the icon on each
 * FEATURE CARD is chosen by position, not by CMS/content data. SVGs rather
 * than emoji: emoji are read aloud ("pencil", "gear") and render differently
 * on every OS. Same order as the design's ✏️ ⚙️ 🧪 👤 🌐 📊.
 */
const FEATURE_ICONS = [PencilLine, Settings, FlaskConical, User, Globe, ChartColumn];

/**
 * Icon per APPROACH step, chosen by position like `FEATURE_ICONS` — the CMS
 * `approach.steps` send only `title` and `description`, never an icon.
 */
const APPROACH_ICONS = [MessageCircle, Route, UserCheck, Wrench, Rocket, Award];

/** A feature card's icon tile; past the sixth card the icons repeat. */
function FeatureIcon({ index }) {
  const Icon = FEATURE_ICONS[index % FEATURE_ICONS.length];
  return (
    <Box className="flex size-10.5 items-center justify-center rounded-[11px] bg-[#F0F9D3] text-olive">
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
    </Box>
  );
}

/**
 * One stage of the six-step approach rail. `number` is derived from the
 * step's position (the CMS `approach.steps` send only `title` and
 * `description`); `Icon` is likewise position-based, from `APPROACH_ICONS`.
 */
function ApproachStep({ number, step, Icon }) {
  return (
    <Box as="li" className="flex min-w-0 flex-col gap-2">
      <Box className="relative z-10 flex size-12 flex-none items-center justify-center rounded-full border border-lime/65 bg-navy text-lime">
        <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
      </Box>
      <Text
        as="span"
        className="mt-4 font-mono text-[10px] font-medium tracking-[0.12em] text-lime uppercase"
      >
        Step {number}
      </Text>
      <Text
        as="h4"
        className="font-display text-base font-semibold tracking-[-0.01em] text-paper"
      >
        {step.title}
      </Text>
      <Text as="p" className="text-[14px] leading-[1.6] text-paper/60">
        {step.description}
      </Text>
    </Box>
  );
}

/**
 * Course page "why Edstellar" map section. The stats strip (`data.stats`) and
 * the map are the same for every course — `content/courses/defaults.js`
 * (`mapsectionData`); the heading, description and the six-step "approach"
 * rail come from the course's CMS `mapsectionData` (`data.approach`). Domain pages use
 * their own CMS-driven copy,
 * `components/sections/domain/domain-map-section.jsx`.
 */
export default function CourseMapSection({ data, className, approachSlot = null, productsSlot = null }) {
  if (!data) return null;

  return (
    <Section
      as="section"
      id="why-edstellar"
      className={cn(
        "w-full bg-[#F3F1E8] px-5 py-10 lg:px-10 lg:py-20",
        className,
      )}
    >
      <Box>
        <Box className="relative grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_560px] lg:items-center lg:gap-12">
          {/* Left content */}
          <Box className="max-w-162">
            {/* Heading */}
            <Reveal>
              <RichHeading
                heading={data.heading}
                className="mb-6.5 max-w-[20ch]"
              />
            </Reveal>

            {/* Description */}
            <Reveal delay={1}>
              <Text
                as="p"
                className="mt-7 text-[16px] leading-[1.75] text-ink-muted"
              >
                {data.description}
              </Text>
            </Reveal>
          </Box>

          {/* World map — static asset, not CMS-driven */}
          <Box className="flex w-full items-center justify-center lg:justify-end">
            <Box className="relative aspect-[719/292] w-full max-w-[560px] overflow-hidden">
              <Image
                src="/course/world-map.webp"
                alt="Map of 100+ countries where Edstellar delivers corporate training"
                title="Map of 100+ countries where Edstellar delivers corporate training"
                fill
                sizes="(max-width: 1024px) 100vw, 560px"
                className="
                  object-contain
                  object-center
                  opacity-[0.55]
                  lg:object-top-right
                "
              />
            </Box>
          </Box>
        </Box>

        {/* =========================================================
            STATS
        ========================================================== */}
        {data.stats?.length > 0 && (
        <Reveal delay={2}>
          <Box className="mt-11 grid grid-cols-1 overflow-hidden rounded-[14px] border border-[#D9DCE0] bg-white sm:grid-cols-2 lg:grid-cols-4">
            {data.stats.map((stat, index) => (
              <Box
                key={index}
                className="min-h-22.5 border-[#D9DCE0] p-5 sm:px-6 lg:border-r lg:last:border-r-0"
              >
                <Box className="flex items-baseline gap-2">
                  <Text
                    as="span"
                    className="text-[24px] font-bold leading-none tracking-[-0.035em] text-[#0A1628]"
                  >
                    {stat.value}
                  </Text>

                  {stat.connector && (
                    <>
                      <Text as="span" className="text-[12px] text-ink-muted">
                        {stat.connector}
                      </Text>

                      <Text
                        as="span"
                        className="text-[24px] font-bold leading-none tracking-[-0.035em] text-[#0A1628]"
                      >
                        {stat.secondary_value}
                      </Text>
                    </>
                  )}
                </Box>

                <Text
                  as="p"
                  className="mt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-ink-muted"
                >
                  {stat.label}
                </Text>
              </Box>
            ))}
          </Box>
        </Reveal>
        )}

        {/* =========================================================
            FEATURE CARDS
            Only render when features data exists
        ========================================================== */}
        {data.features?.length > 0 && (
          <Reveal delay={3}>
            <Box className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.features.map((feature, index) => (
                <Box
                  key={index}
                  className={`min-h-48 rounded-[16px] border border-[#D9DDE1] bg-white p-7 transition-all duration-300 ease-out
                    ${
                      feature.hover
                        ? "hover:-translate-y-0.5 hover:shadow-[0_18px_35px_rgba(10,22,40,0.16)]"
                        : "hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(10,22,40,0.08)]"
                    }
                  `}
                >
                  {/* Icon — static by position, not read from content */}
                  <FeatureIcon index={index} />

                  {/* Title */}
                  <Text
                    as="h3"
                    className="mt-5 text-[18px] font-medium leading-[1.2] tracking-tight text-ink"
                  >
                    {feature.title}
                  </Text>

                  {/* Description */}
                  <Text
                    as="p"
                    className="mt-3 max-w-85 text-[14px] leading-[1.65] text-[#65738A]"
                  >
                    {feature.description}
                  </Text>
                </Box>
              ))}
            </Box>
          </Reveal>
        )}

        {/* =========================================================
            APPROACH — six-stage process rail
            Only render when the CMS sends approach steps
        ========================================================== */}
        {/* `approachSlot` (e.g. the course's delivery section) takes the
            panel's place when the template passes one. */}
        {/* `productsSlot` (the Edstellar products block) sits just above the
            delivery / approach panel. */}
        {productsSlot}
        {approachSlot}
        {!approachSlot && data.approach?.steps?.length > 0 && (
          <Reveal delay={4}>
            <Box className="mt-9 rounded-[18px] bg-ink p-10 max-[600px]:p-6">
              {data.approach.heading && (
                <RichHeading
                  as="h3"
                  heading={data.approach.heading}
                  emphasisClassName="font-serif font-normal italic text-lime"
                  className="max-w-[36ch] font-display text-[clamp(20px,2vw,24px)] leading-tight font-medium tracking-[-0.02em] text-paper"
                />
              )}
              {data.approach.description && (
                <Text
                  as="p"
                  className="mt-4 max-w-[66ch] text-base leading-[1.7] text-paper/60"
                >
                  {data.approach.description}
                </Text>
              )}

              {/* The connector line sits beside the <ol>, not in it — an
                  <ol> may only contain <li>s. Same width as the list, so
                  its position is unchanged. */}
              <Box className="relative mt-10">
                <Box
                  aria-hidden="true"
                  className="pointer-events-none absolute top-6 left-6 right-[calc((100%-5*2rem)/6-1.5rem)] hidden h-px bg-paper/12 min-[1081px]:block"
                />

                <Box
                  as="ol"
                  className="grid grid-cols-1 gap-8 min-[541px]:grid-cols-2 min-[761px]:grid-cols-3 min-[1081px]:grid-cols-6"
                >
                  {data.approach.steps.map((step, index) => (
                    <ApproachStep
                      key={index}
                      number={String(index + 1).padStart(2, "0")}
                      step={step}
                      Icon={APPROACH_ICONS[index] || MessageCircle}
                    />
                  ))}
                </Box>
              </Box>
            </Box>
          </Reveal>
        )}
      </Box>
    </Section>
  );
}

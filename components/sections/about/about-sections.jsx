import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";
import Breadcrumbs from "@/components/common/breadcrumbs";
import FaqDetails from "@/components/common/faq-details";
import { CtaButton } from "@/components/common/cta-button";
import { AboutIcon } from "@/components/sections/about/icons";
import SolveTabs from "@/components/sections/about/solve-tabs";
import MethodStepper from "@/components/sections/about/method-stepper";
import ClientLogoWall from "@/components/sections/about/client-logo-wall";
import { cn } from "@/lib/utils";
import { newTabProps } from "@/lib/links";

/*
 * About Us sections, top to bottom. Each is a Server Component; only the
 * segment tabs, the 5A stepper and the logo filter ship JavaScript.
 * Design: about-us 59.html.
 */

const pad = (n) => String(n).padStart(2, "0");
const RING_TEXT = ["text-ring-1", "text-ring-2", "text-ring-3"];
const RING_BORDER = ["border-ring-1", "border-ring-2", "border-ring-3"];

/** A link button: internal routes through `next/link`, the rest as `<a>`. */
function LinkButton({ cta, variant, className }) {
  const internal = cta.href.startsWith("/");
  return (
    <CtaButton
      arrow={variant !== "ghost"}
      variant={variant}
      render={internal ? <Link href={cta.href} title={cta.title} /> : <a href={cta.href} title={cta.title} {...newTabProps(cta.href)} />}
      className={className}
    >
      {cta.label}
    </CtaButton>
  );
}

/** Heading + intro at the top of a section — split-head layout: heading
 *  left, description right with a left-border rule, bottom-aligned. */
function Head({ id, data, dark = false, className }) {
  return (
    <Box className={cn("mb-11 grid items-end gap-x-15 gap-y-5 lg:grid-cols-[1.1fr_0.9fr]", className)}>
      <Reveal>
        <RichHeading
          as="h2"
          id={`${id}-h`}
          heading={data.heading}
          className={cn("m-0 text-[clamp(32px,4vw,50px)] font-medium leading-[1.08] tracking-[-0.03em] text-balance", dark ? "text-paper" : "text-ink")}
          emphasisClassName={dark ? "text-lime" : "text-ink"}
        />
      </Reveal>
      {data.description ? (
        <Reveal delay={1}>
          <Text as="p" className={cn("m-0 border-l-2 pl-5 text-[16px] leading-[1.65]", dark ? "border-paper/22 text-paper/70" : "border-ink/22 text-ink-muted")}>
            {data.description}
          </Text>
        </Reveal>
      ) : null}
    </Box>
  );
}

/** Centred navy hero. Design: `.hero`. */
export function AboutHero({ data, breadcrumbs }) {
  return (
    <Section id="top" className="relative overflow-hidden bg-[radial-gradient(70%_80%_at_50%_0%,var(--color-navy-soft),var(--color-navy-deep))] text-center">
      <Breadcrumbs items={breadcrumbs} tone="dark" className="mt-0 mb-12 justify-center" />
      <Reveal className="mx-auto max-w-5xl">
        <RichHeading
          as="h1"
          heading={data.heading}
          className="mx-auto text-paper"
          emphasisClassName="text-lime"
        />
        {data.entity_line && (
          <Text as="p" className="mx-auto mt-5 font-serif text-[clamp(20px,1.8vw,26px)] italic leading-normal text-paper/90">
            {data.entity_line}
          </Text>
        )}
        <Text as="p" className="mx-auto mt-5 max-w-[62ch] text-[clamp(16px,1.3vw,18px)] leading-[1.7] text-paper/75">
          {data.description}
        </Text>
        <Box className="mt-9 flex flex-wrap justify-center gap-3">
          <CtaButton color="lime" arrow render={data.primary_cta.href?.startsWith("/") ? <Link href={data.primary_cta.href} title={data.primary_cta.title} /> : <a href={data.primary_cta.href} title={data.primary_cta.title} {...newTabProps(data.primary_cta.href)} />}>
            {data.primary_cta.label}
          </CtaButton>
          <CtaButton arrow variant="ghost" render={data.secondary_cta.href?.startsWith("/") || data.secondary_cta.href?.startsWith("#") ? <Link href={data.secondary_cta.href} title={data.secondary_cta.title} /> : <a href={data.secondary_cta.href} title={data.secondary_cta.title} {...newTabProps(data.secondary_cta.href)} />} className="border-paper/40 text-paper hover:border-paper hover:bg-paper/5">
            {data.secondary_cta.label}
          </CtaButton>
        </Box>
      </Reveal>
    </Section>
  );
}

/** Company journey — narrative + timeline + comparison table.
 * Design: `#story` (new section). */
export function AboutJourney({ data }) {
  return (
    <Section id="journey" aria-labelledby="journey-h" className="scroll-mt-32 bg-paper">
      <Head id="journey" data={data} />
      <Box className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1fr]">
        {/* Left — narrative paragraphs */}
        <Reveal className="flex flex-col gap-5">
          {data.paragraphs.map((p, i) => (
            <Text key={i} as="p" className="text-[16.5px] leading-[1.75] text-ink/80">
              {p}
            </Text>
          ))}
        </Reveal>
        {/* Right — timeline */}
        <Reveal delay={1}>
          <Box as="ol" className="m-0 list-none p-0">
            {data.timeline.map((item, i) => (
              <Box as="li" key={i} className="flex gap-4">
                {/* Circle + connecting line */}
                <Box className="flex flex-col items-center">
                  <Box className={cn("mt-1.25 size-3.5 flex-none rounded-full border-2 border-navy", i === data.timeline.length - 1 ? "bg-lime" : "bg-white")} />
                  {i < data.timeline.length - 1 && (
                    <Box className="mt-1 w-0.5 flex-1 bg-ink/20" />
                  )}
                </Box>
                {/* Content */}
                <Box className="pb-7">
                  <Text as="span" className="font-mono text-[11px] font-medium tracking-[0.14em] text-olive uppercase">
                    {item.year}
                  </Text>
                  <Text as="p" className="mt-1 text-[15.5px] leading-[1.6] text-ink">
                    {item.text}
                  </Text>
                </Box>
              </Box>
            ))}
          </Box>
        </Reveal>
      </Box>
      {/* Comparison table */}
      <Reveal className="mt-12 overflow-x-auto rounded-[16px] border border-ink/12 bg-white">
        <Box as="table" className="w-full min-w-140 border-collapse text-[14.5px]">
          <Box as="thead">
            <Box as="tr" className="border-b border-ink/12">
              <Box as="th" className="w-27.5 p-4" />
              <Box as="th" className="p-4 text-left font-mono text-[11px] tracking-[0.12em] text-ink-muted uppercase">
                {data.compare.from_label}
              </Box>
              <Box as="th" className="bg-navy p-4 text-left font-mono text-[11px] tracking-[0.12em] text-lime uppercase">
                {data.compare.to_label}
              </Box>
            </Box>
          </Box>
          <Box as="tbody">
            {data.compare.rows.map((row, i) => (
              <Box as="tr" key={i} className="border-b border-ink/10 last:border-b-0 odd:bg-paper-warm/40">
                <Box as="td" className="p-4 font-mono text-[10px] tracking-widest text-ink-muted uppercase">
                  {row.label}
                </Box>
                <Box as="td" className="p-4 text-ink/70">
                  {row.from}
                </Box>
                <Box as="td" className="p-4">
                  <Text as="span" className="block font-medium text-ink">
                    {row.to}
                  </Text>
                  <Text as="span" className="mt-0.5 block text-[13px] text-ink-muted">
                    {row.detail}
                  </Text>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Reveal>
    </Section>
  );
}

/** The logo story — logo and name meanings beside four numbered cards.
 * Design: `#story`. */
export function AboutStory({ data }) {
  return (
    <Section id="story" aria-labelledby="story-h" className="scroll-mt-32 bg-paper-warm">
      <Head id="story" data={data} />
      <Box className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
        <Reveal>
          <img src={data.logo.src} alt={data.logo.alt} width={data.logo.width} height={data.logo.height} loading="lazy" decoding="async" className="mb-10 h-auto w-full max-w-110" />
          <Box className="border-l-4 border-navy pl-6">
            {data.name_parts.map((item) => (
              <Text as="p" key={item.part} className="mb-4 text-[17px] leading-[1.6] text-ink last:mb-0">
                <b className="mr-3 font-display text-[22px] font-semibold">{item.part}</b>
                <mark className="bg-lime-soft/70 px-1 text-ink">{item.meaning}</mark>
              </Text>
            ))}
          </Box>
        </Reveal>
        <Box as="ol" className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
          {data.items.map((item, index) => (
            <Reveal as="li" key={item.title} delay={index * 0.5} className="rounded-[16px] border border-ink/12 bg-white p-5 lg:p-6">
              <Text as="span" aria-hidden="true" className="mb-4 grid size-7 place-items-center rounded-full bg-navy font-display text-[13px] font-semibold text-lime">
                {index + 1}
              </Text>
              <Text as="h3" className="mb-2 text-[18px] leading-snug">
                {item.title}
              </Text>
              <Text as="p" className="text-[15px] leading-[1.6]">
                {item.description}
              </Text>
            </Reveal>
          ))}
        </Box>
      </Box>
    </Section>
  );
}

/** The three Es beside the logo's rings. Design: `#values`. */
export function AboutValues({ data }) {
  return (
    <Section id="values" aria-labelledby="values-h" className="bg-navy">
      <Reveal className="mb-6 max-w-[60ch]">
        <RichHeading as="h2" id="values-h" heading={data.heading} className="text-paper" emphasisClassName="text-ring-3" />
        <Text as="p" className="mt-4 text-[16px] leading-[1.7] text-paper/75">
          {data.description}
        </Text>
      </Reveal>
      <Box className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.8fr_1fr]">
        <Reveal aria-hidden="true" className="mx-auto w-full max-w-120">
          <svg viewBox="0 0 400 400" className="w-full">
            <circle cx="200" cy="200" r="188" fill="none" strokeWidth="14" className="stroke-ring-1" />
            <circle cx="200" cy="200" r="155" fill="none" strokeWidth="14" className="stroke-ring-2" />
            <circle cx="200" cy="200" r="122" fill="none" strokeWidth="14" className="stroke-ring-3" />
            <text x="200" y="262" textAnchor="middle" className="fill-paper font-display text-[200px]">
              e
            </text>
          </svg>
        </Reveal>
        <Box className="divide-y divide-paper/12">
          {data.items.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.5} className="py-6 first:pt-0 last:pb-0">
              <Text as="h3" className={cn("flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[clamp(30px,3.2vw,42px)] leading-none", RING_TEXT[index])}>
                {item.title}
                <Text as="span" className="font-mono text-[11px] tracking-[0.18em] text-paper/60 uppercase">
                  {item.tag}
                </Text>
              </Text>
              <Text as="p" className="mt-3 text-[16px] leading-[1.7] text-paper/80">
                {item.description}
              </Text>
            </Reveal>
          ))}
        </Box>
      </Box>
    </Section>
  );
}

/** Vision, mission and values cards. Design: `#purpose`. */
export function AboutPurpose({ data }) {
  const Card = ({ item, className, dark }) => (
    <Box as="article" className={cn("rounded-[16px] p-5 lg:p-8", className)}>
      <Text as="h3" className={cn("mb-2 font-mono text-[11px] tracking-[0.18em] uppercase", dark ? "text-lime" : "text-ink-muted")}>
        {item.label}
      </Text>
      <Text as="p" className={cn("mb-5 text-[14px] font-semibold", dark ? "text-paper/75" : "text-ink/70")}>
        {item.question}
      </Text>
      {item.text ? (
        <RichHeading as="p" heading={item.text} className={cn("font-body text-[16.5px] leading-[1.6] font-normal tracking-normal", dark ? "text-paper" : "text-ink")} emphasisClassName="text-lime" />
      ) : null}
    </Box>
  );

  return (
    <Section id="purpose" aria-labelledby="purpose-h" className="scroll-mt-32 bg-paper-warm">
      <Head id="purpose" data={data} />
      <Reveal className="flex flex-col gap-5">
        {/* Vision + Mission side by side */}
        <Box className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card item={data.vision} dark className="bg-navy" />
          <Card item={data.mission} className="border border-ink/12 bg-white" />
        </Box>
        {/* Values — 3 columns below */}
        <Box as="article" className="rounded-[16px] bg-paper-cream p-5 lg:p-8">
          <Text as="h3" className="mb-2 font-mono text-[11px] tracking-[0.18em] text-ink/70 uppercase">
            {data.values.label}
          </Text>
          <Text as="p" className="mb-6 text-[14px] font-semibold text-ink">
            {data.values.question}
          </Text>
          <Box as="ul" className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-3">
            {data.values.items.map((item, index) => (
              <Box as="li" key={item.title} className="flex gap-4 rounded-[12px] border border-ink/12 bg-white p-5 lg:p-6">
                <Box as="span" aria-hidden="true" className={cn("mt-1 size-6 flex-none rounded-full border-[3px]", RING_BORDER[index])} />
                <Box>
                  <Text as="span" className="block font-display text-[19px] font-semibold text-ink">
                    {item.title}
                  </Text>
                  {item.tag && (
                    <Text as="span" className="mt-1 block font-mono text-[11px] tracking-[0.16em] uppercase text-ink-muted">
                      {item.tag}
                    </Text>
                  )}
                  <Text as="span" className="mt-2 block text-[15px] leading-[1.6] text-ink/80">
                    {item.text}
                  </Text>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Reveal>
    </Section>
  );
}

/** What Edstellar does — 3-column measure/build/embed grid. */
export function AboutWhatWeDo({ data }) {
  return (
    <Section id={data.id} aria-labelledby={`${data.id}-h`} className="scroll-mt-24 bg-paper">
      <Box className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <RichHeading as="h2" id={`${data.id}-h`} heading={data.heading} className="text-[clamp(32px,3.2vw,42px)] leading-[1.1] tracking-[-0.03em]" />
        </Reveal>
        <Reveal delay={0.1}>
          <Text as="p" className="border-l-2 border-ink/15 pl-5 text-[15px] leading-[1.7] text-ink-muted lg:pt-2">{data.kicker}</Text>
        </Reveal>
      </Box>
      <Box className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {data.groups.map((group, i) => (
          <Reveal key={group.num} delay={i * 0.08} className="rounded-[16px] border border-ink/12 bg-white p-5 lg:p-7">
            <Text as="span" className="font-mono text-[11px] tracking-[0.12em] uppercase text-ink-muted">
              {group.num} · {group.tag}
            </Text>
            <RichHeading as="h3" heading={group.title} className="mt-3 mb-5 text-[22px] leading-snug tracking-[-0.02em]" />
            <Box as="ul" className="m-0 list-none p-0">
              {group.items.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} title={item.title} className="flex items-center justify-between border-t border-ink/10 py-3.5 text-[14.5px] text-ink hover:text-olive">
                    {item.label}
                    <ArrowRight size={15} className="flex-none text-ink/40" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </Box>
          </Reveal>
        ))}
      </Box>
      {data.footer_note ? (
        <Text as="p" className="mt-7 text-[14.5px] text-ink-muted">
          {data.footer_note.split(/(\[.*?\]\(.*?\))/g).map((part, i) => {
            const m = part.match(/\[(.*?)\]\((.*?)\)/);
            return m ? (
              <Link key={i} href={m[2]} title={`Click here to view ${m[1]}`} className="font-semibold text-ink underline underline-offset-2 hover:text-olive">
                {m[1]}
              </Link>
            ) : part;
          })}
        </Text>
      ) : null}
    </Section>
  );
}

/** The eight headline numbers. Design: `#glance`. */
export function AboutGlance({ data }) {
  return (
    <Section id="glance" aria-labelledby="glance-h" className="bg-navy">
      <Head id="glance" data={data} dark className="mb-9" />
      <Reveal>
        <Box as="dl" className="m-0 grid grid-cols-2 gap-y-8 rounded-[18px] bg-navy-soft p-5 lg:grid-cols-4 lg:p-10">
          {data.stats.map((stat) => (
            <Box key={stat.label} className="flex flex-col-reverse border-paper/12 pr-4 lg:border-l lg:pl-8 lg:nth-[4n+1]:border-l-0 lg:nth-[4n+1]:pl-0">
              <dt className="mt-2 text-[14px] text-paper/75">{stat.label}</dt>
              <dd className="m-0 font-display text-[clamp(28px,2.8vw,36px)] leading-none font-semibold text-lime">{stat.value}</dd>
            </Box>
          ))}
        </Box>
      </Reveal>
    </Section>
  );
}

/** Global delivery — scale rails beside the world map, then the delivery
 * promises and formats as chips. Design: `#reach`. */
export function AboutReach({ data }) {
  return (
    <Section id="reach" aria-labelledby="reach-h" className="scroll-mt-32 bg-paper">
      <Head id="reach" data={data} />

      {/* Scale rails + world map */}
      <Reveal className="mb-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.6fr] lg:items-start">
        <Box>
          {data.scale_title && (
            <Text as="p" className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              {data.scale_title}
            </Text>
          )}
          <Box className="flex flex-col gap-5">
            {data.scales?.map((scale) => (
              <Box key={scale.label}>
                <Box className="mb-1.5 flex items-center justify-between gap-2">
                  <Text as="span" className="font-display text-[13px] font-semibold text-ink">
                    {scale.label}
                  </Text>
                </Box>
                <Box className="relative h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                  <Box className="absolute inset-y-0 left-0 w-full rounded-full bg-linear-to-r from-ink/30 to-navy" />
                </Box>
                <Box className="mt-1 flex items-center justify-between gap-2">
                  <Text as="span" className="font-mono text-[10px] text-ink-muted">{scale.from}</Text>
                  <Text as="span" className="font-mono text-[10px] text-ink-muted">{scale.to}</Text>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
        {data.map?.src && (
          <Box className="overflow-hidden rounded-[14px]">
            <img
              src={data.map.src}
              alt={data.map.alt}
              width={760}
              height={400}
              loading="lazy"
              className="h-auto w-full object-contain"
            />
          </Box>
        )}
      </Reveal>

      {/* Delivery promises */}
      {data.promises?.length > 0 && (
        <Reveal className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {data.promises.map((promise) => (
            <Box key={promise.label} className="rounded-[14px] border border-ink/12 bg-paper p-5">
              <Text as="p" className="mb-1 font-display text-[15px] font-semibold text-ink">
                {promise.label}
              </Text>
              <Text as="p" className="text-[14px] leading-[1.6] text-ink-muted">
                {promise.description}
              </Text>
            </Box>
          ))}
        </Reveal>
      )}

      {/* Format chips */}
      {data.formats?.length > 0 && (
        <Reveal className="flex flex-wrap gap-3">
          {data.formats.map((fmt) => (
            <Box key={fmt.label} className="flex items-center gap-2 rounded-full border border-ink/12 bg-white px-4 py-2">
              <AboutIcon name={fmt.icon} size={14} className="text-ink-muted" />
              <Text as="span" className="font-display text-[13.5px] font-semibold text-ink">
                {fmt.label}
              </Text>
            </Box>
          ))}
        </Reveal>
      )}
    </Section>
  );
}

/** Segments tabs, then the six everyday challenges. Design: `#solve`. */
export function AboutSolve({ data }) {
  return (
    <Section id="solve" aria-labelledby="solve-h" className="scroll-mt-32 bg-paper-warm">
      <Head id="solve" data={data} />
      <Reveal>
        <SolveTabs data={data} />
      </Reveal>
      <Reveal className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.2fr_repeat(6,1fr)] lg:gap-5">
        <Text as="h3" className="text-[18px] leading-snug sm:col-span-2 lg:col-span-1 lg:self-center">
          {data.challenges_title}
        </Text>
        {data.challenges.map((item) => (
          <Box key={item.title}>
            <Check size={17} aria-hidden="true" className="mb-3 text-ink" />
            <Text as="p" className="mb-1.5 font-display text-[16px] leading-snug font-semibold text-ink">
              {item.title}
            </Text>
            <Text as="p" className="text-[14px] leading-[1.6]">
              {item.text}
            </Text>
          </Box>
        ))}
      </Reveal>
    </Section>
  );
}

/** The 5A methodology. Design: `#method`. */
export function AboutMethod({ data }) {
  return (
    <Section id="method" aria-labelledby="method-h" className="scroll-mt-32 bg-paper">
      <Head id="method" data={data} />
      <Reveal>
        <MethodStepper data={data} />
      </Reveal>
    </Section>
  );
}

/** Platforms and tools in two groups of cards. Design: `#tools`. */
export function AboutTools({ data }) {
  return (
    <Section id="tools" aria-labelledby="tools-h" className="scroll-mt-32 bg-navy">
      <Head id="tools" data={data} dark />
      <Box className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-paper/12">
        {data.groups.map((group, groupIndex) => (
          <Reveal key={group.title} className={groupIndex === 0 ? "lg:pr-5" : "lg:pl-5"}>
            <Text as="p" className="mb-2 font-mono text-[11px] tracking-[0.16em] text-lime uppercase">
              {group.kicker}
            </Text>
            <Text as="h3" className="mb-1.5 text-paper">
              {group.title}
            </Text>
            <Text as="p" className="mb-6 text-[15px] text-paper/70">
              {group.description}
            </Text>
            <Box className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {group.items.map((tool) => (
                <Box key={tool.name} className="flex h-full flex-col rounded-[14px] border border-paper/12 bg-navy-soft p-5">
                  <Box className="mb-4 flex items-start justify-between gap-3">
                    <Box as="span" className="grid size-11 flex-none place-items-center rounded-[10px] bg-lime/12 text-lime">
                      <AboutIcon name={tool.icon} size={19} />
                    </Box>
                    <Text as="span" className="text-right font-mono text-[10.5px] tracking-[0.14em] text-paper/60 uppercase">
                      {tool.stages}
                    </Text>
                  </Box>
                  <Text as="h4" className="mb-3 text-[18px] leading-snug text-paper">
                    {tool.href ? (
                      <Link href={tool.href} title={`Click here to explore ${tool.name}`} className="no-underline hover:text-lime hover:no-underline">
                        {tool.name}
                      </Link>
                    ) : tool.name}
                  </Text>
                  <Text as="p" className="flex-1 text-[14.5px] leading-[1.6] text-paper/75">
                    {tool.description}
                  </Text>
                </Box>
              ))}
            </Box>
          </Reveal>
        ))}
      </Box>
    </Section>
  );
}

/** The expert network and how matching works. Design: `#experts`. */
export function AboutExperts({ data }) {
  return (
    <Section id="experts" aria-labelledby="experts-h" className="scroll-mt-32 bg-navy-deep">
      <Box className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <RichHeading as="h2" id="experts-h" heading={data.heading} className="text-paper" emphasisClassName="text-lime" />
          {data.description && (
            <Text as="p" className="mt-4 max-w-[52ch] text-[16px] leading-[1.7] text-paper/75">
              {data.description}
            </Text>
          )}
          <Text as="p" className="mt-5 font-display text-[clamp(64px,8vw,104px)] leading-none font-bold text-lime">
            {data.stat.value}
          </Text>
          <Text as="p" className="mt-4 max-w-[52ch] text-[16px] leading-[1.6] text-paper/80">
            {data.stat.label}
          </Text>
          <Text as="p" className="sr-only">
            {data.roles_label}
          </Text>
          <Box as="ul" className="m-0 mt-6 flex list-none flex-wrap gap-2 p-0">
            {data.roles.map((role) => (
              <li key={role} className="rounded-full border border-paper/25 px-3.5 py-1.5 text-[14px] text-paper">
                {role}
              </li>
            ))}
          </Box>
          <Box className="mt-8 flex flex-wrap gap-3">
            <LinkButton cta={data.primary_cta} className="bg-lime text-navy" />
            <LinkButton cta={data.secondary_cta} variant="ghost" className="border-paper/40 text-paper hover:border-paper hover:bg-paper/5" />
          </Box>
        </Reveal>
        <Reveal delay={1} className="rounded-[18px] bg-navy-soft p-5 lg:p-7">
          <Text as="h3" className="mb-5 font-mono text-[11px] tracking-[0.16em] text-paper/70 uppercase">
            {data.match_title}
          </Text>
          <Box as="ol" className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
            {data.steps.map((step, index) => (
              <li key={step.title} className="rounded-[14px] border border-paper/12 bg-navy p-5">
                <Text as="span" className="font-mono text-[12px] text-lime">
                  {pad(index + 1)}
                </Text>
                <Text as="p" className="mt-3 mb-2 font-display text-[17px] font-semibold text-paper">
                  {step.title}
                </Text>
                <Text as="p" className="text-[14.5px] leading-[1.65] text-paper/75">
                  {step.text}
                </Text>
              </li>
            ))}
          </Box>
        </Reveal>
      </Box>
    </Section>
  );
}

/** Industry tiles + logo marquee slider — one unified section. */
export function AboutClients({ data, homeClients, reach }) {
  return (
    <Section id="clients" aria-labelledby="clients-h" className="scroll-mt-32 overflow-hidden bg-paper">
      <Head id="clients" data={data} />

      {/* Office cards */}
      {reach?.offices?.length > 0 && (
        <Reveal className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {reach.offices.map((office) => (
            <Box key={office.region} className="rounded-[14px] border border-ink/12 bg-white p-5 lg:p-6">
              <Text as="p" className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                {office.region}
              </Text>
              <Text as="h3" className="mb-1 text-[22px] font-semibold leading-tight text-ink">
                {office.country}
              </Text>
              {office.city && (
                <Text as="p" className="mb-3 text-[13.5px] text-ink-muted">{office.city}</Text>
              )}
              <Text as="p" className="text-[16px] font-medium text-ink">{office.phone}</Text>
            </Box>
          ))}
        </Reveal>
      )}

      {/* Language pills */}
      {reach?.languages?.length > 0 && (
        <Reveal className="mb-10 flex flex-wrap items-center gap-3">
          <Text as="span" className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
            Delivery in 10+ languages, including
          </Text>
          <Box as="ul" className="m-0 flex list-none flex-wrap gap-2 p-0">
            {reach.languages.map((lang) => (
              <Box as="li" key={lang} className="rounded-full border border-ink/12 bg-white px-3 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink">
                {lang}
              </Box>
            ))}
          </Box>
        </Reveal>
      )}

      {/* Industry tiles — informational with counts */}
      <Reveal className="mb-10">
        <Text as="h3" className="mb-4 text-[20px] font-semibold leading-snug text-ink">
          Industries and organizations that work with Edstellar
        </Text>
        <Box className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-5">
          {data.industries.map((item) => (
            <Box
              key={item.key}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-ink/12 bg-paper px-4 py-3.5 text-left"
            >
              <Text as="span" className="font-display text-[14.5px] font-semibold leading-snug text-ink">
                {item.label}
              </Text>
              <Text as="span" className="font-mono text-[11px] text-ink-muted">
                {data.logos.filter((l) => l.industry === item.key).length}
              </Text>
            </Box>
          ))}
        </Box>
      </Reveal>

      {/* Logo marquee slider — bleeds to section edges. The list is doubled
          for a seamless loop; only the second copy is hidden from assistive
          tech, so each client is announced once. */}
      {homeClients?.logos?.length > 0 && (
        <Box className="-mx-5 lg:-mx-10">
          <Box className="mx-5 mb-4 flex items-center justify-between gap-4 lg:mx-10">
            <Text as="p" className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
              {homeClients.heading}
            </Text>
            <a href={homeClients.see?.href} title={homeClients.see?.title} className="hidden shrink-0 items-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink hover:text-olive sm:inline-flex">
              {homeClients.see?.label}
              <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true" className="ml-1.5">
                <path d="M1 5h12m0 0L9 1m4 4L9 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
              </svg>
            </a>
          </Box>
          <Box className="group overflow-hidden border-y border-ink/12 bg-white">
            <Box className="flex w-max animate-marquee items-center motion-reduce:animate-none group-hover:paused">
              {[0, 1].map((copy) => (
                <Box as="ul" key={copy} aria-label={copy === 0 ? "Edstellar clients" : undefined} aria-hidden={copy === 1 || undefined} className="flex shrink-0 list-none items-center">
                  {homeClients.logos.map((logo) => (
                    <Box as="li" key={`${copy}-${logo.name}`} className="flex h-20 w-37.5 shrink-0 items-center justify-center border-r border-ink/12 px-6">
                      <img src={logo.src} alt={logo.alt} title={logo.alt} width={120} height={32} loading="lazy" className="h-7 w-auto max-w-30 object-contain opacity-70 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0" />
                    </Box>
                  ))}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      )}
    </Section>
  );
}

/** Certified, secure and procurement-ready — 4 cards. */
export function AboutTrust({ data }) {
  return (
    <Section id="trust" aria-labelledby="trust-h" className="bg-paper-warm">
      <Box className="mb-11 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <RichHeading
            as="h2"
            id="trust-h"
            heading={data.heading}
            className="text-[clamp(28px,2.8vw,38px)] leading-[1.15] tracking-tight"
            emphasisClassName="font-serif font-normal not-italic text-olive"
          />
        </Reveal>
        <Reveal delay={0.5}>
          <Text as="p" className="text-[16px] leading-[1.7] text-ink-muted lg:max-w-[48ch]">
            {data.kicker}
          </Text>
        </Reveal>
      </Box>
      <Box className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.items.map((item, i) => {
          const inner = (
            <Box className="flex h-full flex-col rounded-[14px] border border-ink/10 bg-white p-5 lg:p-6">
              <Text as="h3" className="font-display text-[17px] font-semibold text-ink">
                {item.title}
                {item.href && (
                  <ArrowRight size={14} aria-hidden="true" className="ml-1.5 inline-block -translate-y-px text-ink/40" />
                )}
              </Text>
              <Text as="p" className="mt-3 text-[14px] leading-[1.65] text-ink-muted">
                {item.text}
              </Text>
            </Box>
          );
          return (
            <Reveal key={item.title} delay={i * 0.08}>
              {item.href ? (
                <Link href={item.href} title={item.title_attr} className="block h-full transition-opacity hover:opacity-80">
                  {inner}
                </Link>
              ) : (
                inner
              )}
            </Reveal>
          );
        })}
      </Box>
    </Section>
  );
}

/** "Training partner → capability partner" comparison. Design: `#shift`. */
export function AboutShift({ data }) {
  return (
    <Section id="shift" aria-labelledby="shift-h" className="bg-white">
      <Head id="shift" data={data} />
      <Reveal className="overflow-hidden rounded-[18px] border border-ink/12">
        <Box className="grid grid-cols-1 md:grid-cols-2">
          <Text as="p" className="border-b border-ink/12 bg-paper-warm px-6 py-4.5 font-mono text-[11px] tracking-[0.18em] text-ink-muted uppercase max-md:hidden">
            {data.from_label}
          </Text>
          <Text as="p" className="border-b border-ink/12 bg-navy px-6 py-4.5 font-mono text-[11px] tracking-[0.18em] text-lime uppercase max-md:hidden">
            {data.to_label}
          </Text>
        </Box>
        <Box as="ul" className="m-0 list-none p-0">
          {data.rows.map((row) => (
            <Box as="li" key={row.from} className="grid grid-cols-1 border-b border-ink/12 last:border-b-0 md:grid-cols-2">
              <Box className="flex items-center justify-between gap-4 bg-paper-warm px-6 py-5">
                <Text as="span" className="text-[15.5px] font-medium text-ink/80">
                  {row.from}
                </Text>
                <ArrowRight size={18} aria-hidden="true" className="flex-none text-ink max-md:rotate-90" />
              </Box>
              <Box className="bg-white px-6 py-5">
                <Text as="p" className="font-display text-[18px] font-semibold text-ink">
                  {row.to}
                </Text>
                <Text as="p" className="mt-1 text-[14px] leading-[1.6]">
                  {row.detail}
                </Text>
              </Box>
            </Box>
          ))}
        </Box>
      </Reveal>
    </Section>
  );
}

/** Work with Edstellar — navy section with 4 cards. */
export function AboutWork({ data }) {
  return (
    <Section id={data.id} aria-labelledby={`${data.id}-h`} className="scroll-mt-24 bg-navy">
      <Reveal>
        <RichHeading
          as="h2"
          id={`${data.id}-h`}
          heading={data.heading}
          className="mb-10 text-[clamp(32px,3.2vw,42px)] leading-[1.1] tracking-[-0.03em] text-paper"
          emphasisClassName="font-serif font-normal not-italic text-lime"
        />
      </Reveal>
      <Box className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.08}>
            <Link
              href={item.href}
              title={item.title_attr}
              className="flex h-full flex-col justify-between rounded-[14px] border border-paper/15 p-5 lg:p-6 transition-colors hover:border-paper/30"
            >
              <Box className="flex items-start justify-between gap-3">
                <Text as="h3" className="text-[17px] font-semibold leading-snug text-paper">{item.title}</Text>
                <ArrowRight size={16} className="mt-1 flex-none text-paper/50" aria-hidden="true" />
              </Box>
              <Text as="p" className="mt-4 text-[14px] leading-[1.6] text-paper/60">{item.text}</Text>
            </Link>
          </Reveal>
        ))}
      </Box>
    </Section>
  );
}

/** FAQs in two columns, then the navy closing CTA card. Design: `#faq`,
 * `#cta`. */
export function AboutFaqs({ faqs, cta }) {
  const half = Math.ceil(faqs.items.length / 2);
  return (
    <Section id="faq" aria-labelledby="faq-h" className="scroll-mt-32 bg-paper">
      <Head id="faq" data={faqs} />
      <Box className="grid grid-cols-1 gap-x-12 lg:grid-cols-2">
        <FaqDetails items={faqs.items.slice(0, half)} />
        <FaqDetails items={faqs.items.slice(half)} startAt={half + 1} openFirst={false} className="max-lg:border-t-0" />
      </Box>
      <Reveal className="mt-10 lg:mt-16 flex flex-wrap items-center justify-between gap-8 rounded-[20px] bg-[linear-gradient(120deg,var(--color-navy-deep),var(--color-navy-soft))] p-5 lg:p-8">
        <Box className="max-w-[48ch]">
          <RichHeading as="h2" heading={cta.heading} className="text-paper" emphasisClassName="text-lime" />
          <Text as="p" className="mt-4 text-[16px] leading-[1.7] text-paper/75">
            {cta.description}
          </Text>
        </Box>
        <Box className="flex flex-wrap gap-3">
          <CtaButton color="lime" arrow render={<Link href={cta.primary_cta.href} title={cta.primary_cta.title} />}>
            {cta.primary_cta.label}
          </CtaButton>
          <LinkButton cta={cta.secondary_cta} variant="ghost" className="border-paper/40 text-paper hover:border-paper hover:bg-paper/5" />
        </Box>
      </Reveal>
    </Section>
  );
}

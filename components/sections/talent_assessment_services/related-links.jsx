import Link from "next/link";
import {
  ArrowRight,
  ChartColumnIncreasing,
  GraduationCap,
  MessagesSquare,
  Network,
  RefreshCw,
  ScanSearch,
  Smile,
  Sparkles,
  Sprout,
  Users,
} from "lucide-react";

import Section from "@/components/ui/Section";
import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";

const ICONS = {
  scansearch: ScanSearch,
  graduationcap: GraduationCap,
  messagessquare: MessagesSquare,
  network: Network,
  sprout: Sprout,
  smile: Smile,
  users: Users,
  change: RefreshCw,
  chart: ChartColumnIncreasing,
};

const iconKey = (name) => name?.toLowerCase().replace(/[^a-z]/g, "");


export default function RelatedLinks({ data }) {
  if (!data?.items?.length) return null;

  const { section_id, heading, items } = data;
  // CMS `relatedServices` sends the lede as `Description` and the per-card label
  // as `link`; local content uses `lede` and `cta`. Read both (TASTE.md §5.4).
  const lede = data.lede ?? data.Description;

  return (
    <Section id={section_id} className="bg-paper-warm">
      <Box className="mb-12 max-w-190">
        <Reveal>
          <RichHeading heading={heading} emphasisClassName="font-normal" />
        </Reveal>
        {lede ? (
          <Reveal delay={1}>
            <Text
              as="p"
              className="mt-4 max-w-[64ch] text-[clamp(16px,1.2vw,18px)] leading-[1.7] text-ink-muted"
            >
              {lede}
            </Text>
          </Reveal>
        ) : null}
      </Box>

      <Box className="grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
        {items.map((item, index) => {
          const Icon = item.icon ? ICONS[iconKey(item.icon)] || Sparkles : null;
          const href = item.href || "#";
          const linkLabel = item.cta ?? item.link;
          const linkTitle = item.title
            ? `Click Here to View ${item.title} Services`
            : "Click Here to View Services";

          return (
            <Reveal key={item.title} delay={Math.min((index % 3) + 1, 4)}>
              <Box className="flex h-full flex-col rounded-2xl border border-ink/12 bg-white p-8 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lift">
                {Icon ? (
                  <Box
                    as="span"
                    className="mb-5 grid size-11 flex-none place-items-center rounded-full bg-lime-soft text-navy"
                  >
                    <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
                  </Box>
                ) : null}
                {item.kicker ? (
                  <Text
                    as="span"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted"
                  >
                    {item.kicker}
                  </Text>
                ) : null}
                <Text
                  as="h3"
                  className="mt-2 mb-2 font-display text-[18px] font-medium leading-[1.3] text-ink"
                >
                  <Link
                    href={href}
                    title={linkTitle}
                    className="rounded-xs no-underline transition-colors hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    {item.title}
                  </Link>
                </Text>
                <Text
                  as="p"
                  className="mb-6 text-[16px] leading-normal text-ink-muted"
                >
                  {item.description}
                </Text>
                {linkLabel ? (
                  <Link
                    href={href}
                    title={linkTitle}
                    className="group mt-auto inline-flex w-fit items-center gap-2 rounded-xs text-[14px] font-semibold text-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                  >
                    <span>{linkLabel}</span>
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                ) : null}
              </Box>
            </Reveal>
          );
        })}
      </Box>
    </Section>
  );
}
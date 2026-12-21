"use client";

import Link from "next/link";
import {
  Target,
  ZoomIn,
  Layers,
  Monitor,
  Network,
  Heart,
  Smile,
  Users,
  BarChart3,
  RefreshCw,
  GitBranch,
  Scale,
  FileText,
  Gauge,
  ClipboardCheck,
  UserCheck,
  GraduationCap,
  Globe,
  Search,
  ArrowRight,
} from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";


const serviceIcons = {
  target: Target,
  zoomin: ZoomIn,
  layers: Layers,
  monitor: Monitor,
  network: Network,
  heart: Heart,
  smile: Smile,
  users: Users,
  chart: BarChart3,
  change: RefreshCw,
  succession: GitBranch,
  dei: Scale,
  filetext: FileText,
  file: FileText,
  gauge: Gauge,
  clipboardcheck: ClipboardCheck,
  usercheck: UserCheck,
  graduationcap: GraduationCap,
  graduation: GraduationCap,
  globe: Globe,
  search: Search,
};

/** `columns={4}` lays the cards four across on desktop; the default is three. */
export default function RelatedServices({ id, bgColor, data, columns = 3 }) {
  if (!data?.items?.length) return null;

  // Section ID and background: the page's props first, then local-content
  // fields (`sectionId`, `bgColor`), then the defaults.
  const sectionId = id || data?.sectionId || data?.id || "services";
  const sectionBg = bgColor || data.bgColor || "bg-paper";

  // The intro line. `description` first: it is the field the CMS form can
  // edit. `Description` (capital D) came in with JSON imports and has no form
  // input, so on pages that carry both, the editable one wins. `subheading`
  // is the local-content field.
  const subheading = data.description || data.Description || data.subheading;
  // The CMS sends `hub_link` as a one-entry list; local content sends an object.
  const hubLink = Array.isArray(data.hub_link) ? data.hub_link[0] : data.hub_link;

  return (
    <Section id={sectionId} className={`border-t border-ink/12 ${sectionBg}`}>
      <Box className="mb-8 sm:mb-11 max-w-[62ch]">
        <Reveal>
          {data.heading && (
            <Box className="[&_span]:italic [&_span]:font-serif [&_span]:font-normal">
              <RichHeading heading={data.heading} />
            </Box>
          )}

          {data.showSubheading !== false && subheading && (
            <Text
              as="p"
              className="mt-4 text-[16px] leading-[1.7] text-ink-muted"
              dangerouslySetInnerHTML={{ __html: subheading }}
            />
          )}
        </Reveal>
      </Box>

      <Reveal delay={0.1}>
        <Box
          className={`grid gap-5 max-[901px]:grid-cols-2 max-[601px]:grid-cols-1 ${
            columns === 4 ? "grid-cols-4" : "grid-cols-4"
          }`}
        >
          {data.items.map((item) => {
            const Icon = serviceIcons[(item.icon || "").trim().toLowerCase()];
            const linkTitle = item.title
              ? `Click here to view ${item.title}`
              : "Click here to view";

            return (
              <Box
                key={item.title}
                className="
                  flex h-full flex-col justify-between gap-3.5 rounded-[14px] border border-ink/12 bg-white p-5 sm:p-6.5
                  transition-[translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lift
                  motion-reduce:hover:translate-y-0
                "
              >
                <Box>
                  {Icon ? (
                    <Box
                      as="span"
                      className="mb-4 grid size-11 place-items-center rounded-[12px] bg-lime/22 text-navy"
                    >
                      <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                    </Box>
                  ) : null}

                  <Text
                    as="h3"
                    className="mb-2 text-[18px] leading-[1.3] tracking-[-0.01em]"
                  >
                    {/* One link per card: the bottom line when the card has
                        one (it carries the title for screen readers), else
                        the title. Both used to link to the same URL — audit
                        L1, OD hub. */}
                    {item.href && !item.link ? (
                      <Link
                        href={item.href}
                        title={linkTitle}
                        className="no-underline hover:text-navy focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                      >
                        {item.title}
                      </Link>
                    ) : (
                      item.title
                    )}
                  </Text>
                  <Text as="p" className="text-[16px] leading-[1.7] text-ink-muted">
                    {item.description}
                  </Text>
                </Box>

                {item.link && item.href ? (
                  <Link
                    href={item.href}
                    title={linkTitle}
                    className="
                      group/go inline-flex w-fit items-center gap-1.5 font-body text-[14px] leading-[1.7] font-semibold text-navy
                      underline-offset-4 hover:underline
                      focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy
                    "
                  >
                    {item.link}
                    {/* Every card's link may read the same ("Explore"); the
                        card title makes each one distinct for screen readers. */}
                    {item.title ? <span className="sr-only"> {item.title}</span> : null}
                    <ArrowRight
                      size={15}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover/go:translate-x-0.5"
                    />
                  </Link>
                ) : null}
              </Box>
            );
          })}
        </Box>
      </Reveal>

      {/* Optional link to the full services hub — only when content sets it. */}
      {hubLink?.href ? (
        <Text as="p" className="mt-7 text-center">
          <Link
            href={hubLink.href}
            className="border-b-2 border-lime pb-0.5 font-display text-[14px] leading-normal font-bold text-ink focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            {hubLink.label}
          </Link>
        </Text>
      ) : null}
    </Section>
  );
}
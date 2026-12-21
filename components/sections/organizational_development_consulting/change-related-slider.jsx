"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChartNoAxesColumn,
  ChevronLeft,
  ChevronRight,
  Heart,
  Network,
  RefreshCw,
  Smile,
  Sparkles,
  Target,
  UserCheck,
  Users,
} from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";

const ICONS = {
  network: Network,
  heart: Heart,
  smile: Smile,
  users: Users,
  chart: ChartNoAxesColumn,
  succession: UserCheck,
  target: Target,
  dei: Users,
  change: RefreshCw,
};

function resolveDataObject(data) {
  if (!data || typeof data !== "object") return {};
  if (Array.isArray(data)) return { items: data };
  if (data.related && typeof data.related === "object") {
    return { ...data.related, ...data };
  }
  return data;
}

function resolveItems(source) {
  const candidates = [
    source?.items,
    source?.services,
    source?.related_services,
    source?.relatedServices,
    source?.cards,
  ];

  for (const list of candidates) {
    if (Array.isArray(list) && list.length > 0) {
      return list;
    }
  }
  return [];
}

function resolveHubLink(source) {
  const raw = source?.hub_link ?? source?.hubLink ?? source?.cta_link ?? source?.ctaLink;
  if (!raw) return null;
  const linkObj = Array.isArray(raw) ? raw[0] : raw;
  if (!linkObj || typeof linkObj !== "object") return null;

  const href = linkObj.href || linkObj.url || linkObj.slug || "";
  const label = linkObj.label || linkObj.text || linkObj.title || "";
  if (!href || !label) return null;

  return { href, label };
}

function resolveIcon(iconKey) {
  if (!iconKey || typeof iconKey !== "string") return Sparkles;
  const normalized = iconKey.toLowerCase().trim();
  return ICONS[normalized] || Sparkles;
}

export default function ChangeRelatedSlider({ id, data }) {
  const trackRef = useRef(null);
  const generatedId = useId().replace(/:/g, "");

  const resolved = resolveDataObject(data);
  const items = resolveItems(resolved);

  if (!items.length) return null;

  const sectionId =
    id || resolved?.sectionId || resolved?.section_id || `related-${generatedId}`;
  const subheading =
    resolved?.subheading ||
    resolved?.Description ||
    resolved?.description ||
    resolved?.subtitle ||
    "";
  const hubLink = resolveHubLink(resolved);

  function scrollByCards(direction) {
    const track = trackRef.current;
    if (!track) return;
    const first = track.querySelector("[data-rel-card]");
    const step = first ? first.offsetWidth + 20 : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  return (
    <Section
      id={sectionId}
      className="border-t border-ink/12 bg-paper-warm"
    >
      <Box className="mb-4 max-w-[62ch]">
        {resolved?.heading ? (
          <Reveal>
            <RichHeading heading={resolved.heading} emphasisClassName="font-normal" />
          </Reveal>
        ) : null}
        {subheading ? (
          <Reveal delay={1}>
            <Text
              as="p"
              className="mt-4 max-w-[60ch] text-[clamp(16px,1.2vw,18px)] leading-[1.7] text-ink-muted"
            >
              {subheading}
            </Text>
          </Reveal>
        ) : null}
      </Box>

      <Reveal delay={1}>
        <Box className="relative">
          {/* Prev / next controls */}
          <Box className="mb-4 flex justify-end gap-2">
            <SliderButton label="Previous services" onClick={() => scrollByCards(-1)}>
              <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
            </SliderButton>
            <SliderButton label="Next services" onClick={() => scrollByCards(1)}>
              <ChevronRight size={20} strokeWidth={2} aria-hidden="true" />
            </SliderButton>
          </Box>

          {/* Track */}
          <Box
            ref={trackRef}
            className="flex snap-x snap-mandatory items-stretch gap-5 overflow-x-auto scroll-smooth px-0.5 pt-0.5 pb-1 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item, idx) => {
              if (!item || typeof item !== "object") return null;

              const Icon = resolveIcon(item.icon);
              const title = item.title || item.name || item.heading || "";
              const description = item.description || item.summary || item.text || "";
              const footerLabel = item.link || item.linkLabel || item.cta || "";
              const href = item.href || item.url || item.slug || "#";
              const linkTitle = title
                ? `Click here to view ${title} services`
                : "Click here to view services";

              return (
                <Box
                  key={item.id || item.slug || `${title || "service"}-${idx}`}
                  data-rel-card
                  className="
                    flex shrink-0 basis-[clamp(250px,78vw,300px)] snap-start flex-col rounded-[14px] border border-ink/12 bg-white p-5 md:p-6.5
                    transition-[transform,box-shadow] duration-200 hover:-translate-y-0.75 hover:shadow-lift
                    motion-reduce:hover:translate-y-0
                  "
                >
                  <Box
                    aria-hidden="true"
                    className="mb-4.5 grid size-11.5 place-items-center rounded-[12px] bg-lime-soft text-navy"
                  >
                    <Icon size={24} strokeWidth={1.7} />
                  </Box>

                  {title ? (
                    <Text
                      as="h3"
                      className="mb-2 font-display text-[18px] leading-[1.3] font-medium text-ink"
                    >
                      {/* One link per card: the footer link when there is one,
                          else the title. Both used to link to the same URL
                          (audit L3, change management). */}
                      {footerLabel ? (
                        title
                      ) : (
                        <Link
                          href={href}
                          title={linkTitle}
                          className="rounded-xs transition-colors hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                        >
                          {title}
                        </Link>
                      )}
                    </Text>
                  ) : null}

                  {description ? (
                    <Text as="p" className="mb-4.5 text-[15px] leading-[1.55] text-ink-muted">
                      {description}
                    </Text>
                  ) : null}

                  {footerLabel ? (
                    <Link
                      href={href}
                      title={linkTitle}
                      className="
                        group/rel mt-auto inline-flex w-fit items-center gap-1.75 rounded-xs font-body text-[14px] font-semibold text-navy
                        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy
                      "
                    >
                      <span>{footerLabel}</span>
                      {/* Every card says "Explore"; the title tells screen
                          readers which page each one opens. */}
                      {title ? <span className="sr-only"> {title}</span> : null}
                      <ArrowRight
                        size={16}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover/rel:translate-x-1"
                      />
                    </Link>
                  ) : null}
                </Box>
              );
            })}
          </Box>
        </Box>
      </Reveal>

      {hubLink?.href ? (
        <Text as="p" className="mt-5 md:mt-7 text-center">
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

function SliderButton({ label, onClick, children }) {
  return (
    <Box
      as="button"
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="
        grid size-10.5 flex-none cursor-pointer place-items-center rounded-full border border-ink/12 bg-white text-ink
        transition-[border-color,background-color] duration-150 hover:border-ink/22 hover:bg-paper-warm
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy
      "
    >
      {children}
    </Box>
  );
}
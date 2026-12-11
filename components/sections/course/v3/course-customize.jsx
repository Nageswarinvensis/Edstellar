import Link from "next/link";
import { Clock, Layers, Plus, Target, Users } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import CtaButton from "@/components/common/cta-button";

// `items[].icon` names → icons. An unknown name falls back to `layers`.
const ICONS = { layers: Layers, target: Target, clock: Clock, users: Users };

/**
 * "Customize This Training for Your Team": the card under the About
 * section's paragraphs, from the CMS `about` component's `customize` field.
 * Heading, description and the "You can ask for" hints are always visible;
 * the customizable items sit in a native <details>, closed by default but in
 * the HTML for crawlers.
 *
 * Two columns (details link | button) when the card is wide enough, one
 * column below — a container query, because the card's own width (not the
 * viewport's) decides it. Renders nothing without a heading.
 */
export default function CourseCustomize({ data }) {
  if (!data?.heading) return null;

  const hints = (data.hints ?? []).filter(Boolean);
  const items = (data.items ?? []).filter((it) => it?.title);
  const cta = data.cta;

  return (
    <Box className="@container mt-5.5 clear-both">
      <Box className="grid grid-cols-1 items-center gap-x-4 gap-y-2.5 rounded-2xl border border-ink/12 bg-white px-5 py-4.5 @min-[521px]:grid-cols-[1fr_auto]">
        <Box className="col-span-full">
          <Text as="h3" className="text-[19px] leading-[1.2] font-medium tracking-[-0.02em]">
            {data.heading}
          </Text>
          {data.description ? (
            <Text as="p" className="mt-1 max-w-[60ch] text-[13.5px] leading-normal text-ink-muted">
              {data.description}
            </Text>
          ) : null}
          {hints.length ? (
            <Box className="mt-2.5 max-w-[70ch] text-[12.5px] leading-[1.7] text-ink-muted">
              {data.hints_label ? (
                <Text as="span" className="mr-1.5 font-semibold text-ink after:content-[':'] max-sm:block">
                  {data.hints_label}
                </Text>
              ) : null}
              <Box as="ul" className="inline">
                {hints.map((hint) => (
                  // inline-block keeps each hint whole on one line while it fits;
                  // max-w-full lets a hint longer than the line (a long course
                  // name on a phone) wrap instead of pushing the page sideways.
                  <Box
                    as="li"
                    key={hint}
                    className="inline-block max-w-full not-last:after:mx-2 not-last:after:content-['·']"
                  >
                    {hint}
                  </Box>
                ))}
              </Box>
            </Box>
          ) : null}
        </Box>

        {items.length ? (
          <details className="group col-start-1 open:col-span-full open:row-start-3">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1.75 border-b-[1.5px] border-lime pb-0.5 text-[13px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <Text as="span" className="text-ink group-open:hidden">
                {data.more_label} ({items.length})
              </Text>
              <Text as="span" className="hidden text-ink group-open:inline">
                {data.less_label}
              </Text>
              <Plus
                size={13}
                strokeWidth={2.4}
                aria-hidden="true"
                className="transition-transform duration-200 group-open:rotate-45"
              />
            </summary>
            <Box as="ul" className="mt-3.5 grid grid-cols-1 gap-x-4.5 gap-y-2.5 @min-[521px]:grid-cols-2">
              {items.map((it) => {
                const Icon = ICONS[it.icon] ?? Layers;
                return (
                  <Box as="li" key={it.title} className="flex items-start gap-2.5">
                    <Box className="grid size-7.5 flex-none place-items-center rounded-[9px] border border-ink/12 bg-white text-ink">
                      <Icon size={15} strokeWidth={2} aria-hidden="true" />
                    </Box>
                    <Box>
                      <Text as="p" className="text-[13.5px] leading-[1.4] font-semibold text-ink">
                        {it.title}
                      </Text>
                      {it.description ? (
                        <Text as="p" className="text-[12.5px] leading-[1.4] text-ink-muted">
                          {it.description}
                        </Text>
                      ) : null}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </details>
        ) : null}

        {cta?.label ? (
          <Box className="@min-[521px]:col-start-2 @min-[521px]:row-start-2">
            <CtaButton
              render={<Link href={cta.href || "#apply"} />}
              title={cta.title}
              arrow
              className="w-full @min-[521px]:w-auto"
            >
              {cta.label}
            </CtaButton>
          </Box>
        ) : null}
      </Box>
    </Box>
  );
}

import { ArrowRight } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import SectionHead, { SECTION_WIDTH, SECTION_PADDING } from "@/components/common/section-head";

/**
 * "Which option fits your team" — four cards, from a one-off session to the
 * Custom package; only each card's "Enquire Now" link points at the quote form.
 *
 * Design: corporate-training-pricing-v2 `#which-option`, `.fit`.
 */
export default function PricingOptions({ data }) {
  const items = data?.items ?? [];
  if (!items.length) return null;

  return (
    <Section id="which-option">
      <SectionHead heading={data.heading} />

      <Box className="grid gap-4.5 min-[561px]:grid-cols-2 min-[1001px]:grid-cols-4">
        {items.map((item, index) => (
          <Reveal key={item.title} delay={Math.min(index + 1, 4)} className="flex">
            <Box className="relative flex w-full flex-col rounded-[18px] border border-ink/12 bg-white p-5 md:p-7">
              <Text as="span" className="mb-3 block font-mono text-[10px] leading-normal tracking-[0.16em] text-olive uppercase">
                {item.who}
              </Text>
              <Text as="h3" className="mb-2.5 text-[20px] leading-[1.2] tracking-tight">
                {item.title}
              </Text>
              <Text as="p" className="flex-1 text-[16px] leading-[1.7]">
                {item.text}
              </Text>
              {/* Only the "Enquire Now" link is clickable, not the whole card. */}
              <a
                href={data.cta_href}
                title={`Click Here to Enquire About ${item.title}`}
                className="group mt-4.5 inline-flex items-center gap-2 self-start font-mono text-[12px] leading-none tracking-[0.14em] text-navy uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                {data.cta_label}
                <ArrowRight
                  size={13}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </a>
            </Box>
          </Reveal>
        ))}
      </Box>
    </Section>
  );
}

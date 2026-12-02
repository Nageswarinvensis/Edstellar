"use client";

import Section from "@/components/ui/Section";
import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";
import LdSoftCta from "@/components/common/ld-soft-cta";

// Some CMS-authored HTML is stored with JS-style escaped quotes
// (`href=\"/x\"` instead of `href="/x"`). Left as-is, the browser can't read
// the attribute and turns the link into `/%22/x/%22`. Strip the stray
// backslashes before the HTML is injected.
function cleanHtml(html) {
  return typeof html === "string" ? html.replace(/\\(["'])/g, "$1") : html;
}

export default function Methodology({ data }) {
  const content = data?.methodologyData || data;

  if (!content) return null;

  // The soft CTA under the steps. The site-pages CMS sends it as a one-entry
  // `cta` list (`heading`, `description`, `btn_label`, `href`, `showSoftCta`);
  // local content as `softCtaData` in LdSoftCta's own shape.
  const cmsCta = Array.isArray(content.cta) ? content.cta[0] : null;
  const ctaData = cmsCta
    ? cmsCta.showSoftCta !== false && {
        heading: cmsCta.heading,
        description: cmsCta.description,
        cta: { label: cmsCta.btn_label, href: cmsCta.href },
      }
    : content.showSoftCta !== false &&
      (content.softCtaData || content.softCta || content.soft_cta || content.ctaCard);

  return (
    <Section id={content.section_id || "how-we-work"} className="bg-white border-y border-[#0a16281f]">
      <Box className="mx-auto max-w-7xl">
        {/* Header Block */}
        <Reveal>
          <Box className="mb-8 lg:mb-10 max-w-2xl">
            {content.heading && (
              <Box className="[&_span]:italic [&_span]:font-serif [&_span]:font-normal">
                <RichHeading heading={content.heading} emphasisClassName="font-normal" />
              </Box>
            )}

            {content.subheading && (
              <Text
                as="p"
                className="mt-4 text-sm sm:text-base text-ink-muted leading-relaxed font-normal"
                dangerouslySetInnerHTML={{ __html: cleanHtml(content.subheading) }}
              />
            )}
          </Box>
        </Reveal>

        {/* 5-Step Section */}
        {content.steps?.length > 0 && (
          <Box className="relative">
            {/* Vertical Timeline Line (< lg) */}
            <div className="lg:hidden absolute left-4 top-4 bottom-8 w-0.5 bg-[#0a162838]" />

            {/* Steps Container */}
            <Box className={`flex flex-col lg:grid gap-4 relative z-10 ${content.steps.length >= 6 ? "lg:grid-cols-6" : "lg:grid-cols-5"}`}>
              {content.steps.map((step, idx) => (
                <Reveal key={idx} delay={idx * 0.1} className="w-full h-full">
                  <Box className="flex flex-row lg:flex-col items-start h-full gap-4 lg:gap-0">
                    
                    {/* Step Number Badge & Connectors Container */}
                    <Box className="relative flex items-center justify-center lg:justify-start lg:mb-6 shrink-0 mt-2 lg:mt-0 w-8 lg:w-full">
                      {/* Horizontal Timeline Line (>= lg) */}
                      <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-[#0a162838] -z-10" />

                      {/* Dynamic Numbered Circle Badge */}
                      <Box className="size-8 rounded-full bg-ink text-lime font-mono text-xs font-medium flex items-center justify-center shadow-sm z-10 shrink-0">
                        {idx + 1}
                      </Box>
                    </Box>

                    {/* Step Card Box */}
                    <Box className="flex-1 w-full h-full flex flex-col justify-between items-start rounded-xl bg-white border border-[#0a16281f] p-5 shadow-[0_2px_8px_rgba(10,22,40,0.04)]">
                      <Box className="w-full">
                        {/* Title */}
                        <Text
                          as="h3"
                          className="font-medium text-lg text-ink tracking-tight"
                        >
                          {step.title}
                        </Text>

                        {/* Duration Pill */}
                        {step.duration && (
                          <Box className="mt-2.5 inline-block rounded-md bg-[#f2efe9] px-2.5 py-1">
                            <Text className="font-mono text-[10px] tracking-widest text-[#0a1628]/60 uppercase font-medium">
                              {step.duration}
                            </Text>
                          </Box>
                        )}

                        {/* Description with styled anchor & underline links */}
                        {step.description && (
                          <Text
                            as="p"
                            className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-ink-muted [&_u]:underline [&_u]:decoration-ink/40 [&_u]:underline-offset-2 [&_a]:underline [&_a]:text-ink [&_a]:font-medium hover:[&_a]:text-navy"
                            dangerouslySetInnerHTML={{ __html: cleanHtml(step.description) }}
                          />
                        )}

                        {/* Step chips — only the talent-assessment pages send
                            these, and only when the CMS returns a non-empty
                            list, so the row stays hidden everywhere else. */}
                        {step.chips?.length > 0 && (
                          <Box className="mt-3 flex flex-wrap gap-1.5">
                            {step.chips.map((chip) => (
                              <Text
                                as="span"
                                key={chip}
                                className="rounded-full border border-ink/22 bg-paper px-2.25 py-0.5 text-[11px] font-medium leading-[1.4] text-ink"
                              >
                                {chip}
                              </Text>
                            ))}
                          </Box>
                        )}
                      </Box>

                      {/* Deliverable Box */}
                      {step.deliverable && (
                        <Box className="mt-4 inline-block w-auto lg:w-full lg:block rounded-xl bg-lime-soft px-3 py-2 lg:p-3">
                          <Text className="font-mono text-[8px] tracking-widest text-[#0a1628]/70 uppercase font-medium block mb-1">
                            YOU GET
                          </Text>
                          <Text className="font-bold text-xs sm:text-[12px] text-ink leading-tight block">
                            {step.deliverable}
                          </Text>
                        </Box>
                      )}
                    </Box>

                  </Box>
                </Reveal>
              ))}
            </Box>
          </Box>
        )}

        {/* Soft CTA Component */}
        {ctaData && (
          <Box className="mt-12 sm:mt-16 w-full">
            <LdSoftCta data={ctaData} />
          </Box>
        )}
      </Box>
    </Section>
  );
}
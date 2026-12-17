"use client";

import Link from "next/link";
import Section from "@/components/ui/Section";
import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";

export default function Engagements({ data }) {
  const content = data?.engagementsData || data;

  if (!content) return null;

  // The CMS can send an empty `cta_card` (present, but every field null/blank).
  // Only render the card when it actually carries something — otherwise it would
  // show as an empty band with two label-less buttons.
  const ctaCard = content.cta_card;
  const hasCtaCard =
    ctaCard &&
    (ctaCard.badge ||
      ctaCard.heading ||
      ctaCard.description ||
      ctaCard.primary_btn?.text ||
      ctaCard.secondary_btn?.text);

  return (
    <Section id="engagements" className="bg-paper">
      <Box className="mx-auto max-w-225">
        {/* Header Block */}
        <Reveal>
          <Box className="mb-8 lg:mb-10 max-w-2xl">
            {content.heading && (
              <Box className="[&_span]:italic [&_span]:font-serif [&_span]:font-normal">
                <RichHeading heading={content.heading} />
              </Box>
            )}

            {content.show_subheading !== false && content.subheading && (
              <Text
                as="p"
                className="mt-3.5 text-sm sm:text-base text-ink-muted leading-relaxed font-normal"
                dangerouslySetInnerHTML={{ __html: content.subheading }}
              />
            )}
          </Box>
        </Reveal>

        {/* Engagement Comparison Table */}
        <Reveal delay={0.1}>
          <Box className="overflow-hidden rounded-[12px] border border-white bg-transparent">
            {/* Added overflow-x-auto for horizontal scrolling on small screens */}
            <Box className="no-scrollbar overflow-x-auto">
              <table className="w-full min-w-160 border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-[#0a162829]">
                    {/* The feature column's header: blank on screen, named for
                        screen readers (an empty header cell names nothing). */}
                    <th scope="col" className="w-[40%] bg-transparent p-0">
                      <span className="sr-only">Feature</span>
                    </th>

                    {/* Column Headers */}
                    {content.columns?.map((col) => (
                      <th
                        key={col.id}
                        scope="col"
                        className="bg-transparent p-0 text-center align-bottom"
                      >
                        <Box className="flex min-h-20 flex-col items-center justify-end px-2 py-3.5">
                          <Text className="text-[16px] font-bold leading-4 text-ink">
                            {col.title}
                          </Text>

                          <Text className="mt-1 text-[12px] font-normal leading-3 text-ink-muted">
                            {col.subtitle}
                          </Text>

                          {col.badge && (
                            <span className="mt-2 inline-flex h-5 items-center rounded-full bg-lime px-2.5 py-1 text-[8px] font-normal uppercase tracking-[0.07em] text-ink">
                              {col.badge}
                            </span>
                          )}
                        </Box>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="bg-white">
                  {content.rows?.map((row, idx) => {
                    const isGroupDivider =
                      (idx + 1) % 5 === 0 && idx !== content.rows.length - 1;

                    return (
                      <tr
                        key={idx}
                        className={`h-9 ${
                          isGroupDivider
                            ? "border-b-2 border-[#0a162829]"
                            : "border-b border-[#0a162814]"
                        }`}
                      >
                        {/* Feature: the row's header, so each tick is read with
                            its feature and its engagement column. */}
                        <th scope="row" className="bg-white px-1.5 py-1.5 pl-3 text-left text-[12px] font-normal leading-4 text-[#263244]">
                          {row.feature}
                        </th>

                        {/* Availability */}
                        {content.columns?.map((col) => {
                          const isAvailable = row.availability?.[col.id];

                          return (
                            <td
                              key={col.id}
                              className={`p-0 text-center align-middle ${
                                col.highlight ? "bg-[#C8F1351A]" : "bg-white"
                              }`}
                            >
                              {/* The tick is drawn, the cell's meaning is spoken:
                                  a screen reader says "Included" / "Not included",
                                  not "check mark" or nothing. */}
                              {isAvailable ? (
                                <>
                                  <span aria-hidden="true" className="inline-block text-[13px] font-bold leading-none text-[#07182c]">
                                    ✓
                                  </span>
                                  <span className="sr-only">Included</span>
                                </>
                              ) : (
                                <span className="sr-only">Not included</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}

                  {/* Footer */}
                  {content.footer && (
                    <tr className="border-t-2 border-[#0a16281a] bg-transparent">
                      <th scope="row" className="bg-transparent px-3 py-2.5 text-left align-top text-[10px] font-mono font-normal uppercase leading-3 tracking-[0.12em] text-ink">
                        {content.footer.label}
                      </th>

                      {content.columns?.map((col) => (
                        <td
                          key={col.id}
                          className="bg-transparent px-2 py-3.5 text-center align-top text-[12px] font-normal leading-3 text-ink-muted"
                        >
                          {content.footer.takeaways?.[col.id]}
                        </td>
                      ))}
                    </tr>
                  )}
                </tbody>
              </table>
            </Box>
          </Box>
        </Reveal>

        {/* Bottom CTA Card */}
        {hasCtaCard && (
          <Reveal delay={0.2}>
            <Box className="mt-8 lg:mt-11 rounded-xl border border-[#0a16281f] bg-paper-cream p-5 lg:p-9 text-center shadow-sm">
              <Box className="mx-auto flex max-w-xl flex-col items-center">
                {/* Badge */}
                {ctaCard.badge && (
                  <span className="inline-block rounded-full bg-lime px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.08em] text-ink">
                    {ctaCard.badge}
                  </span>
                )}

                {/* Heading */}
                {ctaCard.heading && (
                  <Box className="mt-4 text-[20px] lg:text-[32px] font-bold text-ink leading-snug [&_span]:italic [&_span]:font-serif [&_span]:font-normal">
                    <RichHeading heading={ctaCard.heading} />
                  </Box>
                )}

                {/* Description */}
                {ctaCard.description && (
                  <Text className="mt-3 text-[16px] leading-relaxed text-ink-muted font-normal">
                    {ctaCard.description}
                  </Text>
                )}

                {/* Action Buttons — only when they carry a label */}
                {(ctaCard.primary_btn?.text || ctaCard.secondary_btn?.text) && (
                  <Box className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {ctaCard.primary_btn?.text && (
                      <Link
                        href={ctaCard.primary_btn.href || "#"}
                        className="inline-flex items-center justify-center rounded-full bg-ink px-6 py-3 text-[12px] font-semibold text-lime transition-opacity hover:opacity-90"
                      >
                        {ctaCard.primary_btn.text}
                      </Link>
                    )}

                    {ctaCard.secondary_btn?.text && (
                      <Link
                        href={ctaCard.secondary_btn.href || "#"}
                        className="inline-flex items-center justify-center rounded-full border border-ink bg-transparent px-6 py-3 text-[12px] font-semibold text-ink transition-colors hover:bg-ink/5"
                      >
                        {ctaCard.secondary_btn.text}
                      </Link>
                    )}
                  </Box>
                )}
              </Box>
            </Box>
          </Reveal>
        )}
      </Box>
    </Section>
  );
}
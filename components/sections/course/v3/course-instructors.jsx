import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import SvgOrImage from "@/components/common/svg-or-image";
import CourseCtaCard from "@/components/sections/course/v3/course-cta-card";

/**
 * "Learn From … Practitioners" — the course's instructor section (v1 layout):
 * a heading with an italic accent, a two-up grid of cards (illustration on a
 * dotted tile, title, copy) and the shared CTA card.
 *
 * Data is the CMS `course_v3_practitioners` component, read verbatim:
 * { heading, cards: [{ image, title, description }], cta: { heading,
 * description, label, href } }. A course without it renders nothing here.
 * `cards[].image` is an image URL (the CMS uses its media host, e.g.
 * `https://media.edstellar.com/courser_v2_assets/practitioners.svg`) or
 * inline SVG markup.
 */
export default function CourseInstructors({ data }) {
  if (!data?.heading) return null;
  const { heading, cards = [], cta } = data;

  return (
    <Section id="instructor" className="border-t border-ink/10 @container">
      <RichHeading heading={heading} className="mb-3.5 max-w-[24ch]" />

      {cards.length > 0 && (
        <Box className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3.5">
          {cards.map((card) => (
            <Box
              as="article"
              key={card.title}
              className="grid content-start gap-2 overflow-hidden rounded-2xl border border-ink/12 bg-white pb-5.5"
            >
              {card.image && (
                <SvgOrImage
                  value={card.image}
                  alt={card.image_alt || card.title}
                  title={card.image_alt || card.title}
                  // The course illustrations are drawn at 480 × 270.
                  width={480}
                  height={270}
                  className="mx-3 mt-3 mb-2.5 flex h-44 items-end justify-center overflow-hidden rounded-[14px] border border-ink/12 bg-[radial-gradient(ellipse_60%_55%_at_50%_100%,color-mix(in_srgb,var(--color-lime)_28%,transparent),transparent_70%),radial-gradient(circle_at_1px_1px,color-mix(in_srgb,var(--color-ink)_10%,transparent)_1px,transparent_1.5px)] bg-paper-warm [background-size:auto,14px_14px] px-3.5 pt-3.5 @max-[560px]:h-37.5 [&_img]:block [&_img]:h-full [&_img]:w-full [&_img]:min-h-0 [&_img]:object-contain [&_img]:object-bottom [&_svg]:block [&_svg]:size-full"
                />
              )}
              <Text as="h3" className="px-5.5 text-[19px] leading-[1.25] font-semibold tracking-[-0.02em]">
                {card.title}
              </Text>
              {card.description && (
                <Text as="p" className="px-5.5 text-[15px] leading-[1.65] text-ink-muted">
                  {card.description}
                </Text>
              )}
            </Box>
          ))}
        </Box>
      )}

      <CourseCtaCard cta={cta} />
    </Section>
  );
}

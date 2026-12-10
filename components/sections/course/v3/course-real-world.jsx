import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";

/**
 * "{Course} in the Real World" — public examples of the work the program
 * prepares a team for (v1 layout): heading and lead, then a grid of cards,
 * each with an olive kicker, the organization, a description and its source.
 *
 * Data is the CMS `Course_v3_realWorld` component (that casing is the CMS
 * slug), read verbatim: { heading, lead, items: [{ kicker, title,
 * description, source }] }; `heading` marks its italic phrase with `<span>`.
 * A course without that component renders nothing here.
 *
 * Each card spans four rows of the grid (`grid-rows-subgrid`), so kicker,
 * title, description and source line up across a row of cards.
 */
export default function CourseRealWorld({ data }) {
  if (!data?.heading || !data.items?.length) return null;
  const { heading, lead, items } = data;

  return (
    <Section id="realworld" className="border-t border-ink/10">
      <RichHeading heading={heading} className="mb-3.5 max-w-[24ch]" />
      {lead && (
        <Text as="p" className="mb-6.5 max-w-[62ch] text-[16.5px] leading-[1.7] text-ink-muted">
          {lead}
        </Text>
      )}

      <Box className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
        {items.map((item) => (
          <Box
            as="article"
            key={item.title}
            className="row-span-4 grid grid-rows-subgrid gap-2 rounded-2xl border border-ink/12 bg-white p-5"
          >
            {item.kicker && (
              <Text
                as="span"
                className="row-start-1 font-mono text-[10.5px] leading-normal font-semibold tracking-[0.12em] text-olive uppercase"
              >
                {item.kicker}
              </Text>
            )}
            <Text as="h3" className="row-start-2 text-[19px] leading-[1.25] font-semibold tracking-[-0.02em]">
              {item.title}
            </Text>
            {item.description && (
              <Text as="p" className="row-start-3 text-[15px] leading-[1.65] text-ink-muted">
                {item.description}
              </Text>
            )}
            {item.source && (
              <Text
                as="span"
                className="row-start-4 mt-1.5 font-mono text-[10px] leading-normal tracking-[0.08em] text-ink-muted uppercase"
              >
                Source: {item.source}
              </Text>
            )}
          </Box>
        ))}
      </Box>
    </Section>
  );
}

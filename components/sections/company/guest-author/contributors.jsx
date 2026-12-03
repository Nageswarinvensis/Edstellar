import Section from "@/components/ui/Section";
import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Reveal from "@/components/common/reveal";
import IconTile from "@/components/sections/company/icon";

/** "Who can contribute" role tiles, a note, then the focused-area topics.
- Design: become-a-guest-author `.role-grid`, `.role-tile`, `.topic-grid`. */
export default function Contributors({ data }) {
  if (!data?.roles?.length) return null;

  return (
    <Section aria-labelledby="who-h" className="bg-paper-warm">
      <Reveal className="max-w-[62ch]">
        <Text
          as="h2"
          id="who-h"
          className="mb-4"
        >
          {data.heading}
        </Text>
        <Text as="p" className="text-ink">
          {data.description}
        </Text>
      </Reveal>

      <Box className="my-6 grid grid-cols-1 gap-4 min-[469px]:grid-cols-3 lg:grid-cols-5 lg:my-6">
        {data.roles.map((role, index) => (
          <Reveal key={role.label} delay={Math.min(index + 1, 4)}>
            <Box className="flex h-full flex-col items-start rounded-[14px] border border-ink/12 bg-white p-5 text-left shadow-[0_1px_2px_rgba(10,22,40,0.06)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.75 hover:shadow-[0_6px_24px_rgba(10,22,40,0.08)] min-[469px]:block min-[469px]:text-center lg:p-6">
              <IconTile name={role.icon} className="mb-3.5 min-[469px]:mx-auto" />
              <Text as="h3" className="text-[14.5px] leading-[1.3] font-medium tracking-normal">
                {role.label}
              </Text>
            </Box>
          </Reveal>
        ))}
      </Box>

      {data.note ? (
        <Text as="p" className="mb-8 max-w-[72ch] text-[16px] leading-[1.65] lg:mb-16">
          {data.note}
        </Text>
      ) : null}

      {data.topics?.length ? (
        <>
          <Reveal className="max-w-[62ch]">
            <Text
              as="h2"
              className="mb-4"
            >
              {data.topics_heading}
            </Text>
            {data.topics_description ? (
              <Text as="p" className="text-[16px] leading-[1.65]">
                {data.topics_description}
              </Text>
            ) : null}
          </Reveal>
          <Reveal as="ul" delay={1} className="mt-8 grid list-none grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3 lg:gap-4 p-0">
            {data.topics.map((topic) => (
              <Box
                as="li"
                key={topic}
                className="rounded-[10px] border border-l-3 border-ink/12 border-l-lime bg-white px-4 py-3 text-[14px] font-medium text-ink"
              >
                {topic}
              </Box>
            ))}
          </Reveal>
        </>
      ) : null}
    </Section>
  );
}
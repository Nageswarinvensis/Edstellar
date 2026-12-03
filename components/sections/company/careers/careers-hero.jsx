import Box from "@/components/ui/Box";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";
import Breadcrumbs from "@/components/common/breadcrumbs";
import Section from "@/components/ui/Section";

export default function CareersHero({ heading, breadcrumbs, image }) {
  return (
    <Section as="header" id="top" className="bg-paper">
      <Box className="mx-auto w-full">
        <Box className="grid grid-cols-[1.15fr_0.85fr] items-center gap-14 max-[900px]:grid-cols-1 max-[900px]:gap-8">
          <Reveal>
            <Box className="flex flex-col">
              <RichHeading
                as="h1"
                heading={heading}
                className="max-w-[22ch] text-[clamp(38px,4.4vw,48px)] leading-[1.05] font-bold"
                emphasisClassName="text-[1.08em] tracking-[-0.01em] text-ink"
              />

              <Breadcrumbs
                items={breadcrumbs}
                className="font-body text-[12px] tracking-normal normal-case"
              />
            </Box>
          </Reveal>

          {image?.src ? (
            <Reveal delay={1}>
              <Box
                as="aside"
                aria-label={image.alt}
                className="overflow-hidden rounded-[14px] border border-ink/12 bg-white p-3 shadow-lift"
              >
                <img
                  loading="eager"
                  src={image.src}
                  alt={image.alt}
                  width={500}
                  height={386}
                  decoding="async"
                  className="block h-auto w-full rounded-[10px]"
                />
              </Box>
            </Reveal>
          ) : null}
        </Box>
      </Box>
    </Section>
  );
}
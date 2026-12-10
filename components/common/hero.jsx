import Box from "@/components/ui/Box";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Breadcrumbs from "@/components/common/breadcrumbs";
import HeroActions from "@/components/common/hero-actions";
import HeroMedia from "@/components/common/hero-media";
import HeroMeta from "@/components/common/hero-meta";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";

/**
 * Training category hero — shared by the domain page and the course page
 * within it (unrelated to the blog's category/author pages, which have
 * their own heroes in components/sections/blog/{author,category,main}/).
 *
 * Adds the topic pill rail, the dark proof bar, and the multi-program
 * group-quote prompt. The course page renders its info strip with
 * `CourseInfoStrip` (always dark); the domain page uses `ProofBar`.
 *
 * Design: `header.hero` on the course page.
 *
 * `headingSize` is the H1's below-desktop size; the course page passes `""`
 * for the site default (38px on mobile, above the 32px H2).
 *
 * `className` is merged onto the section (the course page sets its padding).
 */
const MOBILE_H1 = "max-lg:text-[clamp(32px,5vw,50px)]";

function Hero({ hero, breadcrumbs, headingSize = MOBILE_H1, askAi = null, revised = null, className = "" }) {
  if (!hero) return null;

  return (
    <Section
      id="top"
      className={cn("relative overflow-hidden py-10", className)}
    >
      <Box className="grid grid-cols-1 items-center gap-6.5 lg:gap-8.5">
        <HeroMedia
          image={hero.media?.image}
          video={hero.media?.video}
          alt={hero.media?.alt}
        />

        <Box
          className={`relative z-1 max-w-full ${
            hero.actions?.some(
              (action) => action.label?.toLowerCase() === "download brochure",
            )
              ? "lg:max-w-[55%]"
              : "lg:max-w-[55%]"
          }`}
        >
          <Reveal delay={1}>
            <RichHeading
              as="h1"
              heading={hero.heading}
              className={`mb-2.5 ${headingSize}`.trim()}
            />
          </Reveal>

          <Reveal delay={1}>
            <Text
              as="p"
              className="mb-3.5 font-serif text-[clamp(17px,1.6vw,21px)] leading-[1.3] text-ink italic"
            >
              {hero.subhead}
            </Text>
          </Reveal>

          <Reveal delay={2}>
            <Text
              as="p"
              className="mb-5 max-w-[60ch] text-[clamp(14px,1.1vw,16px)] leading-[1.6]"
            >
              {hero.intro_text}
            </Text>
          </Reveal>

          <Reveal delay={4}>
            <HeroMeta items={hero.meta} />
          </Reveal>

          <Reveal delay={3}>
            <HeroActions actions={hero.actions} />
          </Reveal>

          <Reveal>
            <Breadcrumbs items={breadcrumbs} />
          </Reveal>

          {/* Optional line under the breadcrumbs — the course page's "Last
              Revised Date" (`LastRevised`); the domain page passes none. */}
          {revised && <Reveal>{revised}</Reveal>}

          {/* Optional row under the breadcrumbs — the course page's "Ask AI
              about this course" (`CourseAskAi`); the domain page passes none. */}
          {askAi && <Reveal>{askAi}</Reveal>}
        </Box>
      </Box>
    </Section>
  );
}

export default Hero;

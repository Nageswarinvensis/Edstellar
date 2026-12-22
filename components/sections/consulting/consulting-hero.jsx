import Section from "@/components/ui/Section";
import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Reveal from "@/components/common/reveal";
import Breadcrumbs from "@/components/common/breadcrumbs";
import RichHeading from "@/components/common/rich-heading";
import HeroMeta from "@/components/common/hero-meta";
import CtaButton from "@/components/common/cta-button";
import SkillMatrix from "./skill-matrix";
import LearningSystemCard from "./learning-system-card";
import { cn } from "@/lib/utils";
import { newTabProps } from "@/lib/links";

/** The hero meta row on every page that shows it (`showMeta: true`). The
 * first item is overridden per page by `heroLeft.small_text`. */
const HERO_META = [
  "Consulting & delivery",
  "Onsite / virtual / hybrid / blended",
  {
    label: "20+ industries",
    tooltip: {
      heading: "Industries we serve",
      body: "Technology, healthcare, financial services, manufacturing, retail, energy and more",
    },
  },
  {
    label: "100+ countries",
    tooltip: {
      heading: "Global delivery",
      // The four delivery regions in order NA, EMEA, APAC, LATAM, as full
      // names; CMS `trust.regions` should use the same list and order.
      body: "Global delivery across North America; Europe, the Middle East and Africa; Asia-Pacific; and Latin America",
    },
  },
];

/** A transparent 1×1 GIF — what screens below 1180px get instead of the
 * banner photo. */
const BLANK_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

export default function ConsultingHero({
  data,
  breadcrumbItems,
  customWeight,
  customColor,
  rightSideComponent,
  taglineInHeading = false,
  className,
}) {
  if (!data) return null;

  // The site-pages CMS splits the hero into `heroLeft` (copy and buttons) and
  // `heroRight` (the right-hand panel); local content keeps it flat.
  const left = data.heroLeft ?? data;
  const right = data.heroRight ?? data;

  // A CMS list-type field arrives as a list; local content sends the object.
  // Pick the first entry that actually has items — the CMS can carry an empty
  // placeholder entry ahead of the real one — and otherwise fall back to the
  // page's own card.
  const firstOf = (value) => (Array.isArray(value) ? value[0] : value);
  const cmsCard = Array.isArray(right.learning_system)
    ? right.learning_system.find((card) => card?.items?.length)
    : right.learning_system;
  const learningSystem = cmsCard?.items?.length ? cmsCard : firstOf(data.learning_system);

  // `…BtnLink` is the site-pages CMS field; `…BtnHref` the local-content one.
  const primaryHref = left.primaryBtnLink || left.primaryBtnHref;
  const secondaryHref = left.secondaryBtnLink || left.secondaryBtnHref;
  // A secondary button to another site (the readiness tool on
  // media.edstellar.com) opens in a new tab, like the page's own
  // readiness-checklist button, so the page stays open; links to our own
  // pages and in-page anchors keep the same tab.
  const secondaryOpensNewTab =
    /^https?:\/\//i.test(secondaryHref ?? "") &&
    !/^https?:\/\/(www\.)?edstellar\.com(\/|$)/i.test(secondaryHref);

  // A full-bleed photo behind the whole hero (CMS `hero_right_banner_image`).
  // It replaces the right-hand panel — `hero_right_image` included — since the
  // photo's own right half is the visual.
  const banner = data.hero_right_banner_image;

  // Shown only when the page asks for it — a missing flag means hidden.
  const shouldShowMeta = left.showMeta === true;

  // HeroMeta's own semibold ink, as on the course and domain heroes, unless a
  // caller or the CMS (`fontWeight`, `textColor`) asks for something else.
  const weightClass = customWeight || left.fontWeight;
  const colorClass = customColor || left.textColor;

  return (
    // 40px above and below on the consulting pages, banner or not (no minimum
    // height, so the copy sits exactly 40px from each edge); the sector and partner
    // heroes, which reuse this one, pass their own `className` padding.
    <Section
      id="top"
      className={cn(
        "bg-[#f8f7f4] py-10 lg:py-10",
        banner && "relative isolate overflow-hidden",
        className,
      )}
      innerClassName={banner ? "w-full" : undefined}
    >
      {/* From 1180px the banner photo fills the hero behind the copy, anchored
          right so the people stay in frame, with a paper fade on the left for
          the copy's contrast. Narrower, the copy would run over the people.
          Up to 1300px (a 1920 screen at 150% zoom, ~1280px) the whole photo
          shifts 5% right (its right edge runs off screen, the section clips
          it), so the monitor starts where the copy ends and all three people
          stay in frame; the fade holds solid paper a little longer there.
          Wider screens keep the photo exactly as designed. */}
      {banner ? (
        <Box
          aria-hidden="true"
          className="absolute inset-0 -z-10 hidden bg-linear-to-r from-[#f8f7f4] from-30% via-[#f8f7f4]/70 via-50% to-transparent to-70% min-[1180px]:block max-[1300px]:from-35% max-[1300px]:via-55% max-[1300px]:to-75%"
        />
      ) : null}
      <Box>
        <Box
          className={cn(
            "grid grid-cols-[1.05fr_1fr] items-center gap-12 max-[901px]:grid-cols-1 max-[901px]:gap-9",
            banner && "grid-cols-1",
          )}
        >
          {/* Left Side Content */}
          <Box className={cn("min-w-0", banner && "min-[1180px]:max-w-[48%]")}>
            <Reveal>
              {/* `taglineInHeading` (the coaching pages): the tagline is the
                  H1's italic accent — "Team coaching, <em>run on Meridian.</em>"
                  — not a line of its own. Without a tagline, the title alone. */}
              {taglineInHeading ? (
                <RichHeading
                  as="h1"
                  heading={
                    left.tagline
                      ? `${left.title} <span>${left.tagline}</span>`
                      : left.title
                  }
                  emphasisClassName="font-normal"
                />
              ) : left.title?.includes("<span>") ? (
                // Some CMS titles carry the `<span>` accent marker themselves
                // ("Corporate coaching services, <span>run on Meridian.</span>");
                // a raw render would show the tags as text. Only those go
                // through `RichHeading` — it also rewrites " & " to " and ",
                // which plain titles must not get.
                <RichHeading as="h1" heading={left.title} emphasisClassName="font-normal" />
              ) : (
                <Text as="h1">
                  {left.title}
                </Text>
              )}
            </Reveal>

            {left.tagline && !taglineInHeading && (
              <Reveal delay={1}>
              <Text
                as="p"
                className="mt-4 font-serif text-[clamp(18px,1.8vw,22px)] font-normal italic leading-[1.3] text-ink"
              >
                {left.tagline}
              </Text>
              </Reveal>
            )}

            {left.description && (
              <Reveal delay={2}>
                <Text
                  as="p"
                  className="mt-6 text-[16px] font-normal leading-relaxed text-ink-muted"
                >
                  {left.description}
                </Text>
              </Reveal>
            )}

            {/* calling HeroMeta comp. & conditionally applying font weight and text color */}
            {shouldShowMeta && (
              <Reveal delay={3}>
                <HeroMeta
                  // A page can replace the whole row (`heroLeft.meta_items`,
                  // HeroMeta's own item shape) or just its first item
                  // (`heroLeft.small_text`); otherwise the default row.
                  items={
                    left.meta_items?.length
                      ? left.meta_items
                      : left.small_text
                        ? [left.small_text, ...HERO_META.slice(1)]
                        : HERO_META
                  }
                  className={cn("mt-6", weightClass, colorClass)}
                />
              </Reveal>
            )}

            {/* Action Buttons */}
            <Reveal delay={4}>
              <Box className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                {left.primaryBtnText && (
                  <CtaButton
                    arrow
                    render={
                      primaryHref ? (
                        <a href={primaryHref} />
                      ) : undefined
                    }
                  >
                    {left.primaryBtnText}
                  </CtaButton>
                )}

                {left.secondaryBtnText && (
                  <CtaButton
                    variant="ghost"
                    arrow
                    render={
                      secondaryHref ? (
                        <a
                          href={secondaryHref}
                          {...(secondaryOpensNewTab && newTabProps(secondaryHref))}
                        />
                      ) : undefined
                    }
                  >
                    {left.secondaryBtnText}
                  </CtaButton>
                )}
              </Box>
            </Reveal>

            {/* Below the buttons, as in the course and domain heroes. */}
            {breadcrumbItems ? (
              <Reveal delay={4}>
                <Breadcrumbs items={breadcrumbItems} />
              </Reveal>
            ) : null}
          </Box>

          {/* Right Side Conditional Rendering per page. Each panel needs actual
              content — the CMS sends empty placeholders (e.g. `learning_system: []`
              on the TNA page) that would otherwise win and render blank.
              When the CMS sends `hero_right_image`, show that image alone.
              A banner hero has no right-hand panel at all. */}
          {banner ? null : (
          <Box
            className={cn(
              "min-w-0",
              // The CMS image fills the row's full height (set by the copy on
              // the left) from 901px; stacked, it keeps its natural size.
              data.hero_right_image && "min-[901px]:relative min-[901px]:self-stretch",
            )}
          >
            {data.hero_right_image ? (
              <img
                src={data.hero_right_image}
                alt={left.title || "Edstellar consulting"}
                width={800}
                height={600}
                loading="eager"
                className="h-auto w-full rounded-xl object-contain min-[901px]:absolute min-[901px]:inset-0 min-[901px]:size-full"
              />
            ) : rightSideComponent ? (
              rightSideComponent
            ) : learningSystem?.items?.length ? (
              <LearningSystemCard data={learningSystem} />
            ) : right.skill_matrix?.rows?.length ? (
              <SkillMatrix data={right.skill_matrix} />
            ) : null}
          </Box>
          )}
        </Box>
      </Box>

      {/* The banner is a desktop backdrop only: below 1180px the copy would
          run over the people, and tablets and phones show the copy alone.
          The `<source>` hands those screens a 1px blank, so they never
          download the photo; `hidden` keeps the blank out of the layout. */}
      {banner ? (
        <picture>
          <source media="(max-width: 1179px)" srcSet={BLANK_PIXEL} />
          <img
            src={banner}
            alt={left.title || "Edstellar consulting"}
            width={1832}
            height={860}
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 -z-20 hidden size-full object-cover object-right min-[1180px]:block max-[1300px]:translate-x-[5%]"
          />
        </picture>
      ) : null}
    </Section>
  );
}
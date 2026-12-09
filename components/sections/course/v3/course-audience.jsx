import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import CourseAudienceExplorer from "@/components/sections/course/v3/course-audience-explorer";

/**
 * "Teams that Benefit from this … Group Training" — the new-design audience
 * section (v1 layout): heading and lead, then the Industry/Department
 * explorer (a client leaf) with its CTA bar.
 *
 * Data is the CMS `course_v3_audience` component, read verbatim (heading,
 * lead, lens_label, lenses[].items[] with cases and modules, cases_heading,
 * cases_note, modules_heading, cta); `heading` marks its italic phrase with
 * `<span>`. The template renders it in the old CMS `Audience`
 * section's place; each shows only when its own component is present. It is
 * the page's `#audience` unless the old section also renders (then `id` is
 * `audience-teams`, so ids stay unique).
 *
 * `modules` is the course's curriculum, so focus chips link only to modules
 * that are actually on the page.
 */
export default function CourseAudience({ data, modules = [], id = "audience" }) {
  if (!data?.heading || !data.lenses?.length) return null;
  const moduleNumbers = modules.map((m) => String(m.number));

  return (
    <Section
      id={id}
      className="scroll-mt-[calc(44px_+_var(--mobile-toc-h,0px))] border-t border-ink/10 @container lg:scroll-mt-[calc(4px_+_var(--mobile-toc-h,0px))]"
    >
      <RichHeading heading={data.heading} className="mb-6.5 max-w-[24ch]" />
      {data.lead && (
        <Text as="p" className="mb-6.5 max-w-[62ch] text-[16.5px] leading-[1.7] text-ink-muted">
          {data.lead}
        </Text>
      )}
      <CourseAudienceExplorer data={data} moduleNumbers={moduleNumbers} />
    </Section>
  );
}

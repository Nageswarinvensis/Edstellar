import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import CourseFitExplorer from "@/components/sections/course/course-fit-explorer";

/**
 * "Where This Program Fits Your Team" — role-based learning (v1 layout):
 * heading and lead, then the cohort cards and their full-screen "Learning
 * fit" viewer (a client leaf).
 *
 * Data is `course.course_fit`, snake_case as the CMS will send it; `heading`
 * marks its italic phrase with `<span>`, as CMS headings do. Until the CMS
 * models it, it comes from the course's entry in `COURSE_FALLBACKS`
 * (`content/courses/`), so it renders only on courses that have one.
 */
export default function CourseFit({ data }) {
  if (!data?.heading || !data.cohorts?.length) return null;

  return (
    <Section
      id="fit"
      className="scroll-mt-[calc(44px_+_var(--mobile-toc-h,0px))] border-t border-ink/10 @container lg:scroll-mt-[calc(4px_+_var(--mobile-toc-h,0px))]"
    >
      <RichHeading heading={data.heading} className="mb-3.5" />
      {data.lead && (
        <Text as="p" className="mb-6.5 max-w-[62ch] text-[16.5px] leading-[1.7] text-ink-muted">
          {data.lead}
        </Text>
      )}
      <CourseFitExplorer data={data} />
    </Section>
  );
}

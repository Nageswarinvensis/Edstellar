import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import CourseScenariosExplorer from "@/components/sections/course/course-scenarios-explorer";

/**
 * "Sample Workplace Scenarios and How This Training Prepares Your Team" —
 * the scenario library (v1 layout): heading and lead, then the scenario
 * cards and their full-screen viewer (a client leaf).
 *
 * Data is `course.course_scenarios`, snake_case as the CMS will send it;
 * `heading` marks its italic phrase with `<span>`, as CMS headings do. Until
 * the CMS models it, it comes from the course's entry in `COURSE_FALLBACKS`
 * (`content/courses/`), so it renders only on courses that have one.
 *
 * `modules` is the course's curriculum, so a scenario's "Explore Module"
 * link appears only for a module that is actually on the page.
 */
export default function CourseScenarios({ data, modules = [] }) {
  if (!data?.heading || !data.items?.length) return null;

  return (
    <Section
      id="lab"
      className="scroll-mt-[calc(44px_+_var(--mobile-toc-h,0px))] border-t border-ink/10 @container lg:scroll-mt-[calc(4px_+_var(--mobile-toc-h,0px))]"
    >
      <RichHeading heading={data.heading} className="mb-3.5" />
      {data.lead && (
        <Text as="p" className="mb-6.5 max-w-[62ch] text-[16.5px] leading-[1.7] text-ink-muted">
          {data.lead}
        </Text>
      )}
      <CourseScenariosExplorer data={data} moduleNumbers={modules.map((m) => String(m.number))} />
    </Section>
  );
}

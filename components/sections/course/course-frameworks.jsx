import Text from "@/components/ui/Text";
import Box from "@/components/ui/Box";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import CourseFrameworksExplorer from "@/components/sections/course/course-frameworks-explorer";
import CourseFrameworkInfographic from "@/components/sections/course/course-framework-infographic";
import styles from "@/components/sections/course/course-frameworks.module.css";

/**
 * "Proven Frameworks from Edstellar Subject Experts Your Team Will Learn in
 * This Training" — the framework library (v1 layout): heading and lead, then
 * the framework cards and their viewer (a client leaf).
 *
 * The card thumbnails and the infographics are rendered here, on the server,
 * and handed to the explorer as elements. `styles.fw` wraps both, since the
 * infographic CSS is scoped under it (the dialog is still its descendant).
 *
 * Data is `course.course_frameworks`, snake_case as the CMS will send it;
 * `heading` marks its italic phrase with `<span>`, as CMS headings do. Until
 * the CMS models it, it comes from the course's entry in `COURSE_FALLBACKS`
 * (`content/courses/`), so it renders only on courses that have one.
 */
export default function CourseFrameworks({ data }) {
  if (!data?.heading || !data.items?.length) return null;

  return (
    <Section
      id="toolkit"
      className="scroll-mt-[calc(44px_+_var(--mobile-toc-h,0px))] border-t border-ink/10 @container lg:scroll-mt-[calc(4px_+_var(--mobile-toc-h,0px))]"
    >
      <RichHeading heading={data.heading} className="mb-3.5" />
      {data.lead && (
        <Text as="p" className="mb-6.5 max-w-[62ch] text-[16.5px] leading-[1.7] text-ink-muted">
          {data.lead}
        </Text>
      )}
      <Box className={styles.fw}>
        <CourseFrameworksExplorer
          data={{ card_cta: data.card_cta, noun: data.noun, items: data.items.map(({ id, title, description }) => ({ id, title, description })) }}
          thumbs={data.items.map((it) => (
            // Thumbnail art: inline SVG markup from the data; `.nx-fm > svg` styles it.
            <span key={it.id} className="nx-fm" aria-hidden="true" dangerouslySetInnerHTML={{ __html: it.thumb ?? "" }} />
          ))}
          figures={data.items.map((it) => (
            <CourseFrameworkInfographic key={it.id} item={it} />
          ))}
        />
      </Box>
    </Section>
  );
}

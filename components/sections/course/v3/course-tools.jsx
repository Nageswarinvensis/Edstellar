import Section from "@/components/ui/Section";
import CourseToolsExplorer from "@/components/sections/course/v3/course-tools-explorer";

/**
 * "The Tools Your Team Works in Hands-On": the tools participants use in the
 * labs, filterable by group, each wired into "Your team's prompting
 * workflow". From the course design's `.nx-tools` block.
 *
 * Data is the CMS `course_v3_tools` component, read verbatim: heading, lead,
 * note, all_label, all_note, groups[] { key, label, note }, items[] { group,
 * name, maker, full_name, note, and `mono` or `logo_svg` + `logo_viewbox` },
 * flow { title, kicker, icon_svg, icon_viewbox }. No heading or no items →
 * nothing renders.
 *
 * In the design the card sits inside the frameworks section (#toolkit),
 * under the framework cards: the template passes it to `CourseFrameworks`
 * as children. A course without frameworks gets it as its own section
 * (`standalone`), with the card's heading as the section's h2.
 */
export default function CourseTools({ data, standalone = false }) {
  if (!data?.heading || !data.items?.length) return null;
  const card = <CourseToolsExplorer data={data} standalone={standalone} />;
  if (!standalone) return card;

  return (
    <Section
      id="tools"
      className="scroll-mt-[calc(44px_+_var(--mobile-toc-h,0px))] border-t border-ink/10 lg:scroll-mt-[calc(4px_+_var(--mobile-toc-h,0px))]"
    >
      {card}
    </Section>
  );
}

import { Layers } from "lucide-react";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import RichHeading from "@/components/common/rich-heading";
import CourseCtaCard from "@/components/sections/course/v3/course-cta-card";
import CourseDeliveryStepper from "@/components/sections/course/v3/course-delivery-stepper";

import styles from "./course-delivery.module.css";

/**
 * "How Edstellar Delivers the Training" — the course's delivery section (v1
 * layout): heading and lead, the interactive stage stepper (format tabs,
 * team scale, six stages; a client leaf), a "customized" note and the shared
 * CTA card.
 *
 * Data is the CMS `course_v3_delivery_modes` component, read verbatim
 * (heading, lead, context, formats, scales, stages with their per-format /
 * per-scale / coordination notes, custom, cta); `heading` marks its italic
 * phrase with `<span>`. A course without it renders nothing here.
 *
 * `embedded`: rendered inside another section (`CourseMapSection`, in place
 * of its dark approach panel, as the design places it) — a plain block with
 * a top rule instead of a full-width section of its own.
 */
export default function CourseDelivery({ data, embedded = false }) {
  if (!data?.heading || !data.stages?.length) return null;
  const { heading, lead, custom, cta } = data;
  const Frame = embedded ? EmbeddedFrame : Section;

  return (
    <Frame id="delivery-stages" className={`@container ${styles.root} ${embedded ? "" : "border-t border-ink/10"}`}>
      <RichHeading heading={heading} className="mb-3.5" />
      {lead && (
        <Text as="p" className="mb-6.5 max-w-[62ch] text-[16.5px] leading-[1.7] text-ink-muted">
          {lead}
        </Text>
      )}

      <CourseDeliveryStepper data={data} />

      {custom?.text && (
        <Box className="mt-4.5 flex items-start gap-3 rounded-[14px] border border-dashed border-olive/45 bg-lime-soft/15 px-4.5 py-3.5">
          <Layers size={18} strokeWidth={2} className="mt-0.5 flex-none text-olive" aria-hidden="true" />
          <Text as="p" className="text-[14.5px] leading-[1.55] text-ink">
            {custom.heading && <b className="text-navy">{custom.heading}</b>} {custom.text}
          </Text>
        </Box>
      )}

      <CourseCtaCard cta={cta} />
    </Frame>
  );
}

function EmbeddedFrame({ className, children, ...props }) {
  return (
    <Box
      className={`mt-14 scroll-mt-[90px] border-t border-ink/12 pt-12 ${className}`}
      {...props}
    >
      {children}
    </Box>
  );
}

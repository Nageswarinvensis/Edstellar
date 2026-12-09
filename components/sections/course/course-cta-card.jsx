import Link from "next/link";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import CtaButton from "@/components/common/cta-button";

/**
 * The CTA card that closes the v1 course sections built from the new
 * course designs (`CourseGap`, `CourseInstructors`): heading, a line of copy
 * and a navy button, on paper-cream with a lime left rule. Stacks below
 * 700px of its container — the section must set `@container`.
 */
export default function CourseCtaCard({ cta }) {
  if (!cta?.heading) return null;

  return (
    <Box className="mt-9 flex flex-wrap items-center justify-between gap-6 rounded-r-2xl border border-l-4 border-ink/12 border-l-lime bg-paper-cream px-7 py-6 @max-[700px]:flex-col @max-[700px]:items-start">
      <Box>
        <Text as="h3" className="text-[18.5px] leading-[1.28] font-bold tracking-[-0.025em]">
          {cta.heading}
        </Text>
        {cta.description && (
          <Text as="p" className="mt-1.5 max-w-[58ch] text-[13.5px] leading-[1.6] text-ink-muted">
            {cta.description}
          </Text>
        )}
      </Box>
      {cta.label && (
        <CtaButton
          render={<Link href={cta.href || "#apply"} />}
          title={cta.title}
          arrow
          className="max-sm:whitespace-normal max-sm:text-center"
        >
          {cta.label}
        </CtaButton>
      )}
    </Box>
  );
}

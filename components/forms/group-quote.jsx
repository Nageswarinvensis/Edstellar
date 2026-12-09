import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";
import SecCta from "@/components/common/sec-cta";
import GroupQuoteLazy from "@/components/forms/group-quote-lazy";
import { cn } from "@/lib/utils";
import { LICENSE_PACKAGES } from "@/content/group-quote-catalog";

const SECTION_CTA = {
  title: "Training Packages & Pricing",
  description:
    "Choose the training format that works for your team. Pricing is customized based on your requirements, cohort size, and delivery needs.",
  cta: { label: "See the Full Package Table", href: "/corporate-training-pricing#table" },
};

const SECTION_DATA = {
  heading: "Start an RFP <span>shaped to your needs.</span>",
  description:
    "Answer three quick questions about team size, scope, and how often you need the program run, then send the request from the last step. Everything you choose travels with it, so you only fill this in once.",
};

// "CA SiteMinder Training" / "… Corporate Training" → "CA SiteMinder", so
// the copy can add its own "training" without doubling it.
function stripTrainingSuffix(name) {
  return name.replace(/\s+(Corporate\s+)?Training$/i, "");
}

/**
 * The course page's group-quote section: heading, introduction, the quote
 * wizard and the license packages.
 *
 * A Server Component, so the heading, text and packages are in the page's
 * HTML with no JavaScript. The wizard itself is the only interactive part;
 * its code (`group-quote-wizard.jsx`) loads only as the visitor nears it
 * (`group-quote-lazy.jsx`), not with the rest of the page — see there.
 */
export default function GroupQuote({
  heading,
  courseName,
  thankYou = "course-multistep-form",
}) {
  const course = courseName ? stripTrainingSuffix(courseName) : null;

  return (
    <Section
      aria-label="Group training quote wizard"
      id="group-quote"
      className="border-t border-ink/10 bg-paper-warm"
    >
      <Reveal delay={1}>
        <RichHeading
          heading={heading || SECTION_DATA.heading}
          className="mb-5 max-w-[18ch]"
        />
      </Reveal>

      <Reveal delay={2}>
        <Text
          as="p"
          className="mb-11 max-w-[64ch] text-[15px] leading-[1.7] text-ink-muted lg:text-[17px]"
        >
          {SECTION_DATA.description}
        </Text>
      </Reveal>

      <Reveal delay={2}>
        <GroupQuoteLazy courseName={courseName} thankYou={thankYou} />
      </Reveal>

      <Reveal delay={2}>
        <Box
          id="pricing"
          className="mt-12 scroll-mt-24 border-t border-ink/10 pt-9 lg:mt-14"
        >
          <Text
            as="h3"
            className="mb-2.5 max-w-[26ch] font-display text-[clamp(19px,2vw,24px)] font-medium leading-tight tracking-tight text-ink"
          >
            {course ? `${course} Training Price & Packages` : "Training Price & Packages"}
          </Text>
          <Text
            as="p"
            className="mb-7 max-w-[78ch] text-[13.5px] leading-[1.7] text-ink-muted"
          >
            {/* The course name goes in when there is one ("set the CA
                SiteMinder training cost for the whole year"). */}
            Where L&amp;D holds an annual budget, license packages{" "}
            {course ? `set the ${course} training cost for` : "price"} the whole
            year at once instead of raising a purchase order per workshop. Hours
            and licenses are pooled across teams, programs and locations, so
            unused capacity is not stranded in one department.
          </Text>

          <Box className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LICENSE_PACKAGES.map((pack) => (
              <Box
                key={pack.name}
                className={cn(
                  "flex flex-col rounded-2xl border bg-white p-5.5",
                  pack.best ? "border-2 border-navy" : "border-ink/12",
                )}
              >
                <Box className="mb-2.5 h-4.5">
                  {pack.best ? (
                    <Text
                      as="span"
                      className="inline-block rounded bg-lime px-2 py-0.75 font-mono text-[10px] tracking-widest text-navy uppercase"
                    >
                      Most chosen
                    </Text>
                  ) : null}
                </Box>
                <Text
                  as="p"
                  className="mb-3 font-display text-base font-bold tracking-[-0.02em] text-ink"
                >
                  {pack.name}
                </Text>
                <Text
                  as="p"
                  className="font-display text-[clamp(22px,2.4vw,28px)] leading-none font-bold tracking-[-0.035em] text-ink"
                >
                  {pack.figure}
                </Text>
                <Text
                  as="span"
                  className="mt-1.5 mb-3.5 block font-mono text-[10px] tracking-widest text-ink-muted uppercase"
                >
                  {pack.unit}
                </Text>
                <Text
                  as="p"
                  className="border-t border-ink/10 pt-3 text-[13px] leading-normal text-ink"
                >
                  {pack.hours}
                </Text>
                <Text
                  as="p"
                  className="mt-auto pt-2.5 text-xs leading-normal text-ink-muted"
                >
                  {pack.who}
                </Text>
              </Box>
            ))}
          </Box>

          <SecCta
            {...SECTION_CTA}
            cta={{
              ...SECTION_CTA.cta,
              // "Agentic AI Corporate Training" → "… see Agentic AI training pricing and packages".
              title: courseName
                ? `Click here to see ${course} training pricing and packages`
                : "Click here to see training pricing and packages",
            }}
          />
        </Box>
      </Reveal>
    </Section>
  );
}

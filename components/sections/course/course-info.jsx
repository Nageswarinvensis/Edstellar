import Box from "@/components/ui/Box";
import Reveal from "@/components/common/reveal";
import CourseInfoStrip from "@/components/sections/course/course-info-strip";
import CapabilityModel from "@/components/sections/course/capability-model";

const DELIVERY = {
  title: "Delivery",
  mode: "Instructor-led",
  formats: "(Onsite / Virtual / Hybrid)",
};

const GROUP_QUOTE = {
  href: "#group-quote",
  label: "Get a group quote",
  title: "Click here to get a group training quote",
  helperText: "Need more than one program?",
};

const TRAINERS_STATIC = {
  trainer_label: "Expert trainers",
  meet_label: "Meet them",
};

function CourseInfo({ proof, capabilityModel, trainersImage }) {
  // Neither CMS component (CapabilityModel, proof) → no section, not an empty box.
  if (!capabilityModel?.card?.length && !proof) return null;

  const topic_tags = proof?.topic_tags ?? [];
  const trainers = proof?.trainers && {
    ...proof.trainers,
    ...TRAINERS_STATIC,
  };

  return (
    <Box as="section" className="px-5 py-5 lg:px-10">
      <Box as="div" className="max-w-7xl m-auto">
        <CapabilityModel data={capabilityModel} />

        <Reveal delay={4}>
          <CourseInfoStrip
            stats={proof?.stats}
            delivery={proof && DELIVERY}
            trainers={trainers}
            trainersImage={trainersImage}
            actions={proof?.actions}
          />
        </Reveal>

        <Reveal delay={4}>
          <Box
            as="p"
            className="mt-4 flex flex-wrap items-center justify-center gap-2 max-sm:mt-3.25 max-sm:gap-2"
          >
            <Box
              as="span"
              className="font-mono text-[10px] tracking-[0.13em] text-ink-muted uppercase max-sm:text-[9.5px]"
            >
              {GROUP_QUOTE.helperText}
            </Box>

            <a
              href={GROUP_QUOTE.href}
              title={GROUP_QUOTE.title}
              className="group border-b border-lime/55 pb-0.5 font-mono text-[10px] font-medium tracking-[0.13em] text-ink-muted uppercase transition-colors hover:border-navy hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy max-sm:text-[9.5px]"
            >
              {GROUP_QUOTE.label}

              <span
                aria-hidden="true"
                className="ml-1.5 inline-block transition-transform duration-250 group-hover:translate-x-1 motion-reduce:transition-none"
              >
                →
              </span>
            </a>
          </Box>
        </Reveal>
      </Box>
    </Box>
  );
}

export default CourseInfo;

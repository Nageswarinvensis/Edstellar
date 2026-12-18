import Box from "@/components/ui/Box";
import Hero from "@/components/common/hero";
import LastRevised from "@/components/sections/course/last-revised";
import CourseAskAi from "@/components/sections/course/course-ask-ai";
import CourseBannerV2 from "@/components/sections/course/course-banner-v2";
import CourseInfo from "@/components/sections/course/course-info";
import ClientLogos from "@/components/common/client-logos";
import About from "@/components/sections/course/about";
// import Trainers from "@/components/common/trainers";
import Faq from "@/components/common/faq";
import CourseMapSection from "@/components/sections/course/course-map-section";
import StickyFooter from "@/components/common/sticky-footer";
import BrochureGate from "@/components/common/brochure-gate";

import { PageToc } from "@/components/sections/course/lazy-sections";
import Curriculum from "@/components/sections/course/curriculum";
import Skills from "@/components/sections/course/skills";
import Audience from "@/components/sections/course/audience";
import DeliveryModes from "@/components/common/delivery-modes";

import CourseWhyTrain from "@/components/sections/course/course-why-train";
import CourseGap from "@/components/sections/course/v3/course-gap";
import CourseInstructors from "@/components/sections/course/v3/course-instructors";
import CourseDelivery from "@/components/sections/course/v3/course-delivery";
import CourseRealWorld from "@/components/sections/course/v3/course-real-world";
import CourseAudience from "@/components/sections/course/v3/course-audience";
import CourseFit from "@/components/sections/course/v3/course-fit";
import CourseScenarios from "@/components/sections/course/v3/course-scenarios";
import CourseFrameworks from "@/components/sections/course/v3/course-frameworks";
import CourseTools from "@/components/sections/course/v3/course-tools";
import WhyEdstellar from "@/components/sections/course/why-edstellar";
import AlsoFromEdstellar from "@/components/sections/course/also-from-edstellar";
import V2Products from "@/components/sections/course/v2/products";
import { COURSE_V2_DEFAULTS } from "@/content/courses/v2";

import GroupQuote from "@/components/forms/group-quote";
import LeadForm from "@/components/forms/lead-form";
import HtmlBlock from "@/components/common/html-block";

/**
 * Course page design.
 *
 * A template composes sections and nothing else — no fetching, no data
 * shaping, no `"use client"` (TASTE.md §6.3). Keys below are the CMS's own
 * component slugs, unchanged, because the CMS shape *is* the view model.
 *
 * `SlideSection` is deliberately absent: the CMS models that content as
 * `Testimonials`, and rendering both would put the same quotes on the page
 * twice. The component is kept in `sections/course/` — it is the alternative
 * visual treatment of the same data, and which one ships is a design call.
 */
export default function CoursePage({ course }) {
  // Trainers section is hidden for now — restore this with `<Trainers>` below.
  // // Mirrors trainers.jsx's own `dynamic_data ?? people` precedence, so this
  // // agrees with whether `<Trainers>` below actually renders anything.
  // const hasTrainers = Boolean(
  //   (course.trainers?.dynamic_data ?? course.trainers?.people)?.length,
  // );

  const { customBlocks = [] } = course;

  // "Generative AI (GenAI) Corporate Training" → "Generative AI (GenAI)".
  const topic = String(course.name ?? "").replace(/\s+(Corporate\s+)?Training$/i, "");

  // The domain's trainer-faces strip, shared by the proof bar and the
  // curriculum's author credit.
  const trainersImage = {
    src: course.trainers_thumbnail,
    // "Generative AI (GenAI) Corporate Training" → "Expert Generative AI (GenAI) trainers".
    alt: `Expert ${topic} trainers`,
  };

  // The new-design delivery section (same test as its own empty-data guard).
  // When it renders, the old "Training Delivery Modes" section does not.
  // The two audience sections are independent: the old one (CMS `audience`)
  // shows only when it has departments or roles, the new one (CMS
  // `course_v3_audience`) only when it has heading + lenses — same tests as
  // their own empty-data guards.
  const hasOldAudience = Boolean(course.audience?.departments?.length || course.audience?.roles?.length);
  const hasNewAudience = Boolean(course.course_v3_audience?.heading && course.course_v3_audience.lenses?.length);
  // Same test as CourseFrameworks' own empty-data guard.
  const hasFrameworks = Boolean(course.course_v3_frameworks?.heading && course.course_v3_frameworks.items?.some((it) => it.title));
  const hasNewDelivery = Boolean(course.course_v3_delivery_modes?.heading && course.course_v3_delivery_modes.stages?.length);

  // "Last revised" under the hero breadcrumb is for new-design courses
  // only — those whose `course_v3_gap` section renders (same test as
  // CourseGap's own guard). Other courses get no date line.
  const revisedDate = course.course_v3_gap?.heading ? course.updated_at : null;
  const revisedEst = course.course_v3_gap?.heading ? course.est_updated_time : null;

  // "Edstellar Products That Extend Your Training" — the same shared block
  // the v2 design shows (`course_products` in content/courses/v2/defaults.json,
  // identical for every course). It sits in the "Why Choose Edstellar" section,
  // just above "How Edstellar Delivers the Training".
  const products = <V2Products data={COURSE_V2_DEFAULTS.course_products} />;

  // Every brochure button on the page (the domain's PDF) opens the
  // gated-download drawer.
  return (
    <BrochureGate
      // Only a key reaches the client — the PDF URL is resolved on the server.
      brochureKey={course.brochure ? `course:${course.slug}` : null}
      title={course.domain_name ? `${course.domain_name} training brochure` : "Training brochure"}
    >
      {course.hero_v2
        ? <CourseBannerV2 banner={course.hero_v2} breadcrumbs={course.breadcrumbs?.items} revised={revisedDate} revisedEst={revisedEst} />
        : <Hero
            hero={course.hero}
            breadcrumbs={course.breadcrumbs?.items}
            headingSize=""
            className="py-15 lg:py-15"
            askAi={<CourseAskAi topic={topic} slug={course.slug} />}
            revised={(revisedDate || revisedEst) && <LastRevised date={revisedDate} estTime={revisedEst} />}
          />
      }
      <CourseInfo
        proof={course.proof}
        capabilityModel={course.CapabilityModel}
        trainersImage={trainersImage}
      />
      {course.why_teams_train_now && <CourseWhyTrain data={course.why_teams_train_now} />}
      <ClientLogos heading="Trusted as a Leading Corporate Training Provider by" />
      <About about={course.about} />
      <CourseGap data={course.course_v3_gap} />

      <PageToc
        toc={course.pageToc}
        modules={course.curriculum?.modules}
        hasTrainers={false}
        // One TOC row per section that actually renders — each test mirrors
        // that section's own empty-data guard.
        sections={[
          course.curriculum?.modules?.length && "curriculum",
          course.skills?.items?.length && "skills",
          (hasNewAudience || hasOldAudience) && "audience",
          !hasNewDelivery && course.deliveryModes?.tabs?.length && "delivery",
          (course.faqs ?? course.Faqs)?.items?.length && "faqs",
          course.course_v3_scenario?.heading && course.course_v3_scenario.items?.length && "lab",
          course.course_v3_frameworks?.heading && course.course_v3_frameworks.items?.some((it) => it.title) && "toolkit",
          course.course_v3_fit?.heading && course.course_v3_fit.cohorts?.length && "fit",
          course.Course_v3_realWorld?.heading && course.Course_v3_realWorld.items?.length && "realworld",
          course.course_v3_practitioners?.heading && "instructor",
        ].filter(Boolean)}
      >
        <Curriculum curriculum={course.curriculum} trainersImage={trainersImage} topic={topic} />
        <CourseScenarios data={course.course_v3_scenario} modules={course.curriculum?.modules} />
        {/* The tools card closes the frameworks section, as in the design; a
            course without frameworks gets it as its own section. */}
        <CourseFrameworks data={course.course_v3_frameworks} coursePath={course.slug}>
          <CourseTools data={course.course_v3_tools} />
        </CourseFrameworks>
        {!hasFrameworks && <CourseTools data={course.course_v3_tools} standalone />}
        <Skills skills={course.skills} progression={course.course_v3_skills_progression} />
        <CourseFit data={course.course_v3_fit} />
        {/* Each audience section shows only when its own CMS component is present.
            If both are, the old one keeps the #audience anchor. */}
        <Audience audience={course.audience} topic={topic} />
        <CourseAudience
          data={course.course_v3_audience}
          modules={course.curriculum?.modules}
          id={hasOldAudience ? "audience-teams" : "audience"}
        />
        <CourseRealWorld data={course.Course_v3_realWorld} />
        {/* The new delivery section (below, in "Why Edstellar") replaces this one. */}
        {!hasNewDelivery && (
          <DeliveryModes
            deliveryModes={course.deliveryModes}
            topic={topic || undefined}
          />
        )}
        {/* <Trainers trainers={course.trainers} /> */}
        <CourseInstructors data={course.course_v3_practitioners} />
        <Faq faqs={course.faqs ?? course.Faqs} collapsible />
      </PageToc>

      {/* Custom HTML blocks from the CMS render here — outside PageToc so
          full-width sections are never constrained by the sticky TOC layout.
          Ordered by sort_order; renders nothing when the CMS sends none. */}
      {customBlocks.map((b) => <HtmlBlock key={b.slug} html={b.html} />)}

      <WhyEdstellar data={course.learning_path ?? course.WhyEds} relatedCourses={course.related_courses} currentPath={`/corporate-training/${course.slug}`} />
      {/* With delivery data, the delivery section replaces the map section's
          dark approach panel (where the design puts it). Without a map
          section, it stands on its own. */}
      {course.mapsectionData ? (
        <CourseMapSection
          data={course.mapsectionData}
          approachSlot={hasNewDelivery ? <CourseDelivery data={course.course_v3_delivery_modes} embedded /> : null}
          productsSlot={products}
        />
      ) : (
        <>
          <Box className="w-full bg-[#F3F1E8] px-5 pt-10 lg:px-10 lg:pt-20">{products}</Box>
          <CourseDelivery data={course.course_v3_delivery_modes} />
        </>
      )}
      <AlsoFromEdstellar />
      <GroupQuote courseName={course.name} />
      <LeadForm data={course.leadForm} thankYou="course" branch="course" />
      <StickyFooter data={course.stickyFooter} />
    </BrochureGate>
  );
}

/** Workload for the `Course` JSON-LD the route emits. */
export function courseWorkload(course) {
  const stat = course.proof?.stats?.find((item) => item.label === "Hours");
  return stat ? `${stat.value} hours` : undefined;
}

import Hero from "@/components/common/hero";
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
import WhyEdstellar from "@/components/sections/course/why-edstellar";
import AlsoFromEdstellar from "@/components/sections/course/also-from-edstellar";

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

  // Every brochure button on the page (the domain's PDF) opens the
  // gated-download drawer.
  return (
    <BrochureGate
      // Only a key reaches the client — the PDF URL is resolved on the server.
      brochureKey={course.brochure ? `course:${course.slug}` : null}
      title={course.domain_name ? `${course.domain_name} training brochure` : "Training brochure"}
    >
      {course.hero_v2
        ? <CourseBannerV2 banner={course.hero_v2} breadcrumbs={course.breadcrumbs?.items} />
        : <Hero
            hero={course.hero}
            breadcrumbs={course.breadcrumbs?.items}
            headingSize=""
            className="py-15 lg:py-15"
            askAi={<CourseAskAi topic={topic} slug={course.slug} />}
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

      <PageToc
        toc={course.pageToc}
        modules={course.curriculum?.modules}
        hasTrainers={false}
      >
        <Curriculum curriculum={course.curriculum} trainersImage={trainersImage} topic={topic} />
        <Skills skills={course.skills} />
        <Audience audience={course.audience} topic={topic} />
        <DeliveryModes
          deliveryModes={course.deliveryModes}
          topic={topic || undefined}
        />
        {/* <Trainers trainers={course.trainers} /> */}
        <Faq faqs={course.faqs ?? course.Faqs} collapsible />
      </PageToc>

      {/* Custom HTML blocks from the CMS render here — outside PageToc so
          full-width sections are never constrained by the sticky TOC layout.
          Ordered by sort_order; renders nothing when the CMS sends none. */}
      {customBlocks.map((b) => <HtmlBlock key={b.slug} html={b.html} />)}

      <WhyEdstellar data={course.learning_path ?? course.WhyEds} relatedCourses={course.related_courses} />
      <CourseMapSection data={course.mapsectionData} />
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

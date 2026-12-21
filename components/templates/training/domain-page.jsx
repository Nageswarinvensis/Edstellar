import Hero from "@/components/common/hero";
import DomainProof from "@/components/sections/domain/domain-proof";
import ClientLogos from "@/components/common/client-logos";
import StickyNavbar from "@/components/sections/domain/sticky-navbar";
import About from "@/components/sections/domain/about";
import Topics from "@/components/sections/domain/topics";
import Program from "@/components/sections/domain/program";
import Bundles from "@/components/sections/domain/bundles";
import ByRole from "@/components/sections/domain/byrole";
import ExploreCategories from "@/components/sections/domain/explore-categories";
// import Trainers from "@/components/common/trainers";
import DomainMapSection from "@/components/sections/domain/domain-map-section";
import Delivered from "@/components/sections/domain/delivered";
import DeliveryModes from "@/components/common/delivery-modes";
import StickyFooter from "@/components/common/sticky-footer";
import BrochureGate from "@/components/common/brochure-gate";
import FromEdstellar from "@/components/sections/domain/from_edstellar";
import Faq from "@/components/common/faq";
import Scope from "@/components/sections/domain/scope";
import LeadForm from "@/components/forms/lead-form";

import Outcome from "@/components/sections/domain/outcome";

/**
 * Domain page design — a training category such as Artificial Intelligence.
 *
 * Shares eight sections with the course template and adds seven of its own.
 * That sharing is only possible because sections take props and carry no
 * page-type assumptions (TASTE.md §6.2); the moment a second template
 * imports a section, it moves to `components/common/` — the one folder for
 * anything reused beyond its own template, section-sized or not (there is
 * no separate `sections/shared/` anymore).
 */
export default function DomainPage({ domain }) {
  // Trainers section is hidden for now — restore this with `<Trainers>` below.
  // // Mirrors trainers.jsx's own `dynamic_data ?? people` precedence, so this
  // // agrees with whether `<Trainers>` below actually renders anything.
  // const hasTrainers = Boolean(
  //   (domain.trainers?.dynamic_data ?? domain.trainers?.people)?.length,
  // );

  // The domain's trainer-faces strip in the proof bar, same alt pattern as
  // the course page.
  const trainersImage = {
    src: domain.meta?.trainers_thumbnail,
    alt: `Expert ${domain.name} trainers`,
  };

  // Use the CMS image if provided; fall back to the shared category banner.
  // Video is suppressed — banners are image-only on domain pages.
  const hero = {
    ...domain.hero,
    media: {
      ...domain.hero?.media,
      video: undefined,
      image:
        domain.hero?.media?.image ??
        "https://media.edstellar.com/Category-banner.webp",
    },
  };

  // The course list as the two interactive sections (Program, Bundles) get
  // it — everything they get is also sent to the browser as page data, so
  // each course carries only the fields they read (audit M6):
  // - no `id`: neither reads it (the catalog keys its cards by `href`);
  // - no `image`: neither shows course images (the "Popular programs"
  //   images come from Topics, which runs on the server only and keeps the
  //   full list);
  // - no empty `bundles: []`: Bundles reads `course.bundles?.find(…)`, so a
  //   missing list is the same as an empty one. Non-empty lists, with their
  //   bundle ids, are kept.
  const browserCourses = domain.coursesData?.courses
    ? {
        ...domain.coursesData,
        // eslint-disable-next-line no-unused-vars
        courses: domain.coursesData.courses.map(({ id, image, bundles, ...course }) =>
          bundles?.length ? { ...course, bundles } : course,
        ),
      }
    : domain.coursesData;

  // Every brochure button on the page opens the gated-download drawer.
  return (
    <BrochureGate
      // Only a key reaches the client — the PDF URL is resolved on the server.
      brochureKey={domain.brochure && domain.slug ? `domain:${domain.slug}` : null}
      title={domain.name ? `${domain.name} training brochure` : "Training brochure"}
    >
      <Hero hero={hero} breadcrumbs={domain.breadcrumbs} />
      <DomainProof proof={domain.proof} trainersImage={trainersImage} />
      <ClientLogos heading="Trusted as a Leading Corporate Training Provider by" />

      <StickyNavbar data={domain.sticky_nav} />
      <About about={domain.about} ctaBannerData={domain.about?.cta_banner} />
      <Topics
        data={domain.topicsData}
        courses={domain.coursesData}
        domainName={domain.name}
        courseCount={domain.coursesData?.courses?.length ?? domain.programData?.catalog?.courseCount}
      />
      {/* Catalog heading and intro: the CMS `programData`, else the `courses`
          config (`programs_heading` / `programs_desc`); neither → not rendered. */}
      <Program
        data={{
          heading: domain.coursesData?.programs_heading,
          description: domain.coursesData?.programs_desc,
          ...domain.programData,
          defaultDelivery: domain.delivery,
        }}
        courses={browserCourses}
      />
      <Bundles
        data={domain.bundlesData}
        courses={browserCourses}
      />
      <ByRole data={domain.byRoleData} />
      <ExploreCategories data={domain.exploreCategoriesData} />
      <Outcome data={domain.outcomeData} />
      <DeliveryModes
        deliveryModes={domain.deliveryModes}
        topic={domain.name}
        className="bg-paper-cream"
        showSectionCta={false}
      />
      {/* <Trainers trainers={domain.trainers} desktopCards={4} /> */}

      <DomainMapSection data={domain.mapsectionData} className="bg-paper-warm" />
      <Delivered data={domain.deliveredData} />
      <FromEdstellar data={domain.fromedstellarData} />
      <Faq
        faqs={domain.faqs}
        innerClassName="max-w-[920px] mx-auto"
        showCta={false}
        className="bg-paper-warm"
      />
      <Scope data={domain.scopeData} />
      <LeadForm data={domain.leadForm} background="paper-warm" thankYou="category" />
      <StickyFooter data={domain.stickyFooter} />
    </BrochureGate>
  );
}

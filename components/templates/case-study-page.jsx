import CtaBand from "@/components/sections/consulting/cta-band";
import StudyHero from "@/components/sections/case_studies/study-hero";
import StudyArticle from "@/components/sections/case_studies/study-article";

/** `/case-study/{slug}` — hero, the article with its promo rail, then the
 * newsletter band. No "latest courses" block: a generic course list read as
 * unrelated to the story (audit M5, Invensis). */
export default function CaseStudyPage({ study, breadcrumbs }) {
  return (
    <>
      <StudyHero title={study.title} data={study.hero} breadcrumbs={breadcrumbs} />
      <StudyArticle title={study.title} body={study.body} promo={study.promo} />
      <CtaBand data={study.cta} />
    </>
  );
}

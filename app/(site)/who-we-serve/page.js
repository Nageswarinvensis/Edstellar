import { pageData } from "@/lib/content/who-we-serve";
import { buildMetadata } from "@/lib/seo/metadata";
// import SchemaOrg from "@/components/seo/schema-org";
import JsonLd from "@/components/seo/json-ld";
import StickyTabs from "@/components/sections/domain/sticky-navbar";
import WwsHero from "@/components/sections/who-we-serve/wws-hero";
import ProofBar from "@/components/common/proof-bar";
import Section from "@/components/ui/Section";
import ClientLogos from "@/components/common/client-logos";
import WwsOrgExplorer from "@/components/sections/who-we-serve/wws-org-explorer";
import WwsCompare from "@/components/sections/who-we-serve/wws-compare";
import WwsCtaBand from "@/components/sections/who-we-serve/wws-cta-band";
import WwsIndustries from "@/components/sections/who-we-serve/wws-industries";
import WwsRoles from "@/components/sections/who-we-serve/wws-roles";
import WwsGlobal from "@/components/sections/who-we-serve/wws-global";
import WwsWhy from "@/components/sections/who-we-serve/wws-why";
import WwsTools from "@/components/sections/who-we-serve/wws-tools";
import WwsFaq from "@/components/sections/who-we-serve/wws-faq";
import WwsContact from "@/components/sections/who-we-serve/wws-contact";

export const revalidate = 300;

export const metadata = buildMetadata({
  title: "Who We Serve: Organizational Training & Development",
  description:
    "Organizational training and development for start-ups, small and mid-sized businesses, enterprises, non-profits, education and government, in 100+ countries and 10+ languages.",
  path: "/who-we-serve",
});

const BREADCRUMBS = [
  { href: "/", label: "Edstellar" },
  { label: "Who We Serve" },
];

export default function WhoWeServePage() {
  const BASE = "https://www.edstellar.com";
  const pageUrl = `${BASE}/who-we-serve`;

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        "url": pageUrl,
        "name": metadata.title,
        ...(metadata.description && { "description": metadata.description }),
        "inLanguage": "en-US"
      }} />
      {BREADCRUMBS?.length > 0 && (
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "@id": `${pageUrl}#breadcrumb`,
          "itemListElement": BREADCRUMBS.map((item, i) => ({
            "@type": "ListItem",
            "position": i + 1,
            "name": item.label,
            "item": item.href === "/" ? BASE : item.href?.startsWith("http") ? item.href : item.href ? `${BASE}${item.href}` : pageUrl
          }))
        }} />
      )}
      {/* No <main> here: the site layout's <main id="main"> already wraps the page. */}
      <>
      {/* <SchemaOrg breadcrumbs={BREADCRUMBS} /> */}
      <WwsHero data={pageData.hero} />
      <Section aria-label="Edstellar at a glance" className="bg-navy-deep">
        <ProofBar layout="spread" stats={pageData.proof} />
      </Section>
      <ClientLogos />
      <StickyTabs data={pageData.stickyNav} />
      <WwsOrgExplorer data={pageData.orgExplorer} />
     
      <WwsCtaBand data={pageData.ctaBand} />
      <WwsIndustries data={pageData.industries} />
      <WwsRoles data={pageData.roles} />
      <WwsGlobal data={pageData.global} />
       <WwsCompare data={pageData.compare} />
      {/* <WwsWhy data={pageData.why} /> */}
      <WwsTools data={pageData.tools} />
      <WwsFaq data={pageData.faq} />
      <WwsContact data={pageData.contact} />
      </>
    </>
  );
}

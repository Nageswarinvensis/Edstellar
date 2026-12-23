import Box from "@/components/ui/Box";
import AppProviders from "@/components/providers/app-providers";
import SiteHeader from "@/components/layout/site-header";
import FooterBand from "@/components/layout/footer-band";
import SiteFooter from "@/components/layout/site-footer";
import ReadingProgress from "@/components/common/reading-progress";
import NavigationProgress from "@/components/common/navigation-progress";
import JsonLd from "@/components/seo/json-ld";
import { FOOTER_CONTACT } from "@/lib/constants";

/** Schema.org country codes for the footer's phone lines. */
const AREA_SERVED = { "United States": "US", "United Kingdom": "GB", India: "IN" };

/** One ContactPoint per country phone line, from the same list the footer
 * shows (`FOOTER_CONTACT`), so the schema and the visible numbers cannot
 * drift apart. `telephone` is the international number from the tel: link. */
const PHONE_CONTACT_POINTS = FOOTER_CONTACT.filter((item) => item.href?.startsWith("tel:")).map((item) => ({
  "@type": "ContactPoint",
  "contactType": "training enquiries",
  "telephone": item.href.slice("tel:".length),
  ...(AREA_SERVED[item.label] ? { "areaServed": AREA_SERVED[item.label] } : {}),
  "availableLanguage": "English",
}));

const BASE = "https://www.edstellar.com";

/**
 * The site shell — header, `<main>` landmark, footer.
 *
 * This is a layout boundary, and the only one most pages ever touch. Because
 * every page under `(site)/` shares this one instance, `SiteHeader` is never
 * unmounted by navigation: dropdown state, the scroll-progress bar and the
 * `header-visibility` store all survive moving between pages. Splitting this
 * into one layout per section would break that (TASTE.md §1.4).
 *
 * Server Component. **Never fetch here** — it would block every page on the
 * site (TASTE.md §8.2).
 */
export default function SiteLayout({ children }) {
  return (
    <>
      {/* Organization — defined once for the whole site (the full entity,
          not just a name) so every page's publisher / provider reference
          resolves to it. Pages must not repeat it. */}
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${BASE}/#organization`,
        "name": "Edstellar",
        "url": BASE,
        "description": "Edstellar is a learning and development solutions company for growing businesses worldwide. It provides training needs analysis, talent assessments, L&D and OD consulting, corporate training, leadership development, coaching, managed learning services and its own learning platforms, delivered in 100+ countries and 10+ languages.",
        "logo": {
          "@type": "ImageObject",
          "url": "https://www.edstellar.com/course/edstellar.svg"
        },
        "sameAs": [
          "https://www.linkedin.com/company/edstellarofficial/",
          "https://www.youtube.com/@edstellarofficial",
          "https://x.com/edstellarglobal",
          "https://www.facebook.com/edstellarofficial/",
          "https://www.instagram.com/edstellarofficial/"
        ],
        "contactPoint": [
          {
            "@type": "ContactPoint",
            "contactType": "training enquiries",
            "email": "contact@edstellar.com",
            "url": "https://www.edstellar.com/contact-us"
          },
          ...PHONE_CONTACT_POINTS,
        ],
        "knowsAbout": [
          "Corporate training",
          "Learning and development consulting",
          "Organizational development consulting",
          "Talent assessments",
          "Leadership coaching",
          "Team coaching",
          "Managed L&D services",
          "Learning management systems",
          "Capability analytics"
        ],
        // Site-wide, so it keeps the original list: domain and course pages
        // show the old regions. Consulting pages carry the four delivery
        // regions in their own CMS Service schema, chips and hero tooltip.
        "areaServed": [
          "North America",
          "Europe",
          "Asia-Pacific",
          "Middle East",
          "Africa",
          "Latin America and the Caribbean"
        ]
      }} />

      {/* WebSite — defined once; pages reference it via #website @id. */}
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${BASE}/#website`,
        "url": BASE,
        "name": "Edstellar"
      }} />

      <NavigationProgress />
      <ReadingProgress />
      <SiteHeader />
      <AppProviders>
        {/* Not focusable (no tabIndex) on purpose. After every client-side
            navigation Next's router focuses the first element of the new
            page — here this <main> — with a plain focus(), and focusing it
            scrolled the page down by the sticky header's height, hiding the
            H1. The skip link's #main target still works: browsers move the
            focus starting point to it without it being focusable. */}
        <Box as="main" id="main" className="bg-paper text-ink outline-none">
          {children}
          {/* The pre-footer band ("Put these ideas to work…", by page family)
              is the page's closing call to action, so it belongs to <main>
              rather than the <footer> landmark (audit L2). It renders
              nothing on pages that end with their own form. */}
          <FooterBand />
        </Box>
      </AppProviders>
      <SiteFooter />
    </>
  );
}

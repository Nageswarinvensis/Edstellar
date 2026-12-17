import { Sora, Cormorant_Garamond, DM_Sans, DM_Mono } from "next/font/google";

import { SITE } from "@/lib/constants";
// import SchemaOrg from "@/components/seo/schema-org";
// Zoho SalesIQ chat widget temporarily disabled — re-enable when ready.
// import ZohoSalesIq from "@/components/layout/zoho-salesiq";
import GoogleAnalytics from "@/components/layout/google-analytics";
import MicrosoftClarity from "@/components/layout/microsoft-clarity";
import { DEFAULT_OG_IMAGE } from "@/lib/seo/metadata";
import "./globals.css";

/**
 * Root layout. Fonts, `metadataBase`, the document shell, Google Analytics
 * and the Zoho SalesIQ chat widget (here rather than in the footer so `(bare)`
 * pages get them too).
 *
 * The header and footer live in `(site)/layout.js` rather than here, so a page
 * can opt out of them by living in `(bare)/` instead. There is exactly one
 * root layout: a second one would turn every navigation between groups into a
 * full page load (TASTE.md §1.4).
 */

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  preload: false,
});

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Corporate Training and Consulting`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  openGraph: {
    locale: "en_US",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@edstellarglobal",
    images: [DEFAULT_OG_IMAGE],
  },
  // Domain ownership check for Twilio; every page inherits it.
  other: {
    "twilio-domain-verification": "df46382efd09591bc409fe52bb17223c",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-US" suppressHydrationWarning>
      <body
        className={`${sora.variable} ${cormorant.variable} ${dmSans.variable} ${dmMono.variable} antialiased`}
      >
        {/* Skip link (WCAG 2.4.1): the first thing a keyboard user tabs to,
            hidden until focused, so they can jump past the header's menus
            straight to the page's <main id="main">, which every layout and
            error page carries. Above the sticky header (z-900) when shown. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[1000] focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:font-body focus:text-sm focus:leading-normal focus:font-semibold focus:text-lime focus:outline-2 focus:outline-offset-2 focus:outline-lime"
        >
          Skip to main content
        </a>
        {/* <SchemaOrg website /> */}
        {children}
        {/* <ZohoSalesIq /> */}
        <GoogleAnalytics />
        <MicrosoftClarity />
      </body>
    </html>
  );
}

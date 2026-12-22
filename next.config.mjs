/** @type {import('next').NextConfig} */
const nextConfig = {
  // Where `next build` writes. The deploy sets NEXT_DIST_DIR so a build
  // never overwrites the directory the running workers are serving from and
  // writing ISR pages into — doing that livelocked the build and took the
  // site down on 13 and 16 Nov 2026. Unset, which is how pm2 and `next dev`
  // run, this is exactly ".next" as before.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Metadata always renders in <head>, never streamed. Next 15.2 streams an
  // async generateMetadata to the end of <body> for any user agent it doesn't
  // list as a bot, so crawlers and link-preview tools that read only <head>
  // (or aren't on Next's list) saw no title, description, canonical or OG
  // tags on on-demand pages such as /blog/category/{slug} (audit H2, Dec
  // 2026). Matching every agent makes metadata blocking everywhere; the page
  // body waits on the same CMS data anyway.
  htmlLimitedBots: /.*/,
  experimental: {
    serverActions: {
      // Files go to Zoho through Server Actions, whose default body limit is
      // 1 MB: the course group-quote's requirements Excel (up to 4 MB) and
      // the RFP form's documents (up to 25 MB in total, plus the fields).
      bodySizeLimit: "26mb",
    },
  },
  // Clickjacking protection: no other site may show our pages in a frame.
  // `frame-ancestors` is the modern equivalent; X-Frame-Options stays for
  // older browsers and scanners. (The L&D consulting page's samples are
  // framed from media.edstellar.com, which these headers don't govern.)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
  // Old URLs → their current ones (the CMS renamed these site pages,
  // Oct 2026). Permanent, so links and rankings carry over. Each goes straight
  // to its final URL — no redirect chains.
  async rewrites() {
    return [
      { source: "/platforms/polaris", destination: "/polaris.html" },
      { source: "/platforms/orbit", destination: "/orbit.html" },
      { source: "/platforms/meridian", destination: "/meridian.html" },
      { source: "/platforms/spectra-lms", destination: "/spectra-lms.html" },
      { source: "/platforms/tna-tni-engine", destination: "/tna-tni-engine.html" },
      { source: "/platforms/zenith", destination: "/zenith.html" },
      { source: "/platforms/capability-os", destination: "/capability-os.html" },
    ];
  },
  async redirects() {
    const moved = [
      ["/training-needs-analysis", "/training-needs-analysis-services"],
      ["/training-needs-analysis-solutions", "/training-needs-analysis-services"],
      ["/coaching-services", "/coaching-solutions"],
      // Capability OS lives under /platforms (canonical, nav, sitemap); the
      // bare URL used to serve the same page as a duplicate.
      ["/capability-os", "/platforms/capability-os"],
      // TNA/TNI engine: one page, canonical /platforms/tna-tni-engine.
      ["/platforms/tna", "/platforms/tna-tni-engine"],
      ["/platforms/tni", "/platforms/tna-tni-engine"],
      // The program enquiry form now opens in the program's pop-up on the
      // sector page; the old standalone form pages go back to it.
      ["/training-for-universities-enquiry", "/training-for-universities#explore-programs"],
      ["/training-for-government-enquiry", "/government-employees-training-courses#explore-program"],
      ["/terms-and-conditions", "/terms-conditions"],
      ["/managed-training-services", "/managed-learning-services/managed-training"],
      // Case studies live at the live site's URLs, not under /resources.
      ["/resources/case-studies", "/case-studies"],
      ["/resources/case-studies/:slug", "/case-study/:slug"],
      // L&D templates keep the live site's /templates/{slug} URL (TASTE.md
      // §1.1); the CMS templates hub links them under /resources.
      ["/resources/templates/:slug", "/templates/:slug"],
      [
        "/managed-learning-services/managed-training-services",
        "/managed-learning-services/managed-training",
      ],

      ...[
        ["learning-strategy-design-consulting", "learning-strategy"],
        ["learning-strategy-design", "learning-strategy"],
        ["learning-content-development-services", "learning-content-design-development"],
        ["learning-content-development", "learning-content-design-development"],
        ["learning-technology-consulting", "learning-technology"],
      ].map(([from, to]) => [
        `/learning-development-consulting-services/${from}`,
        `/learning-development-consulting-services/${to}`,
      ]),

      ...[
        ["dei-consulting", "diversity-equity-inclusion"],
        ["culture-transformation-consulting", "cultural-transformation"],
        ["employee-engagement-consulting", "employee-engagement"],
        ["leadership-effectiveness-consulting", "leadership-effectiveness"],
        ["leadership-effectiveness-planning", "leadership-effectiveness"],
        ["organization-design-consulting", "organization-design"],
        ["performance-management-consulting", "performance-management"],
        ["strategic-workforce-planning-consulting", "strategic-workforce-planning"],
        ["succession-planning-consulting", "succession-planning"],
        ["change-management-consulting", "change-management"],
      ].map(([from, to]) => [
        `/organizational-development-consulting/${from}`,
        `/organizational-development-consulting/${to}`,
      ]),

      ...[
        ["assessment-development-centers-consulting", "assessment-development-centers"],
        ["behavioral-psychological-profiling", "behavioral-assessment"],
        ["behavioral-assessment-services", "behavioral-assessment"],
        ["team-effectiveness-assessment-services", "team-effectiveness-assessment"],
        ["organizational-alignment-consulting", "360-degree-feedback"],
        ["cognitive-ability-assessment", "cognitive-ability-aptitude-testing"],
        ["language-proficiency-assessment", "english-proficiency-assessment"],
        ["skill-gap-competency-assessment", "skills-proficiency-assessment"],
      ].map(([from, to]) => [
        `/talent-assessment-services/${from}`,
        `/talent-assessment-services/${to}`,
      ]),
    ];

    return [
      ...moved.map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
      // The L&D content samples moved to the media CDN (Nov 2026).
      {
        source: "/samples/learning-content/:file",
        destination: "https://media.edstellar.com/learning_content_formats/:file",
        permanent: true,
      },
    ];
  },
  images: {
    // On Vercel (staging) images are served straight from their source:
    // the project's optimization allowance ran out and Vercel answered every
    // image with 402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED. Everywhere else
    // (the live server, local dev) Next resizes them itself with sharp, so
    // <Image> sends a srcset and phones get a smaller file. Vercel sets
    // VERCEL=1 on its builds.
    unoptimized: process.env.VERCEL === "1",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.edstellar.com",
      },
      {
        protocol: "https",
        hostname: "cdn.prod.website-files.com",
      },
    ],
  },
};

export default nextConfig;

import "server-only";

import { after } from "next/server";

import {
  BUDGET_RANGES,
  CHALLENGES_BY_INTEREST,
  COMPANY_SIZES,
  CONSULTING_INTERESTS,
  EMPLOYEES_IMPACTED,
  TIMELINES,
} from "@/content/consulting-form";
import { RETREAT_INTERESTS } from "@/content/leadership-retreats";
import { ALSO_INTERESTED, PLATFORMS, challengesFor } from "@/content/platform-form";
import { RFP_PAGE } from "@/content/company/request-for-proposal";
import { BRIEF } from "@/lib/nav-data";
import { COUNTRIES } from "@/lib/countries";
import { LINKEDIN_PROFILE_MESSAGE, LINKEDIN_PROFILE_PATTERN } from "@/lib/constants";
import {
  deliverCatalogDownload,
  deliverCourseQuote,
  deliverGlobalNavigation,
  deliverGuestAuthor,
  deliverLdConsulting,
  deliverLdTool,
  deliverLeadershipRetreat,
  deliverPartnership,
  deliverPlatformEnquiry,
  deliverRfp,
  deliverTrainingEnquiry,
} from "@/lib/leads/zoho";
import { deliverWebsiteLead } from "@/lib/leads/website-api";
import { notifyCliq } from "@/lib/leads/cliq";
import { spamReason } from "@/lib/leads/spam-trap";

/**
 * Lead capture — the one pipeline behind both `app/api/leads/route.js` and
 * the form Server Actions in `lib/actions/`. Rate limit, honeypot, validate,
 * deliver; it answers `{ status, body }` and the caller turns that into an
 * HTTP response or an action result.
 *
 * Validation runs here as well as in the form because client-side validation
 * is a UX affordance, not a control — this must assume the submission did not
 * come from the form (TASTE.md §7.1).
 *
 * **Nothing here logs a submitted value.** Names, emails and phone numbers are
 * PII; a stack trace carrying a lead's email into a log aggregator is a real
 * incident, so failures are logged by shape only.
 */

/** Max requests per window, per IP. */
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60_000;

/**
 * In-memory rate limiting. Correct for a single instance and useless across
 * several, which is the honest state of this until a shared store exists —
 * see TASTE.md §13. It is here because no limit at all means an open relay
 * into the sales pipeline.
 */
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);

  // Bound the map so a spray of unique IPs cannot grow it without limit.
  if (hits.size > 10_000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
    }
  }

  return recent.length > RATE_LIMIT;
}

/** The course group-quote's requirements file: the live form's types and limit. */
const COURSE_FILE_TYPES = /\.(xls|xlsx)$/i;
const COURSE_FILE_MAX_BYTES = 4 * 1024 * 1024;

/** The RFP form's documents: its types, count and total size, as the form
 * itself checks them (`content/company/request-for-proposal.js`). */
const RFP_FORM = RFP_PAGE.submit;
const RFP_FILE_TYPES = /\.(pdf|docx|xlsx)$/i;

function rfpFileErrors(files) {
  if (files.length > RFP_FORM.files.max_files) return { files: `Upload up to ${RFP_FORM.files.max_files} files.` };
  if (files.some((file) => !RFP_FILE_TYPES.test(file.name))) return { files: "Upload PDF, DOCX or XLSX files only." };
  if (files.reduce((sum, file) => sum + file.size, 0) > RFP_FORM.files.max_mb * 1024 * 1024) {
    return { files: `Files must total ${RFP_FORM.files.max_mb}MB or less.` };
  }
  return {};
}

/** The header brief composer's options for one sentence slot. */
function briefOptions(key) {
  return BRIEF.slots.find((slot) => slot.k === key)?.options.map((option) => option.label) ?? [];
}

/** The live Zoho PartnershipForm's dropdown options. */
const PARTNERSHIP_TYPES = ["Resellers", "Affiliates"];
const TARGET_SEGMENTS = ["B2B", "B2C", "B2B and B2C"];

/**
 * Where each form's leads go, keyed by the `source` it submits with: the
 * fields that destination needs beyond name/email/phone, the allowed values
 * of its dropdowns (Zoho rejects anything outside its own option list), and
 * the delivery itself; `phone: false` / `name: false` for a form without
 * that field. A
 * source with no entry has no destination yet and
 * fails loudly (`deliver` below) — a form that reports success while
 * discarding the lead is worse than one that reports failure.
 */
const DESTINATIONS = {
  "training-enquiry": {
    required: ["company", "jobTitle", "country"],
    deliver: deliverTrainingEnquiry,
    // The course pages' footer form (`LeadForm`, Branch "course") also goes
    // to our own lead API.
    alsoDeliver: (lead) => (lead.branch === "course" ? deliverWebsiteLead : null),
    // Zoho Cliq alert after each submission (`lib/leads/cliq.js`) — every
    // page with a training enquiry form: contact, course, domain, blog, etc.
    notify: true,
  },
  "ld-consulting": {
    required: ["company", "jobTitle", "country", "companySize", "interest", "challenge", "timeline"],
    options: {
      companySize: COMPANY_SIZES,
      interest: CONSULTING_INTERESTS,
      employeesImpacted: EMPLOYEES_IMPACTED,
      timeline: TIMELINES,
      budget: BUDGET_RANGES,
    },
    // The challenge list depends on the interest, as on the live form.
    check: (lead) =>
      lead.challenge && !(CHALLENGES_BY_INTEREST[lead.interest] ?? []).includes(lead.challenge)
        ? { challenge: "Select a challenge for your consulting interest." }
        : {},
    deliver: deliverLdConsulting,
    notify: true,
  },
  "platform-enquiry": {
    required: ["company", "jobTitle", "country", "platform", "companySize", "challenge", "timeline"],
    options: {
      platform: PLATFORMS,
      companySize: COMPANY_SIZES,
      employeesImpacted: EMPLOYEES_IMPACTED,
      timeline: TIMELINES,
      budget: BUDGET_RANGES,
    },
    // The challenge list depends on the platform, as on the form.
    check: (lead) => ({
      ...(lead.challenge && !challengesFor(lead.platform).includes(lead.challenge)
        ? { challenge: "Select a challenge from the list." }
        : {}),
      ...(lead.alsoInterested.every((value) => ALSO_INTERESTED.some((option) => option.value === value))
        ? {}
        : { alsoInterested: "Select from the listed platforms." }),
    }),
    deliver: deliverPlatformEnquiry,
    notify: true,
  },
  partnership: {
    required: ["country", "partnershipType"],
    options: {
      audience: ["business", "individual"],
      partnershipType: PARTNERSHIP_TYPES,
      targetSegment: TARGET_SEGMENTS,
    },
    // The businesses tab also asks for the company and a target segment.
    check: (lead) =>
      lead.audience === "business"
        ? {
            ...(lead.company ? {} : { company: REQUIRED_MESSAGES.company }),
            ...(lead.targetSegment ? {} : { targetSegment: REQUIRED_MESSAGES.targetSegment }),
          }
        : lead.audience
          ? {}
          : { audience: "Choose businesses or individuals." },
    deliver: deliverPartnership,
    notify: true,
  },
  "course-quote": {
    required: ["company", "jobTitle", "country", "teamSize", "frequency"],
    check: (lead) =>
      lead.file &&
      (!COURSE_FILE_TYPES.test(lead.file.name) || lead.file.size > COURSE_FILE_MAX_BYTES)
        ? { file: "Upload an Excel file (.xls or .xlsx) of up to 4 MB." }
        : {},
    deliver: deliverCourseQuote,
    notify: true,
  },
  "leadership-retreat": {
    required: ["company", "jobTitle", "country", "retreatInterest"],
    options: { retreatInterest: RETREAT_INTERESTS },
    deliver: deliverLeadershipRetreat,
    notify: true,
  },
  "guest-author": {
    required: ["jobTitle", "linkedin"],
    phone: false,
    // Same rule as the form: a LinkedIn profile link, not another website.
    check: (lead) =>
      lead.linkedin && !LINKEDIN_PROFILE_PATTERN.test(lead.linkedin)
        ? { linkedin: LINKEDIN_PROFILE_MESSAGE }
        : {},
    deliver: deliverGuestAuthor,
    // Zoho Cliq alert after each submission (`lib/leads/cliq.js`).
    notify: true,
  },
  "global-navigation": {
    // No country: Zoho's GlobalNavigationForm has no field for it.
    required: ["company"],
    // The composer's sentence slots send their option labels — which are
    // Zoho's own dropdown values.
    options: {
      briefService: briefOptions("service"),
      briefWho: briefOptions("who"),
      briefWhere: briefOptions("where"),
    },
    check: (lead) =>
      lead.briefService || lead.message
        ? {}
        : { message: "Choose a service in the sentence above, or describe what you need." },
    deliver: deliverGlobalNavigation,
    notify: true,
  },
  rfp: {
    required: ["company", "jobTitle", "country", "docType", "deadline", "headcount", "deliveryCountries"],
    options: {
      orgType: RFP_FORM.org_types,
      docType: RFP_FORM.doc_types,
      headcount: RFP_FORM.headcounts,
    },
    check: (lead) => ({
      ...(lead.services.length ? {} : { services: REQUIRED_MESSAGES.services }),
      ...(lead.services.every((service) => RFP_FORM.services.includes(service))
        ? {}
        : { services: "Select one of the listed options." }),
      ...(lead.deadline && !/^\d{4}-\d{2}-\d{2}$/.test(lead.deadline) ? { deadline: "Enter a valid date." } : {}),
      ...(lead.portalLink && !/^https?:\/\/\S+$/i.test(lead.portalLink) ? { portalLink: "Enter a valid link." } : {}),
      ...rfpFileErrors(lead.files),
    }),
    deliver: deliverRfp,
    notify: true,
  },
  "catalog-download": {
    required: ["company"],
    // The brochure the visitor asked for — Zoho puts it in the thank-you
    // email, so only our own media host's brochures are accepted: anything
    // else would let a crafted submission send its own link from Edstellar's
    // mailbox.
    check: (lead) =>
      BROCHURE_URL.test(lead.brochure) ? {} : { brochure: "Unknown brochure." },
    deliver: deliverCatalogDownload,
    notify: true,
  },
  "ld-tool": {
    // The readiness-checklist tools on media.edstellar.com/tools/ — a
    // cross-site POST to `/api/leads` (see `app/api/leads/route.js`).
    required: ["company", "tool"],
    phone: false,
    check: (lead) =>
      /^\/tools\/[\w-]{1,150}\.html$/.test(lead.page) ? {} : { page: "Unknown tool page." },
    deliver: deliverLdTool,
    notify: true,
  },
};

const REQUIRED_MESSAGES = {
  company: "Enter your company name.",
  jobTitle: "Enter your job title.",
  country: "Select your country.",
  companySize: "Select your company size.",
  interest: "Select your primary consulting interest.",
  challenge: "Select your current challenge.",
  timeline: "Select a timeline.",
  platform: "Unknown platform.",
  partnershipType: "Select a partnership type.",
  targetSegment: "Select a target segment.",
  teamSize: "Select how many team members need training.",
  frequency: "Select one-time or recurring training.",
  retreatInterest: "Select what you are interested in.",
  linkedin: "Enter your LinkedIn profile.",
  docType: "Choose the document type.",
  deadline: "Enter the submission deadline.",
  headcount: "Select a range.",
  deliveryCountries: "List the delivery countries.",
  services: "Choose at least one service.",
  tool: "Unknown tool.",
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// A PDF on the media host, or a consulting page's HTML brochure
// (`consulting-brochure/`, formerly `consulting-brochures/`).
const BROCHURE_URL =
  /^https:\/\/media\.edstellar\.com\/(?:[\w./-]{1,240}\.pdf|consulting-brochures?\/[\w-]{1,120}\.html)$/i;
const COUNTRY_NAMES = new Set(COUNTRIES.map((c) => c.name));

function str(value) {
  return typeof value === "string" ? value.trim() : "";
}

/** A multi-value field: the non-empty strings in it (a lone string counts). */
function strs(value) {
  return (Array.isArray(value) ? value : [value]).map(str).filter(Boolean);
}

function validate(body, { required = [], options = {}, check, phone = true, name = true } = {}) {
  const errors = {};

  const lead = {
    name: str(body.name),
    email: str(body.email),
    phone: str(body.phone),
    country: str(body.country),
    message: str(body.message),
    company: str(body.company),
    jobTitle: str(body.jobTitle),
    program: str(body.program),
    page: str(body.page),
    // Which package button the enquiry came from (pricing page), e.g.
    // "IT & Technical Training: Growth Package".
    origin: /^[\w &:-]{1,100}$/.test(str(body.origin)) ? str(body.origin) : "",
    dialCode: str(body.dialCode).replace(/\D/g, ""),
    // Zoho's Branch on a dynamic page's form, e.g. "course", or the program
    // card a sector page's pop-up form came from, e.g.
    // "university-program-campus-to-corporate-skilling-program".
    branch: /^[a-z0-9-]{1,100}$/.test(str(body.branch)) ? str(body.branch) : "",
    // The form's thank-you page slug — Zoho records it as its redirect URL.
    thankYou: /^[a-z0-9-]{1,60}$/.test(str(body.thankYou)) ? str(body.thankYou) : "",
    // Consulting form dropdowns.
    companySize: str(body.companySize),
    interest: str(body.interest),
    challenge: str(body.challenge),
    employeesImpacted: str(body.employeesImpacted),
    timeline: str(body.timeline),
    budget: str(body.budget),
    // Platform enquiry form: the page's platform and the other platforms
    // ticked under "Also interested in".
    platform: str(body.platform),
    alsoInterested: strs(body.alsoInterested),
    // Partner program form.
    audience: str(body.audience),
    partnershipType: str(body.partnershipType),
    targetSegment: str(body.targetSegment),
    // Course group-quote wizard.
    teamSize: str(body.teamSize),
    frequency: str(body.frequency),
    courses: str(body.courses),
    file: body.file instanceof File && body.file.size > 0 ? body.file : null,
    // Leadership retreat request form.
    retreatInterest: str(body.retreatInterest),
    // Guest author pitch form.
    linkedin: str(body.linkedin),
    // Gated-download form: the PDF it unlocks.
    brochure: str(body.brochure),
    // Readiness-checklist tool: its own name (the tool's BRANCH setting),
    // e.g. "Learning Strategy Consulting".
    tool: /^[\w &,.'()-]{1,100}$/.test(str(body.tool)) ? str(body.tool) : "",
    // Header "Build your brief" composer.
    briefService: str(body.briefService),
    briefWho: str(body.briefWho),
    briefWhere: str(body.briefWhere),
    // Request for proposal form.
    orgType: str(body.orgType),
    docType: str(body.docType),
    services: strs(body.services),
    headcount: str(body.headcount),
    deliveryCountries: str(body.deliveryCountries),
    deadline: str(body.deadline),
    portalLink: str(body.portalLink),
    files: (Array.isArray(body.files) ? body.files : []).filter((file) => file instanceof File && file.size > 0),
  };

  if ((name || lead.name) && (lead.name.length < 2 || lead.name.length > 100)) errors.name = "Enter your name.";
  if (!EMAIL.test(lead.email) || lead.email.length > 254) {
    errors.email = "Enter a valid work email address.";
  }
  if (phone && lead.phone.replace(/\D/g, "").length < 6) {
    errors.phone = "Enter a valid phone number.";
  }
  if (lead.country && !COUNTRY_NAMES.has(lead.country)) errors.country = "Unknown country.";
  if (lead.message.length > 5000) errors.message = "Message is too long.";
  if (lead.dialCode.length > 4) errors.phone = "Enter a valid phone number.";
  if (lead.courses.length > 5000) errors.courses = "Too many courses.";
  for (const key of ["company", "jobTitle", "program", "page", "teamSize", "frequency", "linkedin", "deliveryCountries", "portalLink"]) {
    if (lead[key].length > 255) errors[key] = "Too long.";
  }
  for (const [key, allowed] of Object.entries(options)) {
    if (lead[key] && !allowed.includes(lead[key])) errors[key] = "Select one of the listed options.";
  }
  Object.assign(errors, check?.(lead));
  for (const key of required) {
    if (!lead[key] && !errors[key]) errors[key] = REQUIRED_MESSAGES[key];
  }

  return { errors, lead };
}

/**
 * Run one submission through the pipeline.
 *
 * @param {object} body  The submitted fields, plus `source` (which form) and
 *   the spam-trap fields (`lib/leads/spam-trap.js`).
 * @param {string} ip    The caller's IP, for rate limiting.
 * @returns {Promise<{ status: number, body: object }>}
 */
export async function submitLead(body, ip) {
  if (rateLimited(ip)) {
    return { status: 429, body: { error: "Too many requests. Try again in a minute." } };
  }

  if (!body || typeof body !== "object") {
    return { status: 400, body: { error: "Malformed request." } };
  }

  // Spam trap: the honeypot was filled, or the form was sent faster than a
  // person can fill it. Answer success so a bot learns nothing from the
  // response (TASTE.md §7.1); log the reason (no field values) so dropped
  // leads can be counted.
  const spam = spamReason(body);
  if (spam) {
    console.info(`[leads] dropped as spam (${spam}): ${str(body.source) || "unknown source"}`);
    return { status: 200, body: { ok: true } };
  }

  const destination = DESTINATIONS[str(body.source)];
  const { errors, lead } = validate(body, destination);

  if (Object.keys(errors).length > 0) {
    return { status: 422, body: { errors } };
  }

  // A second destination runs alongside Zoho in the background. Only Zoho
  // decides the answer and the thank-you redirect: the response does not
  // wait for it, and a failure is logged (shape only, as below) and never
  // shown on the form. (Runs to completion on the long-lived Node server.)
  const also = destination?.alsoDeliver?.(lead);
  also?.(lead).catch((error) => {
    console.error(
      "[leads] website API delivery failed:",
      error?.name === "ApiError" ? error.message : (error?.name ?? "Error"),
    );
  });

  // Zoho Cliq alert with Zoho's real answer, sent after the response so the
  // visitor never waits on Cliq (`lib/leads/cliq.js`).
  const ref = crypto.randomUUID().slice(0, 8).toUpperCase();
  const alert = (ok, reason) =>
    destination?.notify &&
    after(() => notifyCliq({ ok, source: str(body.source), page: lead.page, thankYou: lead.thankYou, tool: lead.tool, ref, reason }));

  try {
    if (!destination) throw new Error("LeadDestinationNotConfigured");
    await destination.deliver(lead);
  } catch (error) {
    // Shape only — never the lead, and never the upstream response body.
    // An ApiError's message is safe to log: URL without query, status, and
    // the destination's own field-level reason — never a submitted value.
    console.error(
      "[leads] delivery failed:",
      error?.name === "ApiError" ? error.message : (error?.name ?? "Error"),
    );
    // In `next dev` only, the reason rides along so it shows on the form —
    // the same PII-free text that is logged above.
    const reason =
      process.env.NODE_ENV === "development"
        ? ` [dev: ${error?.name === "ApiError" ? error.message : (error?.message ?? error?.name)}]`
        : "";
    // Short for Cliq: "400 – Invalid email address", without the Zoho URL.
    alert(
      false,
      error?.name === "ApiError"
        ? `${error.status}${error.detail ? ` – ${error.detail}` : ""}`
        : (error?.name ?? "Error"),
    );
    return {
      status: 502,
      body: { error: `We could not submit your enquiry. Please try again.${reason}` },
    };
  }

  alert(true);
  return { status: 201, body: { ok: true } };
}

import "server-only";

import { apiPostJson } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

/**
 * Form-submission alerts to the Zoho Cliq channel (`ZOHO_CLIQ_WEBHOOK_URL`).
 * Called by `submitLead` after Zoho has answered, for the destinations that
 * set `notify: true`, so each alert carries Zoho's real result — SUCCESS when
 * Zoho accepted the entry, FAILED with Zoho's reason when it did not.
 *
 * **No submitted value goes into an alert** — no name, email or phone; only
 * the form, the page, the time, a reference ID and, on failure, Zoho's own
 * PII-free reason (the same text `submitLead` logs).
 *
 * An alert never affects the visitor: the caller sends it after the response
 * (`after()`), and a Cliq failure is only logged.
 */

/** Each alerting form's name, and the thank-you page it sends the visitor
 * to when the form passes none (`/thank-you/{thankYou}`). */
const FORMS = {
  // One form on many pages (contact, course, domain, blog, …); the alert's
  // Page line tells them apart.
  "training-enquiry": { name: "Training Enquiry" },
  "guest-author": { name: "Become a Guest Author", thankYou: "become-a-guest-author" },
  "ld-consulting": { name: "L&D Consulting" },
  // The static /platforms/* pages (`public/edpf.js`), which send no thank-you.
  "platform-enquiry": { name: "Platform Enquiry", thankYou: "platform" },
  "course-quote": { name: "Course Group Quote" },
  "catalog-download": { name: "Brochure / Catalog Download" },
  "global-navigation": { name: "Build Your Brief" },
  partnership: { name: "Partner Program" },
  rfp: { name: "Request for Proposal" },
  "leadership-retreat": { name: "Leadership Retreat" },
  // The readiness-checklist tools on media.edstellar.com/tools/; the alert's
  // Tool line names which one.
  "ld-tool": { name: "Consulting Tool" },
};

/** "04 Dec 2026, 11:52 PM IST" */
function istTime(date = new Date()) {
  return `${date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })} IST`;
}

/**
 * @param {object} alert
 * @param {boolean} alert.ok       Whether Zoho accepted the submission.
 * @param {string} alert.source    The form's `source` key, e.g. "guest-author".
 * @param {string} [alert.page]    The page path the form was submitted from.
 * @param {string} [alert.thankYou]  The thank-you page slug the form sent.
 * @param {string} [alert.tool]   A readiness tool's name, e.g. "Learning
 *   Strategy Consulting".
 * @param {string} alert.ref       The submission's reference ID.
 * @param {string} [alert.reason]  On failure, the PII-free reason.
 */
export async function notifyCliq({ ok, source, page, thankYou, tool, ref, reason }) {
  const url = endpoints.cliqWebhook();
  if (!url) return;

  const form = FORMS[source];
  const thankYouSlug = thankYou || form?.thankYou;

  const lines = [
    ok ? "✅ *EDSTELLAR – FORM SUBMISSION RESPONSE*" : "❌ *EDSTELLAR – FORM SUBMISSION FAILURE*",
    `*Status:* ${ok ? "SUCCESS" : "FAILED"}`,
    `*Form:* ${form?.name ?? source}`,
    ...(tool ? [`*Tool:* ${tool}`] : []),
    `*Page:* ${page || "/"}`,
    ok ? "*Event:* Zoho Forms accepted the submission" : `*Error:* ${reason || "Submission request failed"}`,
    ...(ok && thankYouSlug ? [`*Thank-you page:* /thank-you/${thankYouSlug}`] : []),
    `*Submission time:* ${istTime()}`,
    `*Reference ID:* ${ref}`,
  ];

  try {
    await apiPostJson(url, { text: lines.join("\n") }, { timeoutMs: 5_000 });
  } catch (error) {
    // The URL carries the token in its query string; ApiError strips it.
    console.error(
      "[leads] Cliq alert failed:",
      error?.name === "ApiError" ? error.message : (error?.name ?? "Error"),
    );
  }
}

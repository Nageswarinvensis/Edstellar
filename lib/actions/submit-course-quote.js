"use server";

import { headers } from "next/headers";

import { submitLead } from "@/lib/leads/submit-lead";

/**
 * Server Action behind `components/forms/group-quote.jsx` — sends the course
 * group-quote request (and its requirements file, if any) through the shared
 * lead pipeline (`lib/leads/`) to Zoho's "CourseMultiStepFrom". Returns
 * `{ ok: true }`, `{ errors }` (field → message, keyed by the form's own
 * field names) or `{ error }`.
 */
export async function submitCourseQuote(values) {
  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

  const { body } = await submitLead(
    {
      ...values,
      source: "course-quote",
    },
    ip,
  );

  return body;
}

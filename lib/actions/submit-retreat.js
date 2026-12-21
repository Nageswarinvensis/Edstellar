"use server";

import { headers } from "next/headers";

import { submitLead } from "@/lib/leads/submit-lead";

/**
 * Server Action behind `components/forms/leadership-retreat-form.jsx` — sends
 * the retreat invitation request through the shared lead pipeline
 * (`lib/leads/`) to Zoho's "Impremium" form. Returns `{ ok: true }`,
 * `{ errors }` (field → message, keyed by the form's own field names) or
 * `{ error }`.
 */
export async function submitRetreat(values) {
  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

  const { body } = await submitLead(
    {
      ...values,
      source: "leadership-retreat",
    },
    ip,
  );

  return body;
}

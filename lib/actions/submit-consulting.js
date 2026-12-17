"use server";

import { headers } from "next/headers";

import { submitLead } from "@/lib/leads/submit-lead";

/**
 * Server Action behind `components/forms/consulting-form.jsx` — sends the
 * consulting enquiry through the shared lead pipeline (`lib/leads/`) to
 * Zoho's "EdstellarLDConsultingform1". Returns `{ ok: true }`, `{ errors }`
 * (field → message, keyed by the form's own field names) or `{ error }`.
 */
export async function submitConsulting(values) {
  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

  const { body } = await submitLead({ ...values, source: "ld-consulting" }, ip);
  return body;
}

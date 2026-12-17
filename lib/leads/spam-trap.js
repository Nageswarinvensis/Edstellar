/**
 * The lead forms' spam trap, shared by the forms (browser) and the lead
 * pipeline (`submitLead`, server):
 *
 * - `HONEYPOT_FIELD` — an off-screen text field only a bot fills. The name
 *   means nothing on purpose: browsers and password managers autofill fields
 *   with business-sounding names ("company_website" was one), even with
 *   `autocomplete="off"`, which silently dropped real enquiries.
 * - `ELAPSED_FIELD` — how long the form was on screen before it was sent, in
 *   milliseconds, measured in the browser (client and server clocks differ).
 *   Under `MIN_FILL_MS` is faster than a person can fill a form — even with
 *   the browser autofilling every field, finding and clicking Submit takes
 *   longer than 1 second (the limit was 2 s until Dec 16, lowered so an
 *   autofill visitor can never be caught; bots submit in milliseconds).
 *
 * Either one drops the submission with a normal success answer, so a bot
 * learns nothing. A submission without `ELAPSED_FIELD` (an older page still
 * open, or a caller of `/api/leads` that does not send it) is not dropped for
 * that alone.
 */
export const HONEYPOT_FIELD = "hp_field_x";
export const ELAPSED_FIELD = "form_elapsed_ms";
export const MIN_FILL_MS = 1000;

/**
 * Why a submission looks automated — `"honeypot"`, `"too-fast"` — or `null`
 * when it looks like a person.
 */
export function spamReason(body) {
  const trap = body?.[HONEYPOT_FIELD];
  if (typeof trap === "string" && trap !== "") return "honeypot";
  const raw = body?.[ELAPSED_FIELD];
  if (raw !== undefined && raw !== null && raw !== "") {
    const elapsed = Number(raw);
    if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < MIN_FILL_MS) return "too-fast";
  }
  return null;
}

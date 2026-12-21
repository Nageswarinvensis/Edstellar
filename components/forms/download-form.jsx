"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/utils";
import CtaButton from "@/components/common/cta-button";
import { submitCatalogDownload } from "@/lib/actions/submit-catalog-download";
import { BROCHURE_THANK_YOU } from "@/lib/constants";
import { useHydrated } from "@/components/forms/use-hydrated";
import { SpamTrapFields } from "@/components/forms/spam-trap";
import { ELAPSED_FIELD, HONEYPOT_FIELD } from "@/lib/leads/spam-trap";

/**
 * The gated-download form — name / work email / company / phone in front of
 * a PDF. Shared by the blog rail's catalog card (`catalog-rail.jsx`) and the
 * domain/course brochure drawer (`brochure-gate.jsx`); the lead goes to Zoho
 * "DownloadCatalog" through the `submitCatalogDownload` Server Action, which
 * sets Branch and PAGE NAME from the page it was sent from.
 *
 * The form carries only `brochureKey` (e.g. `catalog`, `domain:ai`) — never
 * the brochure URL, so no PDF link appears in the page source. The Server
 * Action resolves the key and gives the URL to Zoho, whose thank-you email is
 * the only place the visitor gets the link. On success the visitor lands on
 * `/thank-you/{thankYou}`.
 *
 * `compact` (the blog rail) hides the labels on screen — they stay for screen
 * readers — and names each field in its placeholder instead, so the whole
 * form fits in the sticky rail.
 */
/** Each field's check: its message when the value is wrong, else "". Used on
 * submit, and — once the visitor has tried to submit — on every keystroke, so
 * a message clears as soon as a field is fixed and comes back if it is
 * emptied again. */
const VALIDATE = {
  name: (value) => (value.trim().length < 2 ? "Enter your name." : ""),
  email: (value) => (!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(value) ? "Please enter email address." : ""),
  company: (value) => (!value.trim() ? "Enter your company name." : ""),
  phone: (value) => (value.length < 6 ? "Enter a valid phone number." : ""),
};

/** "Download the catalog" → "download the catalog", for "Click here to …" titles. */
const lowerFirst = (text) => (text ? `${text.charAt(0).toLowerCase()}${text.slice(1)}` : "");

export default function DownloadForm({
  brochureKey,
  idPrefix,
  submitLabel,
  thankYou = BROCHURE_THANK_YOU,
  formLabel = "Brochure download",
  compact = false,
}) {
  const hydrated = useHydrated();
  const router = useRouter();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  // Per-field messages, shown under each input; `error` is for a failed send.
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // Set on the first submit attempt; from then on fields are checked as typed.
  const [attempted, setAttempted] = useState(false);

  /** Sets a field's value; after a submit attempt, re-checks it as typed. */
  function change(field, setValue, value) {
    setValue(value);
    if (attempted) {
      setFieldErrors((prev) => ({ ...prev, [field]: VALIDATE[field](value) || undefined }));
    }
  }

  async function submit(event) {
    event.preventDefault();
    const values = { name, email, company, phone };
    const errors = Object.fromEntries(
      Object.entries(VALIDATE)
        .map(([field, check]) => [field, check(values[field])])
        .filter(([, message]) => message),
    );
    setAttempted(true);
    setFieldErrors(errors);
    setError("");
    if (Object.keys(errors).length) return;
    setSubmitting(true);

    let result;
    try {
      result = await submitCatalogDownload({
        name,
        company,
        email,
        phone,
        // Which brochure this form unlocks; the server resolves it to the
        // link Zoho's thank-you email carries.
        brochureKey,
        [HONEYPOT_FIELD]: event.currentTarget.elements[HONEYPOT_FIELD]?.value ?? "",
        [ELAPSED_FIELD]: event.currentTarget.elements[ELAPSED_FIELD]?.value ?? "",
        page: window.location.pathname,
        // For the Cliq alert only; Zoho's entry does not record it.
        thankYou,
      });
    } catch {
      result = null;
    }
    if (result?.ok) {
      // Stays "Sending…" until the thank-you page replaces this one.
      router.push(`/thank-you/${thankYou}`);
      return;
    }
    setSubmitting(false);
    // A `brochure` error has no input to sit under, so it falls through to
    // the general message below.
    const { name: nameError, email: emailError, company: companyError, phone: phoneError } =
      result?.errors ?? {};
    if (nameError || emailError || companyError || phoneError) {
      setFieldErrors({ name: nameError, email: emailError, company: companyError, phone: phoneError });
      return;
    }
    setError(
      result?.error ||
        "We could not send your request. Please try again, or email us at contact@edstellar.com.",
    );
  }

  return (
    <form method="post" noValidate onSubmit={submit} aria-label={formLabel}>
      <Field
        id={`${idPrefix}-name`}
        name="name"
        label="Name"
        autoComplete="name"
        placeholder={compact ? "Full name *" : "Your full name"}
        compact={compact}
        value={name}
        onChange={(value) => change("name", setName, value)}
        error={fieldErrors.name}
      />
      <Field
        id={`${idPrefix}-email`}
        name="email"
        label="Work email"
        type="email"
        autoComplete="email"
        placeholder={compact ? "Work email *" : "you@company.com"}
        compact={compact}
        value={email}
        onChange={(value) => change("email", setEmail, value)}
        error={fieldErrors.email}
        className={compact ? "mt-4" : "mt-3"}
      />
      <Field
        id={`${idPrefix}-company`}
        name="company"
        label="Company name"
        autoComplete="organization"
        placeholder={compact ? "Company name *" : "Your company"}
        compact={compact}
        value={company}
        onChange={(value) => change("company", setCompany, value)}
        error={fieldErrors.company}
        className={compact ? "mt-4" : "mt-3"}
      />
      <Field
        id={`${idPrefix}-phone`}
        name="phone"
        label="Phone number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        placeholder={compact ? "Phone number *" : "919876543210"}
        compact={compact}
        value={phone}
        // Digits only: a non-digit key is blocked before it reaches the
        // field, and anything else pasted or autofilled is stripped.
        onKeyDown={(event) => {
          if (event.ctrlKey || event.metaKey || event.altKey) return;
          if (event.key.length === 1 && !/\d/.test(event.key)) event.preventDefault();
        }}
        onChange={(value) => change("phone", setPhone, value.replace(/\D/g, ""))}
        error={fieldErrors.phone}
        className={compact ? "mt-4" : "mt-3"}
      />

      <SpamTrapFields />

      {error ? (
        <Text as="p" role="alert" className="mt-3 text-[12px] leading-[1.45] text-destructive">
          {error}
        </Text>
      ) : null}

      <CtaButton type="submit" arrow block disabled={!hydrated || submitting} title={`Click here to ${lowerFirst(submitLabel)}`} className={compact ? "mt-4.5 py-2.5 text-[13px]" : "mt-3.5 py-3.5 text-[13px]"}>
        {submitting ? "Sending…" : submitLabel}
      </CtaButton>
    </form>
  );
}

/** One labelled, required text input, its error underneath. Each input is
 * named (`name`, `email`, `company`, `phone`: the names the site's other
 * forms use) for autofill and so it is identified in the form. In `compact`
 * the error is absolute, in the gap kept below each field (`mt-4` between
 * fields), so a message never pushes the fields or the button down. */
function Field({ id, label, type = "text", onChange, error, className, compact = false, ...props }) {
  return (
    <Box className={cn(compact && "relative", className)}>
      <label
        htmlFor={id}
        className={compact ? "sr-only" : "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted"}
      >
        {label} <span aria-hidden="true" className="text-destructive">*</span>
      </label>
      <input
        id={id}
        type={type}
        // `required` already marks the field for assistive tech;
        // `aria-required` restates it for checkers that read ARIA only.
        required
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn("w-full rounded-[10px] border border-ink/22 bg-paper px-3.5 text-[14px] text-ink outline-none placeholder:text-ink/45 focus:border-navy aria-invalid:border-destructive", compact ? "py-2 text-[13px] placeholder:text-ink-muted [@media(min-width:1141px)_and_(max-height:680px)]:py-1.5" : "py-3")}
        {...props}
      />
      {error ? (
        <Text
          as="p"
          id={`${id}-error`}
          className={
            compact
              ? "pointer-events-none absolute top-full right-0 left-0 m-0 mt-0.5 truncate text-right text-[11px] leading-[1.3] text-destructive"
              : "mt-1.5 text-right text-[12px] leading-[1.45] text-destructive"
          }
        >
          {error}
        </Text>
      ) : null}
    </Box>
  );
}

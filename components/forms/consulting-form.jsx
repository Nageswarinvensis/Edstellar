"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Section from "@/components/ui/Section";
import Reveal from "@/components/common/reveal";
import RichHeading from "@/components/common/rich-heading";
import { CtaButton } from "@/components/common/cta-button";
import { FormField, formInputClasses } from "@/components/common/form-field";
import CountryPhoneFields, { HoneypotField, phoneForSubmit } from "@/components/forms/country-phone-fields";
import { cn } from "@/lib/utils";
import { EMAIL_PATTERN, FREE_MAIL_DOMAINS } from "@/lib/constants";
import { submitConsulting } from "@/lib/actions/submit-consulting";
import {
  BUDGET_RANGES,
  CHALLENGES_BY_INTEREST,
  COMPANY_SIZES,
  CONSULTING_GROUPS,
  EMPLOYEES_IMPACTED,
  INTEREST_BY_PATH,
  TIMELINES,
} from "@/content/consulting-form";
import { useHydrated } from "@/components/forms/use-hydrated";

const groupByKey = Object.fromEntries(CONSULTING_GROUPS.map((group) => [group.key, group]));

/** A form's "Primary consulting interest" options: its area's pages, then
 * "Not Sure Yet" (the `other` group) on every form. Without a `group`,
 * every area's pages. */
function interestsFor(groupKey) {
  const other = groupByKey.other;
  const own = groupByKey[groupKey];
  if (!own) return CONSULTING_GROUPS.flatMap((group) => group.pages);
  return own === other ? other.pages : [...own.pages, ...other.pages];
}

const BACKGROUND_CLASSES = {
  "paper-warm": "bg-paper-warm",
  paper: "bg-paper",
  white: "bg-white",
  navy: "bg-navy",
};

/** A labelled `<select>` with a blank first option as its prompt. */
/** Keys that open a closed native <select> (not the arrows: on Windows
 * those change the value without opening the list). */
const OPEN_KEYS = new Set([" ", "Enter", "F4"]);

function SelectField({ label, required, error, placeholder, options, registration, className, mainOption, subOptions = [], defaultValue }) {
  // A native <select> shows the chosen option's text as-is, so sub-pages are
  // indented (non-breaking spaces) only while the list is open; choosing or
  // leaving the field puts the plain names back for the closed field.
  const [listOpen, setListOpen] = useState(false);
  const subs = new Set(subOptions);
  const open = () => subs.size && setListOpen(true);
  const close = () => setListOpen(false);

  return (
    <FormField label={label} required={required} error={error} className={className}>
      <select
        {...registration}
        // Also in the server HTML, so the pre-selected option shows before
        // the form hydrates (react-hook-form only sets it in the browser).
        defaultValue={defaultValue}
        onChange={(event) => {
          registration.onChange(event);
          close();
        }}
        onBlur={(event) => {
          registration.onBlur(event);
          close();
        }}
        onMouseDown={open}
        onTouchStart={open}
        onKeyDown={(event) => {
          if (OPEN_KEYS.has(event.key) || (event.altKey && event.key === "ArrowDown")) open();
          if (event.key === "Escape" || event.key === "Tab") close();
        }}
        aria-invalid={Boolean(error)}
        className={formInputClasses}
      >
        <option value="">{placeholder}</option>
        {/* `mainOption` (an area's main page) is bold, setting it apart from
            its sub-pages. */}
        {options.map((option) => (
          <option key={option} value={option} className={option === mainOption ? "font-semibold" : undefined}>
            {listOpen && subs.has(option) ? `\u00A0\u00A0\u00A0\u00A0${option}` : option}
          </option>
        ))}
      </select>
    </FormField>
  );
}

/**
 * The consulting enquiry form — used on the L&D, OD, talent assessment,
 * coaching and managed learning / managed training hubs and their
 * sub-pages. LeadForm's look (section heading and description from `data`,
 * white card, labelled fields) with the live consulting form's fields:
 * name, work email, company, job title, country + phone, company size,
 * primary consulting interest, current challenge, employees impacted,
 * timeline, budget and a free-text brief.
 *
 * `group` is the page's consulting area (`ld`, `tna`, `od`, `assess`,
 * `coaching`, `managed` — `CONSULTING_GROUPS`): "Primary consulting
 * interest" lists that area's pages plus "Not Sure Yet", and "Current
 * challenge" that area's challenges ("Not Sure Yet" → the general ones).
 * Changing the interest clears a challenge that no longer fits. Country and phone are the shared international phone input
 * (`CountryPhoneFields`), synced both ways.
 *
 * A valid submit goes to Zoho Forms' "EdstellarLDConsultingform1" — the same
 * form, with the same fields and option values, as the live consulting
 * pages — through the `submitConsulting` Server Action and the shared lead
 * pipeline (`lib/leads/`). On success the visitor lands on
 * `/thank-you/{thankYou}` (default `consulting`); a field the server rejects
 * shows under that field, and a failed delivery shows a message above the
 * button instead of a false thank-you.
 *
 * `data`: `heading`, `description`, `Button_Label` / `submit_label`,
 * `sla_note` — the same CMS fields LeadForm reads.
 */
export default function ConsultingForm({ data, group, background = "navy", id = "apply", thankYou = "consulting" }) {
  const hydrated = useHydrated();
  const interests = interestsFor(group);
  // The page's own service starts selected (e.g. "Learning Technology
  // Consulting" on that page) — only when this form offers it.
  const pagePath = usePathname()?.replace(/\/$/, "");
  const pageInterest = INTEREST_BY_PATH[pagePath];
  const defaultInterest = interests.includes(pageInterest) ? pageInterest : "";
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { country: "", phone: "", dialCode: "1", interest: defaultInterest } });
  const router = useRouter();
  const [submitError, setSubmitError] = useState("");

  // Before an interest is picked, the area's own challenges.
  const defaultChallenges = groupByKey[group]?.challenges ?? [...new Set(CONSULTING_GROUPS.flatMap((g) => g.challenges))];
  const interest = watch("interest");
  const challenges = CHALLENGES_BY_INTEREST[interest] ?? defaultChallenges;

  if (!data) return null;

  const dark = background === "navy";

  function onInterestChange(event) {
    const next = CHALLENGES_BY_INTEREST[event.target.value] ?? defaultChallenges;
    if (!next.includes(getValues("challenge"))) setValue("challenge", "");
  }

  async function onSubmit(values) {
    setSubmitError("");
    let result;
    try {
      result = await submitConsulting({
        ...values,
        phone: phoneForSubmit(values.phone),
        page: window.location.pathname,
        thankYou,
      });
    } catch {
      result = null;
    }

    if (result?.ok) {
      router.push(`/thank-you/${thankYou}`);
      return;
    }
    if (result?.errors) {
      for (const [field, message] of Object.entries(result.errors)) setError(field, { message });
      return;
    }
    setSubmitError(
      result?.error ||
        "We could not submit your enquiry. Please try again, or email us at contact@edstellar.com.",
    );
  }

  return (
    <Section
      id={id}
      aria-label="Consulting enquiry"
      className={cn("border-t border-ink/10", BACKGROUND_CLASSES[background] ?? BACKGROUND_CLASSES.navy)}
    >
      <Reveal delay={1}>
        <RichHeading
          as="h2"
          heading={data.heading}
          className={cn("max-w-[22ch] tracking-[-0.03em]", dark ? "mx-auto text-center text-white" : "text-ink")}
          emphasisClassName={cn("font-normal italic", dark && "text-lime")}
        />
        {data.description ? (
          <Text
            as="p"
            className={cn(
              "mt-4 mb-10 max-w-[64ch] text-[clamp(15px,1.2vw,17px)] leading-[1.7]",
              dark ? "mx-auto text-center text-white/70" : "text-ink-muted",
            )}
          >
            {data.description}
          </Text>
        ) : null}
      </Reveal>

      <Reveal delay={2}>
        <Box className="overflow-hidden rounded-[22px] border border-ink/12 bg-white shadow-[0_30px_70px_-50px_rgba(10,22,40,0.55)]">
          <Box as="form" method="post" aria-label="Consulting enquiry" noValidate onSubmit={handleSubmit(onSubmit)} className="px-4 py-7.5 sm:p-9 lg:p-13">
            <HoneypotField register={register} />
            <Box className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField label="Full name" required error={errors.name?.message}>
                <input
                  {...register("name", { required: "Please enter your full name." })}
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.name)}
                  className={formInputClasses}
                />
              </FormField>

              <FormField label="Work email" required error={errors.email?.message}>
                <input
                  {...register("email", {
                    required: "Please enter your work email address.",
                    pattern: { value: EMAIL_PATTERN, message: "That email address does not look right." },
                    validate: (value) =>
                      !FREE_MAIL_DOMAINS.has(value.split("@")[1]?.toLowerCase()) ||
                      "Please use your work email address.",
                  })}
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your work email address"
                  aria-invalid={Boolean(errors.email)}
                  className={formInputClasses}
                />
              </FormField>

              <FormField label="Company name" required error={errors.company?.message}>
                <input
                  {...register("company", { required: "Please enter your company name." })}
                  type="text"
                  autoComplete="organization"
                  placeholder="Enter your company name"
                  aria-invalid={Boolean(errors.company)}
                  className={formInputClasses}
                />
              </FormField>

              <FormField label="Job title" required error={errors.jobTitle?.message}>
                <input
                  {...register("jobTitle", { required: "Please enter your job title." })}
                  type="text"
                  autoComplete="organization-title"
                  placeholder="Enter your job title"
                  aria-invalid={Boolean(errors.jobTitle)}
                  className={formInputClasses}
                />
              </FormField>

              <CountryPhoneFields
                form={{ register, control, watch, setValue, errors }}
                phoneLabel="Phone"
              />

              <SelectField
                label="Company size"
                required
                error={errors.companySize?.message}
                placeholder="Select company size"
                options={COMPANY_SIZES}
                registration={register("companySize", { required: "Please select your company size." })}
              />

              <SelectField
                label="Primary consulting interest"
                required
                error={errors.interest?.message}
                placeholder="Select your primary interest"
                options={interests}
                // The area's main page (the first) in bold; its sub-pages
                // indented while the list is open.
                subOptions={groupByKey[group]?.key !== "other" ? groupByKey[group]?.pages.slice(1) ?? [] : []}
                mainOption={groupByKey[group]?.key !== "other" ? groupByKey[group]?.pages[0] : undefined}
                defaultValue={defaultInterest}
                registration={register("interest", {
                  required: "Please select your primary interest.",
                  onChange: onInterestChange,
                })}
              />

              <SelectField
                label="Current challenge"
                required
                error={errors.challenge?.message}
                placeholder="Select your current challenge"
                options={challenges}
                registration={register("challenge", { required: "Please select your current challenge." })}
              />

              <SelectField
                label="Employees to be impacted"
                placeholder="Select a range"
                options={EMPLOYEES_IMPACTED}
                registration={register("employeesImpacted")}
              />

              <SelectField
                label="Timeline for implementation"
                required
                error={errors.timeline?.message}
                placeholder="Select a timeline"
                options={TIMELINES}
                registration={register("timeline", { required: "Please select a timeline." })}
              />

              <SelectField
                label="Budget range"
                placeholder="Select a budget range"
                options={BUDGET_RANGES}
                registration={register("budget")}
              />

              <FormField label="Your challenges and goals" className="sm:col-span-2">
                <textarea
                  {...register("message")}
                  rows={4}
                  placeholder="Share your challenges, desired outcomes, or specific areas where you need support…"
                  className={cn(formInputClasses, "resize-y")}
                />
              </FormField>
            </Box>

            {submitError ? (
              <Text as="p" role="alert" className="mt-6 text-[13.5px] leading-normal text-destructive">
                {submitError}
              </Text>
            ) : null}

            <Box className="mt-6.5 flex flex-col items-start gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              {data.sla_note ? (
                <Text as="p" className="max-w-[50ch] text-[12.5px] leading-[1.55] text-ink-muted">
                  {data.sla_note}
                </Text>
              ) : null}
              <CtaButton type="submit" arrow disabled={!hydrated || isSubmitting} className="w-full sm:w-auto">
                {/* `Button_Label` is the site-pages CMS field; `submit_label` the local-content one. */}
                {isSubmitting ? "Submitting…" : data.Button_Label || data.submit_label || "Submit"}
              </CtaButton>
            </Box>
          </Box>
        </Box>
      </Reveal>
    </Section>
  );
}

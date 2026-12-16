"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import Box from "@/components/ui/Box";
import Text from "@/components/ui/Text";
import Reveal from "@/components/common/reveal";
import { CtaButton } from "@/components/common/cta-button";
import { FormField, formInputClasses } from "@/components/common/form-field";
import CountryPhoneFields, { HoneypotField, phoneForSubmit } from "@/components/forms/country-phone-fields";
import { cn } from "@/lib/utils";
import { EMAIL_PATTERN } from "@/lib/constants";
import { submitEnquiry } from "@/lib/actions/submit-enquiry";
import { useHydrated } from "@/components/forms/use-hydrated";

/**
 * Training enquiry card — the form on `/contact-us`, `/enquiry-now`, the
 * contact sections of other pages and the sector program pop-ups.
 * Name, work email, company, job title, country, phone and requirements.
 *
 * A valid submit goes to Zoho Forms' "TrainingEnquiry" form — the same one
 * the live site's `/enquiry-form` posts to — through the `submitEnquiry`
 * Server Action and the shared lead pipeline (`lib/leads/`). On success the
 * visitor lands on `/thank-you/{thankYou}` (default `contact-us`); a field
 * the server rejects shows under that field, and a failed delivery shows a
 * message above the button instead of a false thank-you.
 *
 * `data`: `heading`, `requirements_placeholder` (optional), `submit_label`, `submit_title` (optional).
 * Name and email sit side by side, as company and job title do. `program`
 * (optional) goes in a hidden `program` field — e.g.
 * `university-program-leadership-development-program` from a sector page's
 * program pop-up — so the enquiry records which program it is about.
 * `queryParam` (optional) fills the same field from that URL parameter
 * instead, as `{queryParam}-{value}`; it is read on the client, so the page
 * itself stays static.
 *
 * `variant="drawer"` drops the card, its heading and the two-column grid, for
 * a narrow side drawer that supplies its own title (the blog enquiry popup).
 * `variant="plain"` drops only the card and its heading, keeping the
 * two-column grid, for a wide pop-up that supplies its own title.
 * `branch` (optional) is Zoho's Branch; without it Zoho gets the page name
 * in both Branch and PAGE NAME, as on static pages.
 *
 * Design: contact-us / enquiry-form `.form-card`, `.field`, `.phone-group`.
 */
export default function EnquiryForm({ data, thankYou = "contact-us", program, queryParam, branch, variant = "card", hideHeader = false, className }) {
  const hydrated = useHydrated();
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { country: "", phone: "", dialCode: "1", program: program ?? "" } });
  const router = useRouter();
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!queryParam) return;
    const value = new URLSearchParams(window.location.search).get(queryParam);
    if (value) setValue("program", `${queryParam}-${value}`);
  }, [queryParam, setValue]);

  async function onSubmit(values) {
    setSubmitError("");
    let result;
    try {
      result = await submitEnquiry({
        ...values,
        phone: phoneForSubmit(values.phone),
        page: window.location.pathname,
        thankYou,
        branch,
      });
    } catch {
      result = null;
    }

    if (result?.ok) {
      router.push(`/thank-you/${thankYou}`);
      return;
    }
    if (result?.errors) {
      for (const [field, message] of Object.entries(result.errors)) {
        setError(field === "message" ? "requirements" : field, { message });
      }
      return;
    }
    setSubmitError(
      result?.error ||
        "We could not submit your enquiry. Please try again, or email us at contact@edstellar.com.",
    );
  }

  const drawer = variant === "drawer";
  const bare = drawer || variant === "plain";

  const form = (
      <Box
        as="form"
        method="post"
        aria-label="Training enquiry"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className={cn("grid grid-cols-1", drawer ? "gap-5" : "gap-6 sm:grid-cols-2", bare && className)}
      >
        {program || queryParam ? <input type="hidden" {...register("program")} /> : null}

        <HoneypotField register={register} />

        <FormField
          label="Full name"
          required
          error={errors.name?.message}
        >
          <input
            {...register("name", { required: "Please enter your full name." })}
            type="text"
            autoComplete="name"
            placeholder="Enter your name"
            aria-invalid={Boolean(errors.name)}
            className={formInputClasses}
          />
        </FormField>

        <FormField
          label="Work email"
          required
          error={errors.email?.message}
        >
          <input
            {...register("email", {
              required: "Please enter a valid work email address.",
              pattern: { value: EMAIL_PATTERN, message: "Please enter a valid work email address." },
            })}
            type="email"
            autoComplete="email"
            placeholder="Enter your work email"
            aria-invalid={Boolean(errors.email)}
            className={formInputClasses}
          />
        </FormField>

        <FormField label="Company name" required error={errors.company?.message}>
          <input
            {...register("company", { required: "Please enter your company name." })}
            type="text"
            autoComplete="organization"
            placeholder="Company name"
            aria-invalid={Boolean(errors.company)}
            className={formInputClasses}
          />
        </FormField>

        <FormField label="Job title" required error={errors.jobTitle?.message}>
          <input
            {...register("jobTitle", { required: "Please enter your job title." })}
            type="text"
            autoComplete="organization-title"
            placeholder="Job title"
            aria-invalid={Boolean(errors.jobTitle)}
            className={formInputClasses}
          />
        </FormField>

        <CountryPhoneFields form={{ register, control, watch, setValue, errors }} />

        <FormField label="Training requirements" className={drawer ? undefined : "sm:col-span-2"}>
          <textarea
            {...register("requirements")}
            rows={4}
            placeholder={data.requirements_placeholder || "Tell us about your training requirements."}
            className={cn(formInputClasses, "resize-y")}
          />
        </FormField>

        <Box className={drawer ? undefined : "sm:col-span-2"}>
          {submitError ? (
            <Text as="p" role="alert" className="mb-4 text-[13.5px] leading-normal text-destructive">
              {submitError}
            </Text>
          ) : null}
          <CtaButton type="submit" color="lime" block arrow disabled={!hydrated || isSubmitting} title={data.submit_title}>
            {isSubmitting ? "Submitting…" : data.submit_label}
          </CtaButton>
          <Text as="p" className="mt-4 text-[13px] leading-[1.6] text-ink-muted">
            Your details are used only to respond to your enquiry. See our{" "}
            <a href="/privacy-policy" className="underline hover:text-ink">
              Privacy Policy
            </a>
            .
          </Text>
        </Box>
      </Box>
  );

  if (bare) return form;

  return (
    <Reveal
      className={cn(
        "rounded-[14px] border border-ink/12 bg-white px-4 py-7.5 text-ink shadow-[0_18px_50px_-24px_rgba(10,22,40,0.35)] sm:p-12",
        className,
      )}
    >
      {!hideHeader && (
        <>
          <Text as="h2" className="mb-1.5">
            {data.heading}
          </Text>
          <Text as="p" className="mb-8 text-[15px] leading-[1.6] text-ink-muted">
            Fields marked <Text as="span" className="text-red-600">*</Text> are required.
          </Text>
        </>
      )}

      {form}
    </Reveal>
  );
}

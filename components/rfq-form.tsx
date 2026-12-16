"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { rfqAttachmentHref, rfqFields, rfqModel, validateRfq, type RfqErrors, type RfqField } from "@/lib/rfq";
import { Arrow } from "./ui";
import { Icon } from "./icon";
import { browserEnquirySource } from "@/lib/enquiry-source";

const FORMSPREE_ENDPOINT = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT?.trim() || "https://formspree.io/f/xjywkpzg";
const GENERIC_SUBMISSION_ERROR = "We could not send your enquiry. Please try again.";

type FormspreeResponse = { message?: string; errors?: Array<{ message?: string }> };

export function RfqForm({ initialModel = "" }: { initialModel?: string }) {
  const [errors, setErrors] = useState<RfqErrors>({});
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const successRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const hasSubmitted = useRef(false);
  const model = rfqModel(initialModel);

  useEffect(() => {
    if (complete) successRef.current?.focus();
    else if (hasSubmitted.current) emailRef.current?.focus();
  }, [complete]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries(rfqFields.map(field => [field.name, String(data.get(field.name) ?? "").trim()])) as Record<RfqField, string>;
    const nextErrors = validateRfq(values);
    setErrors(nextErrors);
    setSubmitError("");
    const firstInvalid = rfqFields.find(field => nextErrors[field.name]);
    if (firstInvalid) {
      (form.elements.namedItem(firstInvalid.name) as HTMLInputElement | HTMLTextAreaElement | null)?.focus();
      return;
    }

    for (const field of rfqFields) data.set(field.name, values[field.name]);
    const source = browserEnquirySource();
    if (source) data.set("enquiry_source", source);
    setSubmitting(true);
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      const result = await response.json().catch(() => null) as FormspreeResponse | null;
      if (!response.ok) {
        const providerMessage = result?.message || result?.errors?.map(error => error.message).filter(Boolean).join(" ");
        throw new Error(providerMessage || GENERIC_SUBMISSION_ERROR);
      }
      hasSubmitted.current = true;
      setComplete(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : GENERIC_SUBMISSION_ERROR);
    } finally {
      setSubmitting(false);
    }
  }

  if (complete) return (
    <section className="border border-line bg-paper p-7 md:p-10" aria-labelledby="rfq-success">
      <div className="mb-7 flex size-12 items-center justify-center border border-silver" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m5 12 4 4L19 6" /></svg>
      </div>
      <h2 ref={successRef} id="rfq-success" tabIndex={-1} className="text-2xl">Thank you! Your enquiry has been sent.</h2>
      <p role="status" className="mt-4 max-w-lg text-sm leading-7 text-muted">The MAIVIDA sales team will review your details and contact you at the email address provided.</p>
      <button type="button" className="button button-dark mt-8" onClick={() => { setErrors({}); setSubmitError(""); setComplete(false); }}>Send another enquiry <Arrow /></button>
    </section>
  );

  return (
    <form action={FORMSPREE_ENDPOINT} method="POST" onSubmit={submit} aria-labelledby="rfq-form-title" aria-describedby="rfq-required-note">
      <h2 id="rfq-form-title" className="text-2xl">Send an enquiry</h2>
      <p id="rfq-required-note" className="mb-6 mt-3 text-sm leading-6 text-muted">Only your email and a short description are required (*).</p>
      <noscript><p className="mb-6 text-sm">JavaScript is required for inline validation and confirmation. The form will still submit to Formspree.</p></noscript>
      {Object.keys(errors).length > 0 && <p role="alert" className="mb-6 text-sm text-steel">Please check the highlighted fields below.</p>}
      {submitError && <p role="alert" className="mb-6 border border-orange p-4 text-sm leading-6 text-steel">{submitError}</p>}
      <input type="hidden" name="_subject" value="MAIVIDA website RFQ enquiry" />
      <fieldset disabled={submitting} className="grid min-w-0 gap-5">
        <legend className="sr-only">Your email and requirements</legend>
        {rfqFields.map(field => {
          const error = errors[field.name];
          const id = `rfq-${field.name}`;
          const shared = { id, name: field.name, required: field.required, maxLength: field.maxLength, autoComplete: field.autoComplete, className: "input", "aria-invalid": error ? true as const : undefined, "aria-describedby": error ? `${id}-error` : undefined };
          return <div key={field.name} className="min-w-0">
            <label htmlFor={id} className="field-label">{field.label}{field.required ? <span aria-hidden="true"> *</span> : <span className="font-normal text-muted"> (optional)</span>}</label>
            {field.name === "message" ? <textarea {...shared} rows={5} className="input resize-y" defaultValue={model ? `Model / reference: ${model}\n\n` : ""} placeholder="Tell us which tool you need or describe your application." /> : <input {...shared} ref={field.name === "email" ? emailRef : undefined} type={field.name === "email" ? "email" : "text"} placeholder={field.name === "email" ? "you@company.com" : "Your name or company, if you wish"} />}
            {error && <p id={`${id}-error`} className="field-error">{error}</p>}
          </div>;
        })}
        <p className="text-sm leading-6 text-muted">Attachment (optional): <a href={rfqAttachmentHref} className="inline-flex min-h-11 items-center underline underline-offset-4">email a drawing or file</a>. Files are sent separately by email.</p>
        <div className="border-t border-line pt-6">
          <button type="submit" disabled={submitting} className="button button-dark w-full sm:w-auto"><span className="inline-flex items-center gap-2"><Icon name="quote" />{submitting ? "Sending..." : "Send Enquiry"}</span> <Arrow /></button>
          <p className="mt-3 text-xs leading-6 text-muted">We will reply to the email address you provide.</p>
          <p className="mt-1 text-xs leading-6 text-muted">If available, an AI referral channel is included with your enquiry to help us understand how you found us.</p>
        </div>
      </fieldset>
    </form>
  );
}

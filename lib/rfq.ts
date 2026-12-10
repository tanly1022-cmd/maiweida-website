import { englishValue } from "./catalog-core";

export const rfqFields = [
  { name: "email", label: "Email", required: true, maxLength: 254, autoComplete: "email" },
  { name: "message", label: "Your requirements", required: true, maxLength: 5000, autoComplete: "off" },
  { name: "name", label: "Name / company", required: false, maxLength: 160, autoComplete: "name" },
] as const;

export const rfqAttachmentHref = "mailto:sales@maivida.com?subject=Website%20enquiry%20attachment";

export type RfqField = (typeof rfqFields)[number]["name"];
export type RfqErrors = Partial<Record<RfqField, string>>;

export function validateRfq(values: Record<RfqField, string>): RfqErrors {
  const errors: RfqErrors = {};
  for (const field of rfqFields) {
    const value = values[field.name].trim();
    if (field.required && !value) errors[field.name] = field.name === "message"
      ? "Please describe your requirements." : "Please enter your email address.";
    else if (value.length > field.maxLength) errors[field.name] = `Use ${field.maxLength} characters or fewer.`;
  }
  if (values.email.trim() && !errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  return errors;
}

export function rfqModel(value: unknown): string {
  return englishValue(value)?.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 200) ?? "";
}

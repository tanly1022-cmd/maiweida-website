import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { rfqAttachmentHref, rfqFields, rfqModel, validateRfq, type RfqField } from "../lib/rfq";
import { RfqForm } from "../components/rfq-form";

const valid: Record<RfqField, string> = { name: "", email: "alex@example.com", message: "I need a turning tool." };

test("RFQ form has only three visible fields and requires only email and requirements", () => {
  assert.deepEqual(rfqFields.map(field => field.label), ["Email", "Your requirements", "Name / company"]);
  assert.deepEqual(rfqFields.filter(field => field.required).map(field => field.name), ["email", "message"]);
  const html = renderToStaticMarkup(createElement(RfqForm, { initialModel: "PCBNR/L" }));
  for (const field of rfqFields) {
    assert.ok(html.includes(`name="${field.name}"`));
    assert.ok(html.includes(`for="rfq-${field.name}"`));
    const control = html.match(new RegExp(`<(?:input|textarea)\\b[^>]*\\bname="${field.name}"[^>]*>`))?.[0];
    assert.ok(control, field.name);
    assert.equal(/\brequired=""/.test(control), field.required, field.name);
  }
  assert.equal((html.match(/<(?:input|textarea)\b[^>]*\bname="(?:email|message|name)"/g) ?? []).length, 3);
  assert.match(html, /type="email"/);
  assert.match(html, /Name \/ company.*?optional/);
  assert.doesNotMatch(html, /name="(?:model|material|machineInterface|quantity|deliveryDate|company|country)"/);
  assert.match(html, /Send Enquiry/);
  assert.match(html, /sm:w-auto/);
  assert.match(html, /action="https:\/\/formspree\.io\/f\/xjywkpzg"/);
  assert.match(html, /method="POST"/);
  assert.match(html, /name="_subject"/);
});

test("RFQ accepts email and message without a name, company or technical fields", () => {
  assert.deepEqual(validateRfq(valid), {});
  assert.deepEqual(validateRfq({ ...valid, name: "   " }), {});
  assert.deepEqual(validateRfq({ ...valid, name: "Alex / Example Manufacturing" }), {});
  assert.deepEqual(validateRfq({ ...valid, email: " alex@example.com ", message: " Short question. " }), {});
});

test("RFQ required fields, email and length use English validation", () => {
  const empty = Object.fromEntries(rfqFields.map(field => [field.name, "   "])) as Record<RfqField, string>;
  assert.deepEqual(Object.keys(validateRfq(empty)), ["email", "message"]);
  assert.equal(validateRfq(empty).message, "Please describe your requirements.");
  for (const email of ["not-an-email", "alex@example", "alex @example.com", "alex@example .com"])
    assert.ok(validateRfq({ ...valid, email }).email, email);
  for (const field of rfqFields) {
    assert.ok(validateRfq({ ...valid, [field.name]: "x".repeat(field.maxLength + 1) })[field.name], field.name);
  }
  assert.deepEqual(validateRfq({ ...valid, message: "x".repeat(5000), name: "x".repeat(160) }), {});
  assert.ok(validateRfq({ ...valid, message: "x".repeat(5001) }).message);
});

test("product model context is retained inside the editable message, not a separate field", () => {
  const html = renderToStaticMarkup(createElement(RfqForm, { initialModel: "PCBNR/L" }));
  assert.match(html, /<textarea[^>]*name="message"[^>]*>Model \/ reference: PCBNR\/L\n\n<\/textarea>/);
  const plain = renderToStaticMarkup(createElement(RfqForm));
  assert.match(plain, /<textarea[^>]*name="message"[^>]*><\/textarea>/);
  const escaped = renderToStaticMarkup(createElement(RfqForm, { initialModel: '</textarea><script>alert("x")</script>' }));
  assert.doesNotMatch(escaped, /<script>/);
  for (const initialModel of ["TBD", "\u4e2d\u6587"])
    assert.doesNotMatch(renderToStaticMarkup(createElement(RfqForm, { initialModel })), /Model \/ reference:/);
  const queryForm = readFileSync("components/rfq-query-form.tsx", "utf8");
  assert.match(queryForm, /key=\{model\} initialModel=\{model\}/);
});

test("optional attachments use a clearly separate email route, not a non-working upload control", () => {
  assert.equal(new URL(rfqAttachmentHref).pathname, "sales@maivida.com");
  const html = renderToStaticMarkup(createElement(RfqForm));
  assert.ok(html.includes(`href="${rfqAttachmentHref}"`));
  assert.match(html, /Attachment \(optional\)/);
  assert.match(html, /Files are sent separately by email/);
  assert.doesNotMatch(html, /type="file"/);
  const contact = readFileSync("app/contact/page.tsx", "utf8");
  assert.match(contact, /href=\{rfqAttachmentHref\}/);
  assert.match(contact, /Use the same email address as your enquiry/);
  assert.doesNotMatch(contact, /Start with the job and your machine interface|Include the workpiece material/);
});

test("RFQ query prefill hides TBD, bilingual references and repeated query values", () => {
  for (const value of ["TBD", "", undefined, ["MRGNR/L"], "\u4e2d\u6587"]) assert.equal(rfqModel(value), "");
  assert.equal(rfqModel("MRGNR/L"), "MRGNR/L");
  assert.equal(rfqModel("PCBNR/L\n"), "PCBNR/L");
  assert.equal(rfqModel("x".repeat(250)).length, 200);
});

test("RFQ form submits to Formspree and handles provider responses", () => {
  const code = readFileSync("components/rfq-form.tsx", "utf8");
  assert.match(code, /https:\/\/formspree\.io\/f\/xjywkpzg/);
  assert.match(code, /method: "POST"/);
  assert.match(code, /response\.ok/);
  assert.match(code, /if \(firstInvalid\)/);
  assert.match(code, /data\.set\(field.name, values\[field.name\]\)/);
  assert.match(code, /fieldset disabled=\{submitting\}/);
  assert.match(code, /emailRef\.current\?\.focus\(\)/);
  assert.doesNotMatch(code, /localStorage|sessionStorage/);
});

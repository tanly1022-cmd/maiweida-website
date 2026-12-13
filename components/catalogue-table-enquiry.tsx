"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { modelEnquiryPath } from "@/lib/catalogue-products";
import { Arrow } from "./ui";

export function CatalogueTableEnquiry({ code }: { code: string }) {
  const id = useId();
  const [model, setModel] = useState("");
  return <div className="min-w-0 border border-line bg-paper p-5 md:p-7">
    <h2 className="text-2xl">Choose from the model table</h2>
    <p className="mt-4 text-sm leading-7 text-muted">Compare model codes, dimensions and insert references in the technical table below. Tap any table to enlarge it.</p>
    <a href="#technical-specifications" className="mt-4 inline-flex min-h-11 items-center gap-3 text-sm font-semibold underline underline-offset-4">View model dimensions <Arrow /></a>
    <label htmlFor={`${id}-model`} className="field-label mt-5">Model code from the table (optional)</label>
    <input id={`${id}-model`} className="input" value={model} onChange={event => setModel(event.target.value)} maxLength={120} placeholder={`Enter your ${code} model`} />
    <Link href={modelEnquiryPath(model.trim() || code)} className="button button-dark mt-5 w-full">Enquire about this product <Arrow /></Link>
    <p className="mt-3 text-sm leading-6 text-muted">Your model or series is included automatically. Only email and a short message are required.</p>
  </div>;
}

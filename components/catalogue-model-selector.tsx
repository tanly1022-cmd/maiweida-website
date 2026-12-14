"use client";
import Link from "next/link";
import { useId, useState } from "react";
import type { CatalogueSeries } from "@/lib/catalogue";
import { modelEnquiryPath, selectedGrade } from "@/lib/catalogue-products";
import { Arrow } from "./ui";

export function CatalogueModelSelector({ series }: { series: CatalogueSeries }) {
  const id = useId();
  const [modelCode, setModelCode] = useState(series.models[0].model);
  const [gradeChoice, setGradeChoice] = useState("");
  const model = series.models.find(item => item.model === modelCode) ?? series.models[0];
  const grade = selectedGrade(model, gradeChoice);
  const recommendation = model.gradeRecommendations?.find(item => item.grade === grade)?.recommendation;
  const recommendationLabels = { main: "Main recommended", general: "General", available: "Available" };
  return <div className="min-w-0 border border-line bg-paper p-5 md:p-7">
    <h2 className="text-2xl">Select your model</h2>
    <label htmlFor={`${id}-model`} className="field-label mt-6">Model / size</label>
    <select id={`${id}-model`} className="input" value={model.model} onChange={event => { setModelCode(event.target.value); setGradeChoice(""); }}>
      {series.models.map(item => <option key={item.model} value={item.model}>{item.model}</option>)}
    </select>
    {model.grades?.length ? <><label htmlFor={`${id}-grade`} className="field-label mt-5">Grade</label><select id={`${id}-grade`} className="input" value={grade} onChange={event => setGradeChoice(event.target.value)}>{model.grades.map(item => <option key={item} value={item}>{item}</option>)}</select></> : <p className="mt-4 text-sm leading-6 text-muted">{series.category === "solid-carbide" ? "Cutting grade / coating" : "Insert / cutting grade"}: confirm for your application.</p>}
    <div className="mt-6 border-t border-line pt-5" aria-live="polite" aria-atomic="true">
      <p className="break-words text-base font-semibold">{model.model}</p>
      <dl className="mt-4 divide-y divide-line text-sm leading-7">
        {(model.specifications ?? [{ label: "Dimensions", value: model.dimensions }]).map(spec => <div key={spec.label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 py-2"><dt className="text-muted">{spec.label}</dt><dd className="break-words font-medium">{spec.value}</dd></div>)}
        <div className="py-3"><dt className="text-muted">Workpiece / application</dt><dd>{model.material}</dd></div>
        {model.pdfPage && <div className="py-3"><dt className="text-muted">Catalogue reference</dt><dd>PDF page {model.pdfPage}{model.printedPages ? ` / printed ${model.printedPages}` : ""}</dd></div>}
        {grade && <div className="flex justify-between gap-4 py-2"><dt className="text-muted">Selected grade</dt><dd className="font-medium">{grade}</dd></div>}
        {recommendation && <div className="flex justify-between gap-4 py-2"><dt className="text-muted">Catalogue recommendation</dt><dd>{recommendationLabels[recommendation]}</dd></div>}
      </dl>
    </div>
    <Link href={modelEnquiryPath(model.model, grade)} className="button button-dark mt-5 w-full">Enquire about this model <Arrow /></Link>
    <p className="mt-3 text-sm leading-6 text-muted">Your selection is included automatically. Only email and a short message are required.</p>
  </div>;
}

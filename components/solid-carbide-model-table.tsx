"use client";
import Link from "next/link";
import { useId, useState } from "react";
import type { CatalogueModel } from "@/lib/catalogue";
import { modelEnquiryPath } from "@/lib/catalogue-products";

const PAGE_SIZE = 25;

export function SolidCarbideModelTable({ code, models }: { code: string; models: CatalogueModel[] }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = models.filter(model => terms.every(term => `${model.model} ${model.dimensions}`.toLowerCase().includes(term)));
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function changePage(next: number) {
    setPage(next);
    document.getElementById(`${id}-results`)?.scrollIntoView({ block: "start" });
  }

  return <>
    <div className="mt-7 flex flex-col gap-4 border border-line bg-paper p-5 sm:flex-row sm:items-end">
      <label htmlFor={`${id}-search`} className="flex-1"><span className="field-label">Find a model or dimension</span><input id={`${id}-search`} className="input" type="search" value={query} placeholder={`Search ${code} models`} onChange={event => { setQuery(event.target.value); setPage(1); }} /></label>
      <button type="button" className="button button-outline" onClick={() => { setQuery(""); setPage(1); }}>Reset</button>
    </div>
    <div id={`${id}-results`} className="scroll-mt-8">
      <p role="status" aria-live="polite" className="my-4 text-sm leading-7 text-muted">{filtered.length} of {models.length} models. Page {currentPage} of {pageCount}.</p>
      <div role="region" aria-label={`${code} model comparison, horizontally scrollable`} tabIndex={0} className="overflow-x-auto border border-line">
        <table className="spec-table min-w-[800px]"><caption className="sr-only">{code} models and catalogue dimensions, 25 models per page</caption><thead><tr><th scope="col" className="!w-auto min-w-52">Model</th><th scope="col">Dimensions (mm)</th><th scope="col">Catalogue reference</th><th scope="col">Enquiry</th></tr></thead><tbody>{visible.map(model => <tr key={model.model}><th scope="row" className="!w-auto min-w-52 whitespace-nowrap font-mono">{model.model}</th><td className="min-w-72 leading-7">{model.dimensions}</td><td className="min-w-36 leading-7">PDF p. {model.pdfPage}<br /><span className="text-muted">Printed {model.printedPages}</span></td><td><Link href={modelEnquiryPath(model.model)} className="inline-flex min-h-11 items-center underline underline-offset-4">Enquire</Link></td></tr>)}</tbody></table>
        {!visible.length && <p className="px-5 py-10 text-sm">No matching model. Try another dimension or reset the search.</p>}
      </div>
      {pageCount > 1 && <nav aria-label={`${code} model pages`} className="mt-6 flex flex-wrap items-center justify-between gap-4"><button type="button" className="button button-outline disabled:opacity-40" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>Previous</button><span className="text-sm text-muted">Page {currentPage} / {pageCount}</span><button type="button" className="button button-outline disabled:opacity-40" disabled={currentPage === pageCount} onClick={() => changePage(currentPage + 1)}>Next</button></nav>}
    </div>
  </>;
}

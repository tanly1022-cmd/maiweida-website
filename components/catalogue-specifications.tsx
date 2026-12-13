"use client";
import Link from "next/link";
import { modelEnquiryPath } from "@/lib/catalogue-products";
import { useId, useState } from "react";
import { filterCatalogueRows, type CatalogueRow } from "@/lib/catalogue";

export function CatalogueSpecifications({ rows, category }: { rows: CatalogueRow[]; category: string }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [series, setSeries] = useState("");
  const [material, setMaterial] = useState("");
  const visible = filterCatalogueRows(rows, query, series, material);
  const hasGrades = rows.some(row => row.grades?.length);
  return <>
    <div className="mt-7 grid gap-4 border border-line bg-paper p-5 md:grid-cols-[1.4fr_1fr_1fr_auto]">
      <label htmlFor={`${id}-search`}><span className="field-label">Search models & dimensions</span><input id={`${id}-search`} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Enter a model, dimension or grade" className="input" /></label>
      <label htmlFor={`${id}-series`}><span className="field-label">Series</span><select id={`${id}-series`} className="input" value={series} onChange={event => setSeries(event.target.value)}><option value="">All series</option>{[...new Set(rows.map(row => row.series))].map(value => <option key={value}>{value}</option>)}</select></label>
      <label htmlFor={`${id}-material`}><span className="field-label">Workpiece / application</span><select id={`${id}-material`} className="input" value={material} onChange={event => setMaterial(event.target.value)}><option value="">All applications</option>{[...new Set(rows.map(row => row.material))].map(value => <option key={value}>{value}</option>)}</select></label>
      <button type="button" className="button button-outline self-end" onClick={() => { setQuery(""); setSeries(""); setMaterial(""); }}>Reset</button>
    </div>
    <p role="status" aria-live="polite" className="my-4 text-xs leading-6 text-muted">{visible.length} of {rows.length} selected catalogue models. Scroll the table sideways on smaller screens.</p>
    <div role="region" aria-label={`${category} model specifications, horizontally scrollable`} tabIndex={0} className="overflow-x-auto border border-line">
      <table className="spec-table min-w-[850px] !text-sm"><caption className="sr-only">Selected {category} models, dimensions and catalogue references. Dimensions use the symbols in the source drawing.</caption>
        <thead><tr><th scope="col" className="!w-auto">Series / model</th><th scope="col">Dimensions</th><th scope="col">Workpiece / application</th>{hasGrades && <th scope="col">Catalogue grades</th>}<th scope="col">Source</th><th scope="col">Enquiry</th></tr></thead>
        <tbody>{visible.map(row => <tr key={`${row.series}-${row.model}`}><th scope="row" className="!w-auto min-w-48 !font-normal"><span className="block text-xs text-muted">{row.series}</span><span className="mt-1 block font-semibold">{row.model}</span></th><td className="min-w-60 leading-6">{row.dimensions}</td><td className="min-w-44 leading-6">{row.material}</td>{hasGrades && <td className="min-w-48 leading-6">{row.grades?.join(" / ") || "Confirm with enquiry"}</td>}<td className="min-w-32 leading-6">{row.pdfPage ? <>PDF p. {row.pdfPage}<br /><span className="text-muted">Printed {row.printedPages}</span></> : "Online product reference"}</td><td><Link href={modelEnquiryPath(row.model)} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" aria-label={`Enquire about ${row.model}`}>Enquire</Link></td></tr>)}</tbody>
      </table>
      {visible.length === 0 && <p className="px-5 py-10 text-sm">No matching model in this selection. Reset the filters or download the complete catalogue below.</p>}
    </div>
    <p className="mt-4 max-w-3xl text-xs leading-6 text-muted">This is a selection from the featured series, not the complete book. Model codes follow the checked listing or catalogue; dimensions are shown only where confirmed. A listed grade is a catalogue reference, not a promise of current stock. Confirm the hand, grade, tolerances and cutting conditions with your enquiry.</p>
  </>;
}

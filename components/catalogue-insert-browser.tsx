"use client";
import { useId, useState } from "react";
import { CatalogueProductCard, type CatalogueCardData } from "./catalogue-product-card";

const PAGE_SIZE = 12;

export function CatalogueInsertBrowser({ items, productType = "Insert", searchLabel = "Find a model or chipbreaker", placeholder = "e.g. CNMG120408-PM4" }: { items: CatalogueCardData[]; productType?: string; searchLabel?: string; placeholder?: string }) {
  const id = useId();
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const groups = [...new Set(items.map(item => item.subcategory).filter((value): value is string => !!value))];
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = items.filter(item => (!category || item.subcategory === category)
    && terms.every(term => [item.code, item.name, ...item.models.map(model => model.model)].join(" ").toLowerCase().includes(term)));
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function changePage(next: number) {
    setPage(next);
    document.getElementById(`${id}-results`)?.scrollIntoView({ block: "start" });
  }

  return <>
    <div className="mt-7 grid gap-4 border border-line bg-paper p-5 md:grid-cols-[1fr_1.5fr_auto]">
      <div><label htmlFor={`${id}-category`} className="field-label">{productType} type</label><select id={`${id}-category`} className="input" value={category} onChange={event => { setCategory(event.target.value); setPage(1); }}>
        <option value="">All {productType.toLowerCase()} types</option>{groups.map(group => <option key={group} value={group}>{group}</option>)}
      </select></div>
      <label htmlFor={`${id}-search`}><span className="field-label">{searchLabel}</span><input id={`${id}-search`} type="search" className="input" placeholder={placeholder} value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} /></label>
      <button className="button button-outline self-end" type="button" onClick={() => { setCategory(""); setQuery(""); setPage(1); }}>Reset</button>
    </div>
    <div id={`${id}-results`} className="scroll-mt-8">
      <p role="status" aria-live="polite" className="my-5 text-sm leading-7 text-muted">{filtered.length} product groups{filtered.some(item => !item.models.length) ? " / open each product for model tables" : ` / ${filtered.reduce((sum, item) => sum + item.models.length, 0)} model options`}. Page {currentPage} of {pageCount}.</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map(item => <CatalogueProductCard key={item.code} item={item} />)}</div>
      {!visible.length && <p className="border border-line p-8 text-sm leading-7">No matching product. Try another type or reset the filters.</p>}
      {pageCount > 1 && <nav aria-label={`${productType} product pages`} className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <button type="button" className="button button-outline disabled:opacity-40" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)}>Previous</button>
        <p className="text-sm text-muted">Page {currentPage} / {pageCount}</p>
        <button type="button" className="button button-outline disabled:opacity-40" disabled={currentPage === pageCount} onClick={() => changePage(currentPage + 1)}>Next</button>
      </nav>}
    </div>
  </>;
}

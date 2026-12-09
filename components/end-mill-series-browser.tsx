"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/catalog-core";
import { END_MILL_FAMILIES, filterEndMillSeries, type EndMillFilters } from "@/lib/end-mill-catalog";
import { ProductCard } from "./product-card";
import { Arrow, Eyebrow } from "./ui";

export function EndMillSeriesBrowser({ products }: { products: Product[] }) {
  const [filters, setFilters] = useState<EndMillFilters>({});
  const endMills = products.filter(product => product.endMill && END_MILL_FAMILIES.some(family => family.id === product.categoryId));
  const shown = filterEndMillSeries(endMills, filters);
  const variants = endMills.flatMap(product => product.endMill!.variants);
  const diameters = [...new Set(variants.map(variant => variant.diameter))].sort((a, b) => a - b);
  const flutes = [...new Set(variants.map(variant => variant.flutes))].sort((a, b) => a - b);
  const lengths = [...new Set(endMills.map(product => product.endMill!.length))];
  const active = Object.values(filters).some(value => value?.trim());
  const set = (name: keyof EndMillFilters, value: string) => setFilters(current => ({ ...current, [name]: value }));
  return <>
    <nav aria-label="End mill types" className="flex flex-wrap gap-3 border-b border-line pb-8">
      {END_MILL_FAMILIES.filter(family => endMills.some(product => product.categoryId === family.id)).map(family => <Link key={family.id} href={`#${family.id}`} onClick={() => setFilters({ category: family.id })} aria-current={filters.category === family.id ? "true" : undefined} className="button button-outline">{family.title}</Link>)}
    </nav>
    <section aria-labelledby="end-mill-finder" className="mt-8 border border-line bg-paper p-5 md:p-7">
      <Eyebrow>Find your series</Eyebrow>
      <h2 id="end-mill-finder" className="mt-4 text-2xl">Start with geometry. Narrow by dimensions.</h2>
      <form className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={event => event.preventDefault()} role="search" aria-label="Filter end mill series">
        <div><label htmlFor="mill-geometry" className="field-label">Tool geometry</label><select id="mill-geometry" className="input" value={filters.category ?? ""} onChange={event => set("category", event.target.value)}><option value="">All geometries</option>{END_MILL_FAMILIES.map(family => <option key={family.id} value={family.id}>{family.title}</option>)}</select></div>
        <div><label htmlFor="mill-length" className="field-label">Length type</label><select id="mill-length" className="input" value={filters.length ?? ""} onChange={event => set("length", event.target.value)}><option value="">All lengths</option>{lengths.map(length => <option key={length}>{length}</option>)}</select></div>
        <div><label htmlFor="mill-diameter" className="field-label">Cutting diameter D (mm)</label><select id="mill-diameter" className="input" value={filters.diameter ?? ""} onChange={event => set("diameter", event.target.value)}><option value="">All catalog diameters</option>{diameters.map(diameter => <option key={diameter} value={diameter}>{diameter} mm</option>)}</select></div>
        <div><label htmlFor="mill-flutes" className="field-label">Flutes</label><select id="mill-flutes" className="input" value={filters.flutes ?? ""} onChange={event => set("flutes", event.target.value)}><option value="">Any flute count</option>{flutes.map(value => <option key={value} value={value}>{value} flutes</option>)}</select></div>
        <div className="sm:col-span-2 lg:col-span-3"><label htmlFor="mill-model" className="field-label">Series or exact model</label><input id="mill-model" type="search" className="input" maxLength={120} placeholder="e.g. JGM-4P or a full catalog model" value={filters.query ?? ""} onChange={event => set("query", event.target.value)} /></div>
        <button type="button" onClick={() => setFilters({})} className="button button-outline self-end">Clear filters</button>
      </form>
      <p role="status" aria-live="polite" aria-atomic="true" className="mt-5 text-sm font-semibold">{shown.length} of {endMills.length} series match{active ? " your selection" : ""}.</p>
      <p className="mt-3 text-xs leading-6 text-muted">A series appears when at least one listed model meets all selected dimensions. Open it to choose the exact model. For workpiece material, hardness, grade or coating, <Link href="/contact/" className="underline underline-offset-4">ask for application support</Link>.</p>
    </section>
    <div id="end-mill-series" className="scroll-mt-6">
      {END_MILL_FAMILIES.map(family => {
        const series = shown.filter(product => product.categoryId === family.id);
        return <section key={family.id} id={family.id} aria-labelledby={`${family.id}-title`} className="scroll-mt-6 border-b border-line py-10 md:py-14" hidden={!series.length}>
          <Eyebrow>Geometry / {series.length} series</Eyebrow>
          <h2 id={`${family.id}-title`} className="mt-4 text-3xl md:text-4xl">{family.title}</h2>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-muted">{family.description}</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{series.map(product => <ProductCard key={product.id} product={product} />)}</div>
        </section>;
      })}
      {!shown.length && <div className="border-b border-line py-12"><h2 className="text-2xl">No catalog series matches this combination.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-muted">Clear a filter or send us your required dimensions and workpiece details.</p><Link href="/contact/" className="mt-5 inline-flex min-h-11 items-center gap-4 text-sm font-semibold">Discuss your application <Arrow /></Link></div>}
    </div>
  </>;
}

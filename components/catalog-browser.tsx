"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Container, PageIntro, Arrow } from "./ui";
import { ProductCard } from "./product-card";
import { CategorySidebar } from "./category-sidebar";
import { Icon } from "./icon";
import { END_MILLS_PATH } from "@/lib/end-mill-catalog";
import { InsertsReference } from "./inserts-reference";
import { englishValue, groupProducts, type PopulatedCategory } from "@/lib/catalog-core";
import { filterPublicCards, type PublicCard } from "@/lib/catalog-public";
import { decodeCardShard, type CardShard, type CatalogDelivery } from "@/lib/catalog-card-shards";

type Props = { products: PublicCard[]; categories: PopulatedCategory[]; summary?: Pick<CatalogDelivery, "totalGroups" | "totalProducts">; paged?: boolean; loading?: boolean; error?: string; onRetry?: () => void };
const PAGE_SIZE = 24;
const shardCache = new Map<string, Promise<PublicCard[]>>();
function loadShard(url: string): Promise<PublicCard[]> {
  let pending = shardCache.get(url);
  if (!pending) {
    pending = fetch(url).then(response => {
      if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
      return response.json() as Promise<CardShard>;
    }).then(decodeCardShard).catch(error => { shardCache.delete(url); throw error; });
    shardCache.set(url, pending);
  }
  return pending;
}

// Only normalized English public fields are passed here, never raw source rows.
export function CatalogBrowser({ initialCards, categories, manifest }: { initialCards: PublicCard[]; categories: PopulatedCategory[]; manifest: CatalogDelivery }) {
  const params = useSearchParams();
  const query = englishValue(params.get("q"))?.slice(0, 120) ?? "";
  const category = params.get("category") ?? "";
  const unfiltered = !query && !category;
  const page = Math.min(manifest.pages.length || 1, Math.max(1, Math.trunc(Number(params.get("page")) || 1)));
  const key = `${category}\n${query}\n${page}`;
  const firstPage = unfiltered && page === 1;
  const [loaded, setLoaded] = useState<{ key: string; products: PublicCard[]; error?: string } | null>(null);
  const [attempt, retry] = useState(0);
  useEffect(() => { performance.mark("catalog-interactive"); }, []);
  useEffect(() => {
    if (firstPage) return;
    let current = true;
    const aliases: Record<string, string> = { Inserts: "cnc-inserts", inserts: "cnc-inserts", "Hole Machining Inserts": "cnc-inserts", "hole-machining-inserts": "cnc-inserts" };
    const selected = aliases[category] ?? category;
    const categoryId = categories.flatMap(parent => [parent, ...parent.children]).find(item => item.id === selected || item.name.toLowerCase() === selected.toLowerCase())?.id;
    const pageData = manifest.pages[page - 1];
    const requested = unfiltered ? (pageData?.shards ?? []) : manifest.shards.flatMap((shard, index) => !categoryId || shard.categoryIds.includes(categoryId) ? [index] : []);
    const rows = unfiltered ? new Set(pageData?.rows ?? []) : null;
    Promise.all(requested.map(async index => {
      const shard = manifest.shards[index], products = await loadShard(shard.url);
      if (products.length !== shard.count) throw new Error("Incomplete catalog shard. Please reload the page.");
      return rows ? products.filter((_, offset) => rows.has(shard.start + offset)) : products;
    })).then(chunks => { if (current) setLoaded({ key, products: chunks.flat() }); })
      .catch(error => { if (current) setLoaded({ key, products: [], error: error instanceof Error ? error.message : "Unable to load the catalog." }); });
    return () => { current = false; };
  }, [key, firstPage, unfiltered, category, page, categories, manifest, attempt]);
  const ready = firstPage || loaded?.key === key;
  return <CatalogView products={firstPage ? initialCards : ready ? loaded!.products : []} categories={categories} params={params} summary={unfiltered ? manifest : { totalProducts: manifest.totalProducts, totalGroups: -1 }} paged={unfiltered} loading={!ready} error={!firstPage && ready ? loaded?.error : undefined} onRetry={() => { setLoaded(null); retry(value => value + 1); }} />;
}

export function CatalogView({ products, categories, params = new URLSearchParams(), summary, paged = false, loading = false, error, onRetry }: Props & { params?: Pick<URLSearchParams, "get"> }) {
  const query = englishValue(params.get("q"))?.slice(0, 120) ?? "";
  const rawCategoryParam = params.get("category") ?? "";
  // Preserve the previous local preview links after renaming the insert taxonomy.
  const legacyCategories: Record<string, string> = { Inserts: "CNC Inserts", inserts: "cnc-inserts", "Hole Machining Inserts": "CNC Inserts", "hole-machining-inserts": "cnc-inserts" };
  const categoryParam = legacyCategories[rawCategoryParam] ?? rawCategoryParam;
  const available = categories.flatMap(parent => [parent, ...parent.children]);
  const category = available.find(item => item.name.toLowerCase() === categoryParam.toLowerCase() || item.id === categoryParam)?.name ?? "";
  const results = filterPublicCards(products, query, category);
  const insertCategory = categories.find(parent => parent.id === "cnc-inserts");
  const showInsertReference = !category || category === insertCategory?.name || !!insertCategory?.children.some(child => child.name === category);
  const categoryPending = available.some(item => item.name === category && item.count === 0);
  const endMillCategory = categories.find(parent => parent.id === "solid-carbide-end-mills");
  const showEndMills = category === endMillCategory?.name || !!endMillCategory?.children.some(child => child.name === category);
  const miningCategory = categories.find(parent => parent.id === "mining-construction-tools");
  const showMining = category === miningCategory?.name || !!miningCategory?.children.some(child => child.name === category);
  const resultGroups = groupProducts(results);
  const groupCount = paged && summary ? summary.totalGroups : resultGroups.length;
  const maxPage = Math.max(1, Math.ceil(groupCount / PAGE_SIZE));
  const page = Math.min(maxPage, Math.max(1, Math.trunc(Number(params.get("page")) || 1)));
  const shown = paged ? resultGroups : resultGroups.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function url(values: { category?: string; page?: number; q?: string }) {
    const search = new URLSearchParams();
    const selected = values.category ?? category;
    const term = values.q ?? query;
    if (selected) search.set("category", selected);
    if (term) search.set("q", term);
    if (values.page && values.page > 1) search.set("page", String(values.page));
    return `/products${search.size ? `?${search}` : ""}#results`;
  }

  const pageNumbers = [...new Set([1, page - 1, page, page + 1, maxPage])]
    .filter(number => number >= 1 && number <= maxPage)
    .sort((a, b) => a - b);
  const firstShown = (page - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(page * PAGE_SIZE, groupCount);

  return <>
    <PageIntro label="Model catalog" title="Carbide cutting tools & CNC toolholding">
      <p>Browse solid carbide end mills, CNC inserts and toolholding by model or application. Select a category to compare models, then send your drawing or machining requirements for a quote.</p>
      <Link href={END_MILLS_PATH} className="mt-5 inline-flex min-h-11 items-center gap-4 text-sm font-semibold underline decoration-silver underline-offset-4">Explore solid carbide end mills <Arrow diagonal /></Link>
    </PageIntro>
    <Container className="py-10 md:py-14">
      <form action="/products#results" method="get" className="grid items-end gap-4 border-b border-line pb-8 md:grid-cols-[1fr_1fr_auto]">
        <div>
          <label htmlFor="catalog-search" className="field-label">Search catalog</label>
          <input id="catalog-search" name="q" type="search" key={query} defaultValue={query} maxLength={120} placeholder="Model, category or application" className="input" />
        </div>
        <div>
          <label htmlFor="category" className="field-label">Product category</label>
          <select className="input" id="category" name="category" key={category} defaultValue={category}>
            <option value="">All categories</option>
            {categories.map(parent => <optgroup key={parent.id} label={parent.name}>
              <option value={parent.name}>All {parent.name} ({parent.count})</option>
              {parent.children.map(child => <option key={child.id} value={child.name}>{child.name} ({child.count ? child.count : "Catalog pending"})</option>)}
            </optgroup>)}
          </select>
        </div>
        <button type="submit" className="button button-dark"><span className="inline-flex items-center gap-2"><Icon name="search" />Apply filters</span> <Arrow /></button>
      </form>

      <div className="mt-9 grid gap-9 lg:grid-cols-[260px_1fr]">
        <CategorySidebar categories={categories} selected={category} query={query} total={summary?.totalProducts ?? products.length} />
        <section id="results" aria-label="Product results" aria-busy={loading} className="min-w-0 scroll-mt-6">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl">{query ? `Results for "${query}"` : "Product catalog"}</h2>
              <p className="mt-3 text-xs text-muted" role="status">
                {loading ? "Loading catalog…" : error ? "Catalog could not be loaded." : groupCount ? ((showEndMills || showMining) ? `${firstShown}-${lastShown} of ${groupCount} ${showMining ? "appearances" : "series"} - ${results.reduce((sum, p) => sum + (p.endMill?.count ?? p.miningTool?.count ?? 0), 0)} catalog options` : `${firstShown}-${lastShown} of ${groupCount} image groups - ${paged && summary ? summary.totalProducts : results.length} model references`) : "No model-level references found"}
              </p>
            </div>
            {(category || query) && <Link href="/products#results" className="text-xs underline underline-offset-4">Clear filters</Link>}
          </div>

          {category && <p className="mb-5 inline-block max-w-full border border-line bg-paper px-3 py-2 text-[10px] break-anywhere">{category}</p>}
          {showEndMills && <p className="mb-6 max-w-3xl text-sm leading-7 text-muted">Browse square, ball nose, corner radius and aluminum end mills. Open a series to select an exact catalog model and compare diameter, radius, flute length and shank dimensions. Images illustrate tool geometry; exact length, dimensions and coating vary by selected model.</p>}
          {showMining && <p className="mb-6 max-w-3xl text-sm leading-7 text-muted">Browse mining, construction and oilfield carbide buttons, plus PDC substrates. Each shared appearance is shown once. Open a product to choose its geometry and exact catalog model; the corresponding drawing and dimensions stay together. Images are catalog renderings, not product photographs. Section grade tables show the applications listed in the source catalog.</p>}
          {loading ? <p role="status" className="border border-line bg-paper px-7 py-14 text-sm">Loading the matching catalog records…</p> : error ? <div role="alert" className="border border-line bg-paper p-7"><p>{error}</p><button type="button" className="button button-outline mt-5" onClick={onRetry}>Try again</button></div> : shown.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map(group => <ProductCard key={group.key} product={group.product} variants={group.variants} />)}
          </div> : <div className="border border-line bg-paper px-7 py-14">
            <h3 className="text-xl">{categoryPending ? "Catalog entries coming soon." : "No matching models."}</h3>
            <p className="mt-4 max-w-lg text-sm leading-7 text-muted">{categoryPending ? "This category is part of our catalog structure, but model references have not been added yet. Send your specification so we can check the suitable options." : "Try a different model code or category. Some category references do not yet have model-level entries. You can send your requirement without selecting a model."}</p>
            <Link href="/contact" className="button button-dark mt-7">Enquire about a requirement <Arrow /></Link>
          </div>}

          {maxPage > 1 && <nav aria-label="Catalog pagination" className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-7">
            {page > 1 ? <Link href={url({ page: page - 1 })} className="button button-outline">Previous</Link> : <span className="px-4 text-xs text-muted">Previous</span>}
            <ol className="flex flex-wrap items-center gap-1">
              {pageNumbers.map((number, index) => <li key={number} className="flex items-center">
                {index > 0 && number - pageNumbers[index - 1] > 1 && <span className="px-2 text-muted" aria-hidden="true">...</span>}
                <Link href={url({ page: number })} aria-label={`Page ${number}`} aria-current={page === number ? "page" : undefined} className={`flex h-10 min-w-10 items-center justify-center border px-2 text-xs ${page === number ? "border-steel bg-steel text-white" : "border-line hover:bg-paper"}`}>{number}</Link>
              </li>)}
            </ol>
            {page < maxPage ? <Link href={url({ page: page + 1 })} className="button button-outline">Next</Link> : <span className="px-4 text-xs text-muted">Next</span>}
          </nav>}

        </section>
      </div>
      {showInsertReference && <div className="mt-12"><InsertsReference /></div>}
    </Container>
  </>;
}

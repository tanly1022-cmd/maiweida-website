import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Arrow, Container, Eyebrow } from "@/components/ui";
import { HomeHero } from "@/components/home-hero";
import { CatalogDownloads } from "@/components/catalog-downloads";
import { DEFAULT_SEO_TITLE, pageMetadata } from "@/lib/seo";
import { drawingEmailHref, productLines } from "@/lib/positioning";
import { site } from "@/lib/site";
import { organizationSchema } from "@/lib/organization";
import { jsonLdString } from "@/lib/catalog-core";
export const metadata: Metadata = { ...pageMetadata("Solid Carbide End Mills & CNC Cutting Tools", site.description, "/"), title: { absolute: DEFAULT_SEO_TITLE } };
export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(organizationSchema()) }} />
    <HomeHero />
    <section id="product-lines" className="section-space"><Container><Eyebrow>Three ways to start</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">Start with the tool your job needs.</h2><div className="mt-8 grid gap-5 lg:grid-cols-3">{productLines.map(line => <article key={line.id} className="flex min-w-0 flex-col border border-line bg-white"><Link href={line.href} aria-label={line.title} className="block border-b border-line"><Image src={line.image} alt={line.alt} width={600} height={450} unoptimized loading="lazy" className={`aspect-[4/3] w-full ${line.id === "custom" ? "object-cover" : "object-contain p-6"}`} /></Link><div className="flex flex-1 flex-col p-6"><h3 className="text-xl">{line.title}</h3><p className="mt-3 flex-1 text-sm leading-7 text-muted">{line.description}</p><Link href={line.href} className="mt-6 flex min-h-11 items-center justify-between gap-3 border-t border-line pt-3 text-xs font-semibold">View range <Arrow /></Link></div></article>)}</div></Container></section>
    <section id="why-maivida" className="section-space border-t border-line"><Container><Eyebrow>Why Maivida</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">A practical route from enquiry to shipment.</h2><dl className="mt-8 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">{[
      ["Zhuzhou carbide base", "Close to the carbide supply chain, with production organised through partner workshops."],
      ["QC before shipment", "We check the order against the agreed specifications before dispatch."],
      ["Small MOQ", "Start with a trial quantity. Minimums depend on the model and custom requirements."],
      ["Reply within 24h — our aim", "We aim to answer within 24 hours and flag any missing technical details first."],
    ].map(([title, text]) => <div key={title} className="border-b border-line py-6 pr-6 lg:border-r lg:pl-6 lg:first:pl-0 lg:last:border-r-0"><dt className="text-lg font-semibold">{title}</dt><dd className="mt-3 text-sm leading-7 text-muted">{text}</dd></div>)}</dl></Container></section>
    <CatalogDownloads />
    <section id="contact" className="section-space"><Container className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center"><div><Eyebrow>Have a job in mind?</Eyebrow><h2 className="mt-4 max-w-3xl text-3xl md:text-4xl">Send your drawing or specification.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted">We aim to reply within 24 hours. For custom work, we may need dimensions, tolerances or application details before confirming a quotation and lead time.</p><a href="mailto:sales@maivida.com" className="mt-5 inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4">sales@maivida.com</a></div><a href={drawingEmailHref} className="button button-dark shrink-0 self-start lg:self-auto">Send your specification <Arrow /></a></Container></section>
  </>;
}

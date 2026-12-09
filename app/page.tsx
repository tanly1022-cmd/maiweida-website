import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Arrow, Container, Eyebrow } from "@/components/ui";
import { ContactLinks } from "@/components/contact-links";
import { HomeHero } from "@/components/home-hero";
import { Icon } from "@/components/icon";
import { ProductCard } from "@/components/product-card";
import { getFeaturedProducts } from "@/lib/catalog";
import { DEFAULT_SEO_TITLE, pageMetadata } from "@/lib/seo";
import { drawingEmailHref, productLines } from "@/lib/positioning";
import { faqs, site } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata("Indexable U Drills, CNC Toolholders & Specials Made to Drawing", site.description, "/"),
  title: { absolute: DEFAULT_SEO_TITLE },
};

export default function Home() {
  const featuredProducts = getFeaturedProducts();
  return <>
    <HomeHero />

    <section id="product-lines" className="section-space border-y border-line scroll-mt-6">
      <Container>
        <div className="mb-9 flex flex-wrap items-end justify-between gap-6">
          <div><Eyebrow>Product lines</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">Three ways to start.</h2></div>
          <Link href="/products" className="flex items-center gap-4 text-sm font-medium">View product catalog <Arrow /></Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {productLines.map(line => <Link key={line.id} href={line.href} className="group border border-line bg-white hover:bg-paper">
            <Image src={line.image} alt={line.alt} width={1200} height={676} loading="lazy" unoptimized className="aspect-[1200/676] h-auto w-full object-cover" />
            <div className="flex min-h-36 flex-col justify-between p-6"><div><h3 className="break-anywhere text-xl">{line.title}</h3><p className="mt-3 text-sm leading-6 text-muted">{line.description}</p></div><span className="mt-6 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[.12em]">Explore line <Arrow diagonal /></span></div>
          </Link>)}
        </div>
      </Container>
    </section>

    <section id="about-summary" className="section-space bg-paper scroll-mt-6"><Container className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]"><div><Image src="/images/home/kian-zhuzhou-square.webp" alt="Kian, founder of Maivida Tech Co., Ltd." width={800} height={800} unoptimized loading="lazy" className="mb-6 aspect-square w-[132px] border border-line object-cover" /><Eyebrow>About Maivida Tech</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">A practical supplier for specific machining work.</h2></div><div><p className="max-w-3xl text-base leading-8 text-muted">Maivida Tech is a cutting tool supplier based in Zhuzhou, China. We organise production with partner workshops for indexable U drills, CNC toolholders including damped boring bars, and specials made to drawing. Send us the job and the machine interface; we first tell you whether it is a fit.</p><Link href="/about/" className="mt-7 inline-flex items-center gap-6 text-sm font-medium">Read about Maivida Tech <Arrow /></Link></div></Container></section>

    <section id="terms" className="section-space border-y border-line bg-paper scroll-mt-6"><Container>
      <div className="mb-9"><Eyebrow>Terms at a glance</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">What you can expect before the first order.</h2></div>
      <dl className="grid border-t border-line md:grid-cols-3">
        {[
          ["Reply to a drawing", "Within 2 working days, with a fit / no-fit answer before any price."],
          ["Minimum order", "10 pcs per standard model. One piece for a trial cut."],
          ["Lead time", "15-25 days after drawing approval, standard models from stock where available."],
          ["Incoterms", "FOB, CIF or DDP - quoted against your forwarder and destination, not fixed in advance."],
          ["Payment", "Written on the quotation and fixed before the order. Trial orders are welcome."],
          ["Packing", "Individual tube, then export carton. Neutral packing on request."],
        ].map(([term, value]) => <div key={term} className="border-b border-line py-6 md:px-6 md:[&:nth-child(3n+1)]:pl-0 md:[&:not(:nth-child(3n))]:border-r"><dt className="text-xs font-semibold uppercase tracking-[.12em] text-muted">{term}</dt><dd className="mt-2 text-sm leading-6">{value}</dd></div>)}
      </dl>
    </Container></section>

    <section id="how-to-start" className="section-space border-y border-line scroll-mt-6"><Container><div className="mb-9"><Eyebrow>How to start</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">A short technical brief is enough.</h2></div><div className="grid border-t border-line md:grid-cols-3">{[
      ["Send a drawing or model", "Share the workpiece material, machine interface and quantity."],
      ["We review the fit", "Partner workshops review the drawing, interface and production route."],
      ["Receive price and lead time", "We return the proposed tooling, timing and shipping basis."],
    ].map(([title, text]) => <div key={title} className="border-b border-line py-7 md:border-r md:px-7 md:first:pl-0 md:last:border-r-0"><h3 className="text-xl">{title}</h3><p className="mt-3 max-w-xs text-sm leading-7 text-muted">{text}</p></div>)}</div></Container></section>

    <section id="featured-models" className="section-space bg-paper scroll-mt-6"><Container><div className="mb-9 flex flex-wrap items-end justify-between gap-6"><div><Eyebrow>Featured models</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">U drills, toolholding and drawing-led work.</h2></div><Link href="/products/" className="flex items-center gap-4 text-sm font-medium">See the product catalog <Arrow /></Link></div><div className="grid gap-5 md:grid-cols-3">{featuredProducts.map(product => <ProductCard key={product.id} product={product} coverImage />)}<article className="product-card flex min-w-0 flex-col border border-line bg-white"><Link href="/contact/" aria-label="Enquire about specials made to drawing" className="block border-b border-line bg-paper"><Image src="/media/图_07_激光打标_1200.jpg" alt="Laser marking a tool at a partner workshop" width={1200} height={676} unoptimized loading="lazy" className="aspect-[4/3] w-full object-cover" /></Link><div className="flex flex-1 flex-col p-6"><p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-muted">Made to your drawing</p><h3 className="text-lg">Specials made to drawing</h3><p className="mt-3 text-sm leading-6 text-muted">Share the drawing, workpiece material and machine interface. We review the fit before quoting.</p><Link href="/contact/" className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-5 text-xs font-semibold" style={{ marginTop: "1.5rem" }}>Send a drawing <Arrow diagonal /></Link></div></article></div></Container></section>

    <section id="faq" className="section-space scroll-mt-6"><Container className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]"><div><Eyebrow>Frequently asked questions</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">Before you enquire.</h2><p className="mt-5 max-w-xs text-sm leading-7 text-muted">A few practical details to help you prepare a useful tooling brief.</p></div><div className="border-t border-line">{faqs.map(faq => <details className="faq" key={faq.question}><summary>{faq.question}</summary><p className="max-w-2xl pb-6 pr-8 text-sm leading-7 text-muted">{faq.answer}</p></details>)}</div></Container></section>

    <section id="contact" className="section-space border-t border-line bg-paper scroll-mt-6"><Container className="grid gap-10 lg:grid-cols-[1fr_1fr]"><div><Eyebrow>Contact</Eyebrow><h2 className="mt-4 text-3xl md:text-4xl">Send the job details.</h2><p className="mt-5 max-w-xl text-sm leading-7 text-muted">Email your drawing or model to sales@maivida.com. Include the machine interface, workpiece material, quantity and required delivery date.</p><div className="mt-7 flex flex-wrap gap-4"><a href={drawingEmailHref} className="button button-dark"><span className="inline-flex items-center gap-2"><Icon name="mail" />Send a drawing</span><Arrow /></a><Link href="/contact/" className="button button-outline"><span className="inline-flex items-center gap-2"><Icon name="quote" />Use the enquiry form</span><Arrow /></Link></div></div><div className="border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0"><p className="text-sm font-semibold text-steel">{site.company}</p><div className="mt-4"><ContactLinks /></div><address className="mt-5 flex items-start gap-2 text-xs leading-6 not-italic text-muted"><Icon name="pin" className="mt-1 text-steel" /><span>{site.address}</span></address></div></Container></section>
  </>;
}

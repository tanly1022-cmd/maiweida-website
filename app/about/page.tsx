import Image from "next/image";
import type { Metadata } from "next";
import { ContactLinks } from "@/components/contact-links";
import { Icon } from "@/components/icon";
import { Container, Eyebrow } from "@/components/ui";
import { aboutParagraphs } from "@/lib/positioning";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata("Cutting Tool Supplier in Zhuzhou, China", "Maivida Cutting Tools Co., Ltd. supplies carbide end mills, inserts and CNC tooling from Zhuzhou, China. Learn about our sourcing and enquiry support.", "/about/");

export default function About() {
  return <>
    <section className="border-b border-line bg-white"><Container className="py-14 md:py-20"><Eyebrow>About / Maivida</Eyebrow><h1 className="mt-5 max-w-4xl text-4xl text-steel md:text-6xl">A cutting tool supplier based in Zhuzhou.</h1></Container></section>

    <section id="quality" aria-labelledby="about-heading" className="section-space border-b border-line bg-white scroll-mt-6"><Container className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-12"><div><h2 id="about-heading" className="text-3xl text-steel md:text-4xl">About Maivida</h2><div className="mt-8 border border-line bg-paper p-6"><figure><Image src="/images/home/kian-zhuzhou.webp" alt="Kian, founder of Maivida Cutting Tools Co., Ltd., photographed in Zhuzhou" width={1000} height={1250} unoptimized loading="lazy" sizes="(min-width: 1024px) 360px, 100vw" className="aspect-[4/5] w-full object-cover" /><figcaption className="mt-4 text-sm leading-6 text-muted">Kian, founder. The person who quotes your order is the person who follows it through.</figcaption></figure><div className="mt-6"><p className="text-sm font-semibold text-steel">{site.company}</p><div className="mt-4"><ContactLinks /></div><address className="mt-5 flex items-start gap-2 text-xs leading-6 not-italic text-muted"><Icon name="pin" className="mt-1 text-steel" /><span>{site.address}</span></address></div></div></div><div className="max-w-3xl space-y-6 text-sm leading-7 text-muted md:text-base">{aboutParagraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div></Container></section>

    <section aria-labelledby="workshop-gallery" className="section-space"><Container><div className="mb-9"><Eyebrow>Partner workshop context</Eyebrow><h2 id="workshop-gallery" className="mt-4 text-3xl md:text-4xl">The work behind a drawing-led enquiry.</h2></div><div className="grid gap-5 md:grid-cols-3">{[
      ["/media/图_05_塑盒阵列_1200.jpg", "Finished tools packed in trays before shipment", "Tools prepared for dispatch"],
      ["/media/图_06_塑盒特写_1200.jpg", "Tool bodies arranged in packing trays", "Packing details"],
      ["/media/图_07_激光打标_1200.jpg", "Laser marking a tool holder for traceability", "Marking at a partner workshop"],
    ].map(([src, alt, caption]) => <figure key={src} className="border border-line bg-white"><Image src={src} alt={alt} width={1200} height={676} loading="lazy" unoptimized className="aspect-[1200/676] h-auto w-full object-cover" /><figcaption className="p-5 text-sm text-muted">{caption}</figcaption></figure>)}</div></Container></section>
  </>;
}

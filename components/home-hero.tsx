import Link from "next/link";
import { HomeVideo } from "./home-video";
import { Arrow, Container, Eyebrow } from "./ui";

export function HomeHero() {
  return <section aria-labelledby="home-heading" className="border-b border-line bg-paper">
    <Container className="grid items-center gap-7 py-8 sm:gap-9 md:py-16 lg:grid-cols-2 lg:gap-12 lg:py-20">
      <div className="min-w-0"><Eyebrow>MAIVIDA / Zhuzhou, China</Eyebrow><h1 id="home-heading" className="mt-4 max-w-2xl text-balance text-3xl leading-tight sm:text-4xl md:mt-5 md:text-5xl xl:text-6xl">Cutting tools, matched to your application.</h1><p className="mt-4 max-w-xl text-base leading-7 text-muted md:mt-6 md:leading-8">Solid carbide end mills, drills and indexable tooling from Zhuzhou. We help you choose standard tools or review drawing-based OEM / ODM requirements with our partner workshops.</p><Link href="/contact/" className="button button-dark mt-6 md:mt-8">Send Enquiry <Arrow /></Link></div>
      <HomeVideo />
    </Container>
  </section>;
}

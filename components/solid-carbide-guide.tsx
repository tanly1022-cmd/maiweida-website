import Link from "next/link";
import { solidCarbideGuide } from "@/lib/tooling-content";
import { Arrow, Container, Eyebrow } from "./ui";

export function SolidCarbideGuide() {
  return <section id="end-mill-selection" aria-labelledby="end-mill-selection-heading" className="section-space border-t border-line">
    <Container>
      <Eyebrow>Solid carbide tool selection</Eyebrow>
      <h2 id="end-mill-selection-heading" className="mt-4 max-w-3xl text-3xl md:text-4xl">Choose an end mill around your part.</h2>
      <p className="mt-5 max-w-3xl text-sm leading-7 text-muted">{solidCarbideGuide.introduction}</p>
      <div className="mt-8 grid gap-6 md:grid-cols-3">{solidCarbideGuide.geometries.map(item => <div key={item.title} className="border-t border-line pt-5"><h3 className="text-xl">{item.title}</h3><p className="mt-3 text-sm leading-7 text-muted">{item.description}</p></div>)}</div>
      <h2 className="mt-12 text-2xl md:text-3xl">What to check before requesting a quote</h2>
      <dl className="mt-6 max-w-3xl space-y-6">{solidCarbideGuide.checks.map(item => <div key={item.title}><dt className="font-semibold">{item.title}</dt><dd className="mt-2 text-sm leading-7 text-muted">{item.description}</dd></div>)}</dl>
      <div className="mt-8 max-w-3xl border-t border-line pt-6"><h3 className="text-xl">Need a solid carbide drill?</h3><p className="mt-3 text-sm leading-7 text-muted">Send the hole diameter, depth and tolerance, workpiece material and machine details. Include the catalogue model code and coolant requirements so we can review the intended drill specification.</p><Link href="/industries/" className="mt-5 inline-flex min-h-11 items-center gap-3 text-sm font-semibold underline underline-offset-4">Compare other CNC tooling applications <Arrow /></Link></div>
    </Container>
  </section>;
}

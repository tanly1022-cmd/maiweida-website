import Link from "next/link";
import { solidCarbideGuide } from "@/lib/tooling-content";
import { catalogueUrl, getCatalogueRange, type CatalogueSeries } from "@/lib/catalogue";
import { seriesPath } from "@/lib/catalogue-products";
import { solidCarbideSummary } from "@/lib/solid-carbide-content";
import { Arrow, Container, Eyebrow } from "./ui";

const groups = [
  { title: "Square end mills", id: "square-end-mills" },
  { title: "Ball-nose end mills", id: "ball-nose-end-mills" },
  { title: "Corner-radius end mills", id: "corner-radius-end-mills" },
  { title: "Solid carbide drills", id: "solid-carbide-drills" },
];

export function SolidCarbideGuide({ series = [] }: { series?: CatalogueSeries[] }) {
  const reviewed = series.filter(item => item.category === "solid-carbide");
  const endMills = reviewed.filter(item => item.subcategory !== "Solid carbide drills");
  const drills = reviewed.filter(item => item.subcategory === "Solid carbide drills");
  const catalogue = getCatalogueRange("solid-carbide")!;
  return <section id="end-mill-selection" aria-labelledby="end-mill-selection-heading" className="section-space border-t border-line">
    <Container>
      <Eyebrow>Solid carbide tool selection</Eyebrow>
      <h2 id="end-mill-selection-heading" className="mt-4 max-w-3xl text-3xl md:text-4xl">Choose an end mill around your part.</h2>
      <p className="mt-5 max-w-3xl text-sm leading-7 text-muted">{solidCarbideGuide.introduction}</p>
      {reviewed.length > 0 && <p className="mt-4 max-w-3xl text-sm leading-7 text-muted">Compare {endMills.length} end mill series with {endMills.reduce((total, item) => total + item.models.length, 0)} model options, plus {drills.length} solid carbide drill series. These are catalogue references, not a stock list. Model dimensions and drawings are available on each product page without downloading a PDF.</p>}
      <div className="mt-8 grid gap-6 md:grid-cols-3">{solidCarbideGuide.geometries.map(item => <div key={item.title} className="border-t border-line pt-5"><h3 className="text-xl">{item.title}</h3><p className="mt-3 text-sm leading-7 text-muted">{item.description}</p></div>)}</div>
      {reviewed.length > 0 && <section aria-labelledby="series-index-heading" className="mt-12 border-t border-line pt-8">
        <h2 id="series-index-heading" className="text-2xl md:text-3xl">Compare solid carbide series and dimensions</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-muted">SD and SG end mills cover square, ball-nose and corner-radius geometries. AL series end mills are listed for aluminum machining. SD and TD drills include 3D and 5D versions with internal or external coolant. Open a series to check each model against its dimension drawing.</p>
        <div className="mt-7 grid gap-x-10 gap-y-8 md:grid-cols-2">{groups.map(group => {
          const items = reviewed.filter(item => item.subcategory === group.title);
          return items.length > 0 ? <div key={group.id} id={group.id} className="scroll-mt-8"><h3 className="text-xl">{group.title}</h3><ul className="mt-4 divide-y divide-line">{items.map(item => <li key={item.code} className="py-3"><Link href={seriesPath(item)} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">{solidCarbideSummary(item)!.title}</Link><p className="text-sm leading-7 text-muted">{solidCarbideSummary(item)!.facts.join(" / ")}</p></li>)}</ul></div> : null;
        })}</div>
      </section>}
      <h2 className="mt-12 text-2xl md:text-3xl">What to check before requesting a quote</h2>
      <dl className="mt-6 max-w-3xl space-y-6">{solidCarbideGuide.checks.map(item => <div key={item.title}><dt className="font-semibold">{item.title}</dt><dd className="mt-2 text-sm leading-7 text-muted">{item.description}</dd></div>)}</dl>
      <section aria-labelledby="end-mill-questions" className="mt-12 max-w-3xl border-t border-line pt-8">
        <h2 id="end-mill-questions" className="text-2xl md:text-3xl">Solid carbide end mill selection questions</h2>
        <dl className="mt-6 space-y-6">{solidCarbideGuide.questions.map(item => <div key={item.question}><dt className="text-lg font-semibold">{item.question}</dt><dd className="mt-2 text-sm leading-7 text-muted">{item.answer}</dd></div>)}</dl>
        <p className="mt-6 text-sm leading-7 text-muted">Source reference: <a href={catalogueUrl(catalogue)} className="inline-flex min-h-11 items-center underline underline-offset-4">Book {catalogue.number} — {catalogue.title} catalogue (PDF, {catalogue.pages} pages)</a>. Each series links to its corresponding source page. Application advice is reviewed separately from the listed model dimensions.</p>
        <Link href="/contact/" className="mt-4 inline-flex min-h-11 items-center gap-3 text-sm font-semibold underline underline-offset-4">Ask about your end mill application <Arrow /></Link>
      </section>
      <div className="mt-8 max-w-3xl border-t border-line pt-6"><h3 className="text-xl">Need a solid carbide drill?</h3><p className="mt-3 text-sm leading-7 text-muted">Send the hole diameter, depth and tolerance, workpiece material and machine details. Include the catalogue model code and coolant requirements so we can review the intended drill specification.</p><Link href="/industries/" className="mt-5 inline-flex min-h-11 items-center gap-3 text-sm font-semibold underline underline-offset-4">Compare other CNC tooling applications <Arrow /></Link></div>
    </Container>
  </section>;
}

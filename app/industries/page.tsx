import Link from "next/link";
import type { Metadata } from "next";
import { Arrow, Breadcrumbs, Container, Eyebrow } from "@/components/ui";
import { getCatalogueRange, rangePath } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/seo";
import { toolingApplications } from "@/lib/tooling-content";

export const metadata: Metadata = pageMetadata(
  "Carbide Cutting Tool Selection Guide",
  "Prepare a CNC tooling enquiry: compare end mills, milling cutters, turning tools, inserts and U drills by application, dimensions and machine setup.",
  "/industries/",
);

export default function Industries() {
  return <>
    <Container><Breadcrumbs items={[{ label: "Applications" }]} /></Container>
    <section className="border-b border-line bg-paper"><Container className="py-12 md:py-16"><Eyebrow>Applications / Tool selection</Eyebrow><h1 className="mt-5 max-w-4xl text-4xl md:text-5xl">Choose carbide cutting tools for your machining application.</h1><p className="mt-6 max-w-3xl text-base leading-8 text-muted">Start with the workpiece, feature and machine setup. Use this guide to prepare a clear tooling enquiry, then open the relevant range for product images, model tables or catalogue references.</p></Container></section>
    <article className="section-space"><Container>
      <section aria-labelledby="end-mills-heading" className="max-w-3xl"><Eyebrow>Start with solid carbide</Eyebrow><h2 id="end-mills-heading" className="mt-4 text-3xl">Solid carbide end mills and drills</h2><p className="mt-5 text-sm leading-7 text-muted">For an end mill enquiry, identify the square, ball-nose or corner-radius geometry in your catalogue reference. Include cutting diameter, cutting length, shank diameter and overall length. For a drill, start with hole diameter, depth and tolerance.</p><p className="mt-4 text-sm leading-7 text-muted">Add the workpiece material and condition, operation, required reach and coolant setup. Send the model code if available; grade and coating should be reviewed against that model and application. The solid carbide range currently provides selection guidance and catalogue references, with no individual models listed.</p><Link href="/products/solid-carbide/" className="mt-5 inline-flex min-h-11 items-center gap-3 text-sm font-semibold underline underline-offset-4">Solid carbide end mill selection &amp; catalogue <Arrow /></Link></section>
      <div className="mt-12 grid gap-x-12 gap-y-10 border-t border-line pt-10 md:grid-cols-2">{toolingApplications.map(application => <section key={application.range} aria-labelledby={`${application.range}-heading`}><h2 id={`${application.range}-heading`} className="text-2xl">{application.title}</h2><p className="mt-4 text-sm leading-7 text-muted">{application.description}</p><Link href={rangePath(application.range)} className="mt-4 inline-flex min-h-11 items-center gap-3 text-sm font-semibold underline underline-offset-4">View {getCatalogueRange(application.range)!.heading.toLowerCase()} <Arrow /></Link></section>)}</div>
      <section aria-labelledby="enquiry-checklist" className="mt-12 max-w-3xl border-t border-line pt-10"><h2 id="enquiry-checklist" className="text-3xl">What to include in a tooling enquiry</h2><ul className="mt-6 list-disc space-y-3 pl-5 text-sm leading-7 text-muted"><li>Complete model code or a drawing with the dimensions that matter.</li><li>Workpiece material, operation and any known cutting conditions.</li><li>Machine connection, holder or cutter body, and coolant setup.</li><li>Required quantity and delivery destination.</li></ul><p className="mt-5 text-sm leading-7 text-muted">You can start with a short message and send drawings by email. We will ask for missing details before confirming a tooling specification. Model-specific dimensions, grade references and compatibility should be checked against the matching product table or drawing.</p><Link href="/contact/" className="button button-dark mt-7">Discuss your tooling requirement <Arrow /></Link></section>
    </Container></article>
  </>;
}

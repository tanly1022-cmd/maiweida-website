import { Container } from "./ui";

export function HomeHero() {
  return <section className="home-carousel" aria-labelledby="home-heading">
    <div className="home-carousel-stage !h-auto">
      <div className="home-carousel-slide !h-auto" data-active="true">
        <div className="home-carousel-copy">
          <p className="home-carousel-eyebrow">MAIVIDA / Zhuzhou, China</p>
          <h1 id="home-heading" className="home-carousel-title" style={{ overflowWrap: "normal", wordBreak: "normal" }}>U drills, CNC toolholding and specials made to drawing.</h1>
          <p className="home-carousel-body">A Zhuzhou tooling supplier working with distributors and machine shops outside China. Send a drawing or a model number: we confirm what fits your machine first, then quote.</p>
          <a href="/contact/" className="home-carousel-cta">Send a drawing</a>
        </div>
        <figure className="home-carousel-media">
          <div className="relative mx-auto w-[90%]">
            <video src="/media/maivida-15s.mp4" poster="/media/maivida-15s-poster.jpg" autoPlay muted loop playsInline preload="metadata" width={1920} height={1080} className="block h-auto max-h-[38svh] w-full object-cover md:max-h-none" aria-label="Tool grinding, marking and packing at partner workshops in Zhuzhou">
              <a href="/media/maivida-15s.mp4">Watch the 15-second workshop video</a>
            </video>
            <a href="/media/maivida-15s.mp4" target="_blank" rel="noopener noreferrer" className="absolute bottom-2 right-2 border border-line bg-white/90 px-3 py-2 text-xs text-steel" aria-label="Enlarge workshop video (opens in a new tab)">Enlarge video ↗</a>
          </div>
          <figcaption className="mx-auto mt-3 w-[90%] text-xs leading-5 text-muted">Inside our partner workshops in Zhuzhou.</figcaption>
        </figure>
      </div>
    </div>
    <Container><div className="mt-8 grid gap-6 border-t border-line py-6 text-sm md:grid-cols-3">
      <p><strong className="mb-2 block text-steel">Three lines, nothing else</strong>U drills, toolholding, specials made to drawing.</p>
      <p><strong className="mb-2 block text-steel">Organised in Zhuzhou</strong>Ground, coated and inspected by partner workshops in the carbide cluster.</p>
      <p><strong className="mb-2 block text-steel">One person answers</strong>The person who quotes your order follows it through.</p>
    </div></Container>
  </section>;
}

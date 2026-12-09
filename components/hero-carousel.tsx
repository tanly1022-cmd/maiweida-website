"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import Link from "next/link";
import { HeroImage } from "./hero-image";
import { carouselIndex, HERO_INTERVAL_MS, shouldRotate } from "@/lib/hero-carousel";

const endMills = "/solid-carbide-end-mills/";
const slides = [
  {
    id: "tools", label: "Carbide cutting tools", eyebrow: "CUTTING TOOLS",
    title: "Carbide Cutting Tools",
    body: "End mills, drills and inserts from Zhuzhou, matched to your workpiece.",
    emphasis: "Share your application for a quote",
    href: "/products/", action: "Learn More", image: null,
    links: [["End Mills", endMills], ["Inserts", "/products/?category=cnc-inserts#results"], ["Drills", "/products/?category=drilling-tools#results"], ["Catalogs", "/catalogs/"]],
  },
  {
    id: "end-mills", label: "Solid carbide end mills", eyebrow: "SOLID CARBIDE MILLING",
    title: "Solid Carbide End Mills",
    body: "Square, ball nose, corner radius and aluminum end mills. Find your geometry and compare catalog dimensions.",
    emphasis: "Select a model. Start an enquiry.",
    href: endMills, action: "Explore End Mills",
    image: { src: "/images/home/carbide-cutting-tools.webp", mobile: "/images/home/carbide-cutting-tools-mobile.webp", width: 1200, height: 675, alt: "Tool grinding with coolant at a partner workshop" },
    links: [["Square", `${endMills}#square-end-mills`], ["Ball Nose", `${endMills}#ball-nose-end-mills`], ["Corner Radius", `${endMills}#corner-radius-end-mills`], ["Aluminum", `${endMills}#aluminum-end-mills`]],
  },
  {
    id: "support", label: "Application and tool selection", eyebrow: "APPLICATION SUPPORT",
    title: "Matched to Your Application",
    body: "Share your workpiece, machine and machining conditions. We help you select the grade, geometry and coating, then confirm the specification for your enquiry.",
    emphasis: "", href: "/about/", action: "About Us",
    secondary: "/contact/", secondaryAction: "Get In Touch",
    image: { src: "/images/home/application-support.webp", mobile: "/images/home/application-support-mobile.webp", width: 1200, height: 676, alt: "Tool grinding with coolant at a partner workshop" },
    links: [],
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [direction, setDirection] = useState("next");
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [inView, setInView] = useState(true);
  const [loading, setLoading] = useState(false);
  const root = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const elapsed = useRef(0);
  const request = useRef(0);
  const toggleIntent = useRef<boolean | null>(null);
  const pointer = useRef<{ x: number; y: number; id: number } | null>(null);
  const swiped = useRef(false);
  const rotating = shouldRotate(playing, visible, inView) && !loading;

  const select = useCallback(async (index: number, manual = true) => {
    if (manual) setPlaying(false);
    const token = ++request.current;
    const next = carouselIndex(index, 0, slides.length);
    if (next === activeRef.current) { setLoading(false); return; }
    setLoading(true);
    const image = root.current?.querySelector<HTMLImageElement>(`#home-slide-${slides[next].id} img`);
    if (image) {
      image.loading = "eager";
      if (!image.complete) { try { await image.decode(); } catch { /* Keep navigation usable if an image fails. */ } }
    }
    if (token !== request.current) return;
    const old = activeRef.current;
    activeRef.current = next;
    elapsed.current = 0;
    root.current?.style.setProperty("--home-progress", "0");
    setDirection(index > old ? "next" : "previous");
    setPrevious(old);
    setActive(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!motion.matches);
    const stopForReducedMotion = () => { if (motion.matches) setPlaying(false); };
    const updateVisibility = () => setVisible(document.visibilityState === "visible");
    const header = document.querySelector<HTMLElement>(".site-header");
    const updateHeader = () => root.current?.style.setProperty("--home-header-height", `${header ? header.getBoundingClientRect().bottom + window.scrollY : 0}px`);
    updateVisibility(); updateHeader();
    const resize = new ResizeObserver(updateHeader);
    if (header) resize.observe(header);
    const intersection = new IntersectionObserver(entries => setInView(entries[0].isIntersecting));
    if (root.current) intersection.observe(root.current);
    motion.addEventListener("change", stopForReducedMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    window.addEventListener("resize", updateHeader);
    return () => {
      ++request.current;
      resize.disconnect(); intersection.disconnect();
      motion.removeEventListener("change", stopForReducedMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
      window.removeEventListener("resize", updateHeader);
    };
  }, []);

  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), 1100);
    return () => window.clearTimeout(timer);
  }, [active, previous]);

  useEffect(() => {
    if (!rotating) return;
    let frame = 0, last = 0;
    function tick(now: number) {
      if (last) elapsed.current += now - last;
      last = now;
      root.current?.style.setProperty("--home-progress", String(Math.min(1, elapsed.current / HERO_INTERVAL_MS)));
      if (elapsed.current >= HERO_INTERVAL_MS) { void select(activeRef.current + 1, false); return; }
      frame = window.requestAnimationFrame(tick);
    }
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active, rotating, select]);

  async function handleKey(event: KeyboardEvent<HTMLElement>) {
    let next;
    if (event.key === "ArrowRight") next = active + 1;
    else if (event.key === "ArrowLeft") next = active - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = slides.length - 1;
    else return;
    event.preventDefault();
    await select(next);
    root.current?.querySelector<HTMLButtonElement>(`button[aria-controls="home-slide-${slides[carouselIndex(next, 0, slides.length)].id}"]`)?.focus();
  }

  return <section ref={root} className="home-carousel" aria-label="MAIVIDA cutting tools" aria-roledescription="carousel" data-direction={direction}
    onFocusCapture={() => setPlaying(false)}>
    <div className="home-carousel-stage" aria-live={rotating ? "off" : "polite"}
      onPointerDown={event => {
        swiped.current = false;
        if (event.pointerType === "mouse" || !event.isPrimary) return;
        pointer.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
        setPlaying(false);
      }}
      onPointerCancel={() => { pointer.current = null; }}
      onPointerUp={event => {
        const start = pointer.current;
        pointer.current = null;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped.current = true; void select(active + (dx < 0 ? 1 : -1)); }
      }}
      onClickCapture={event => { if (swiped.current) { event.preventDefault(); event.stopPropagation(); swiped.current = false; } }}>
      {slides.map((slide, index) => <div key={slide.id} id={`home-slide-${slide.id}`} className="home-carousel-slide"
        data-active={index === active} data-departing={index === previous} data-animated={previous !== null}
        role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}: ${slide.label}`}
        aria-hidden={index !== active} inert={index !== active}>
        <div className="home-carousel-copy">
          <p className="home-carousel-eyebrow">{slide.eyebrow}</p>
          {index === 0 ? <h1 className="home-carousel-title">{slide.title}</h1> : <h2 className="home-carousel-title">{slide.title}</h2>}
          <p className="home-carousel-body">{slide.body}{slide.emphasis && <strong>{slide.emphasis}</strong>}</p>
          <div className={`home-carousel-actions${slide.secondary ? " home-carousel-actions-pair" : ""}`}>
            <Link href={slide.href} className={`home-carousel-cta${slide.secondary ? " home-carousel-cta-navy" : ""}`}>{slide.action}</Link>
            {slide.secondary && <Link href={slide.secondary} className="home-carousel-cta">{slide.secondaryAction}</Link>}
          </div>
          {slide.links.length > 0 && <nav className="home-carousel-links" aria-label={`${slide.label} shortcuts`}>{slide.links.map(([title, href]) => <Link key={title} href={href}>{title}</Link>)}</nav>}
        </div>
        <div className="home-carousel-media">{slide.image ? <picture>
          <source media="(max-width: 767px)" srcSet={slide.image.mobile} />
          <img src={slide.image.src} alt={slide.image.alt} width={slide.image.width} height={slide.image.height} loading="lazy" decoding="async" draggable={false} />
        </picture> : <HeroImage />}</div>
      </div>)}
    </div>
    <div className="home-carousel-controls" onKeyDown={handleKey}>
      <div className="home-carousel-pagination" role="group" aria-label="Choose a slide">
        {slides.map((slide, index) => <button key={slide.id} type="button" className="home-carousel-dot"
          aria-label={`Show slide ${index + 1}: ${slide.label}`} aria-controls={`home-slide-${slide.id}`}
          aria-pressed={index === active} onClick={() => { void select(index); }}><span className="home-carousel-track"><span className="home-carousel-fill" /></span></button>)}
      </div>
      <button type="button" className="home-carousel-toggle" aria-label={playing ? "Pause slideshow" : "Start slideshow"}
        onPointerDown={() => { toggleIntent.current = playing; }} onPointerCancel={() => { toggleIntent.current = null; }}
        onClick={() => { const intent = toggleIntent.current; toggleIntent.current = null; setPlaying(value => !(intent ?? value)); }}>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">{playing ? <path d="M6 5h4v14H6zm8 0h4v14h-4z" /> : <path d="m8 5.5 11 6.5L8 18.5z" />}</svg>
      </button>
    </div>
    <div className="home-carousel-side home-carousel-side-previous"><button type="button" aria-label="Previous slide" onClick={() => { void select(active - 1); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg></button></div>
    <div className="home-carousel-side home-carousel-side-next"><button type="button" aria-label="Next slide" onClick={() => { void select(active + 1); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg></button></div>
  </section>;
}

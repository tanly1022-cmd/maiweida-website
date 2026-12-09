"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "./ui";

export function HomeHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [isMuted, setMuted] = useState(true);
  useEffect(() => { setEnhanced(true); }, []);
  function toggleSound() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (!video.muted) void video.play().catch(() => {
      // A failed playback request must not leave an inaccurate audible label.
      video.muted = true;
      setMuted(true);
    });
  }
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
            <video ref={videoRef} src="/media/maivida-15s.mp4" poster="/media/maivida-15s-poster.jpg" autoPlay muted loop playsInline preload="metadata" width={1920} height={1080} className="block h-auto max-h-[38svh] w-full object-cover md:max-h-none" aria-label="Tool grinding, marking and packing at partner workshops in Zhuzhou">
              <a href="/media/maivida-15s.mp4">Watch the 15-second workshop video</a>
            </video>
            {enhanced && <button type="button" onClick={toggleSound} aria-label={isMuted ? "Unmute video" : "Mute video"} aria-pressed={!isMuted} className="absolute bottom-2 right-20 flex size-11 items-center justify-center rounded-full border border-line bg-white/90 text-steel md:right-2">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z" />{isMuted ? <path d="m16 9 6 6m0-6-6 6" /> : <><path d="M15 8a6 6 0 0 1 0 8" /><path d="M18 5a10 10 0 0 1 0 14" /></>}</svg>
            </button>}
          </div>
          <figcaption className="mx-auto mt-3 flex w-[90%] flex-wrap items-start justify-between gap-x-4 gap-y-1 text-[13px] leading-5 text-steel"><span>Inside our partner workshops in Zhuzhou.</span><a href="/media/maivida-15s.mp4" target="_blank" rel="noopener noreferrer" className="whitespace-nowrap underline underline-offset-4" aria-label="Enlarge workshop video (opens in a new tab)">Watch full screen ↗</a></figcaption>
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

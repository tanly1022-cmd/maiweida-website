"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { homeVideo, shouldAutoplayHomeVideo } from "@/lib/home-video";

export function HomeVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (!shouldAutoplayHomeVideo({
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      saveData: connection?.saveData,
      effectiveType: connection?.effectiveType,
    })) return;

    video.defaultMuted = true;
    video.muted = true;
    video.autoplay = true;
    // Autoplay may be blocked; native controls remain available without an error state.
    void video.play().catch(() => {});
    return () => { video.pause(); };
  }, []);

  return <figure className="min-w-0">
    {failed ? <Image src={homeVideo.poster} alt="Cutting tool preview from the MAIVIDA tooling video" width={homeVideo.width} height={homeVideo.height} unoptimized className="aspect-[160/83] w-full object-contain" /> : <video
      ref={videoRef}
      src={homeVideo.src}
      poster={homeVideo.poster}
      width={homeVideo.width}
      height={homeVideo.height}
      controls
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={homeVideo.label}
      aria-describedby="home-video-caption"
      onError={() => setFailed(true)}
      className="aspect-[160/83] w-full bg-black object-contain"
    >
      <Image src={homeVideo.poster} alt="Cutting tool preview from the MAIVIDA tooling video" width={homeVideo.width} height={homeVideo.height} unoptimized className="w-full object-contain" />
    </video>}
    <figcaption id="home-video-caption" className="mt-3 text-xs leading-6 text-muted">{failed ? "Video unavailable — showing the preview image." : "Tooling and partner-workshop footage. Use the player controls for sound."}</figcaption>
  </figure>;
}

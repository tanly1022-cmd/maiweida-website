export const homeVideo = {
  src: "/media/maivida-oem-odm.mp4",
  poster: "/media/maivida-oem-odm-poster.webp",
  width: 1280,
  height: 664,
  label: "MAIVIDA tooling and partner-workshop video",
} as const;

/** Leave playback to the visitor when motion or data-saving preferences require it. */
export function shouldAutoplayHomeVideo({
  reducedMotion, saveData = false, effectiveType,
}: { reducedMotion: boolean; saveData?: boolean; effectiveType?: string }): boolean {
  return !reducedMotion && !saveData && effectiveType !== "slow-2g" && effectiveType !== "2g";
}

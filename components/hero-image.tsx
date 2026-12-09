// Native responsive images are served directly by the static host.
export function HeroImage() {
  return <picture>
    <source media="(max-width: 767px)" srcSet="/images/home/precision-cutting-tools-mobile.webp" />
    <img
      src="/images/home/precision-cutting-tools.webp"
      alt="Representative cutting tool range with inserts, drills and milling tools"
      width={1200} height={675}
      loading="eager" fetchPriority="high" decoding="async" draggable={false}
    />
  </picture>;
}

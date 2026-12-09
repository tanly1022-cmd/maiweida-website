export const HERO_INTERVAL_MS = 5500;

export function carouselIndex(index: number, offset: number, count: number) {
  if (count < 1) return 0;
  return ((index + offset) % count + count) % count;
}

export function shouldRotate(playing: boolean, visible: boolean, inView: boolean) {
  return playing && visible && inView;
}

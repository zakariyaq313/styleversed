import { still } from '../motion.ts';

/** The same length and curve as `--fade`, so the backdrop and the figure change together. */
const FADE_MS = 280;

/**
 * Paints a figure on a canvas, fading from whatever is on it now. Both pictures are added together
 * in shares that make a whole, so cloth they have in common stays solid instead of dipping through
 * transparent halfway. Returns a function that stops the fade where it is.
 */
export function crossfade(
  canvas: HTMLCanvasElement,
  next: ImageBitmap,
  width: number,
  height: number,
  onDone: () => void,
): () => void {
  const context = canvas.getContext('2d');
  if (!context) return () => undefined;
  const paint = (picture: CanvasImageSource, share: number) => {
    context.globalAlpha = share;
    context.drawImage(picture, 0, 0, width, height);
  };
  // A canvas that changes size is drawn again for its new box, not for a new outfit.
  const resized = canvas.width !== width || canvas.height !== height;
  const first = !canvas.hasAttribute('data-painted');
  if (resized) {
    canvas.width = width;
    canvas.height = height;
  }
  context.imageSmoothingQuality = 'high';
  canvas.setAttribute('data-painted', '');

  if (still() || (resized && !first)) {
    context.globalCompositeOperation = 'copy';
    paint(next, 1);
    onDone();
    return () => undefined;
  }

  const last = document.createElement('canvas');
  last.width = width;
  last.height = height;
  last.getContext('2d')?.drawImage(canvas, 0, 0);
  let frame = 0;
  let start: number | null = null;
  const step = (now: number) => {
    start ??= now;
    const t = Math.min(1, (now - start) / FADE_MS);
    const share = t * t * (3 - 2 * t);
    context.globalCompositeOperation = 'copy';
    paint(next, share);
    if (t < 1) {
      context.globalCompositeOperation = 'lighter';
      paint(last, 1 - share);
      frame = requestAnimationFrame(step);
    } else onDone();
  };
  frame = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(frame);
  };
}

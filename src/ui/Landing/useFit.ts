import { useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Sizes a word to fill the box around it, up to `most` pixels: it writes the word's `font-size`
 * itself, before the browser paints, and again when the box, the font or a reader's own letter
 * spacing changes the widths.
 */
export function useFit<T extends HTMLElement>(
  text: string,
  most: (box: number) => number,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      const size = Number.parseFloat(getComputedStyle(el).fontSize);
      const wide = el.getBoundingClientRect().width;
      const room = box.clientWidth;
      if (!wide || !size || !room) return;
      const next = Math.floor(Math.min(most(room), (size * room) / wide) * 10) / 10;
      // The letters change shape a little with size, so it settles in a step or two.
      if (Math.abs(next - size) > 0.5) el.style.fontSize = `${String(next)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [text, most]);
  return ref;
}

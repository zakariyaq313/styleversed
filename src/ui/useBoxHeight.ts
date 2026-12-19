import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

/**
 * The height of an element's box, kept current as it resizes. For the figure, which is drawn at a
 * pixel height, in a stage whose height follows the window.
 */
export function useBoxHeight<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      setHeight(Math.floor(el.getBoundingClientRect().height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);
  return [ref, height];
}

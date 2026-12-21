import { useCallback, useRef, type PointerEvent } from 'react';

export type Swipe = 'left' | 'right' | 'up' | 'down';

/** How far a finger goes before it's a swipe and not an unsteady tap, in pixels. */
const FAR = 32;

/** Which way a finger has gone, or null while that isn't clear: too short, or slanted. */
export function swipeOf(dx: number, dy: number): Swipe | null {
  const [across, along] = [Math.abs(dx), Math.abs(dy)];
  if (Math.max(across, along) < FAR) return null;
  if (across > along * 1.5) return dx < 0 ? 'left' : 'right';
  if (along > across * 1.5) return dy < 0 ? 'up' : 'down';
  return null;
}

/** Whether the stylesheet leaves the browser nothing to do with one finger here. */
function isOurs(target: EventTarget | null, within: HTMLElement): boolean {
  let el = target instanceof Element ? target : null;
  while (el && within.contains(el)) {
    if (getComputedStyle(el).touchAction === 'pinch-zoom') return true;
    el = el.parentElement;
  }
  return false;
}

/**
 * Handlers, to spread on an element, that call `onSwipe` as soon as a finger has gone far enough,
 * once per touch. The element's `touch-action` decides which ways reach it: the browser keeps the
 * ones it scrolls by. A swipe is always a second way to do something, next to a button (SC 2.5.1).
 */
export function useSwipe(onSwipe: (way: Swipe) => void) {
  const from = useRef<{ id: number; x: number; y: number } | null>(null);
  const end = () => {
    from.current = null;
  };
  // The browser would take a flick for a scroll gathering speed, and the next tap, on an arrow say,
  // for a finger stopping it. So where a swipe is ours, the browser is kept from the first movement
  // on, which React's own touch handlers aren't allowed to do.
  const ref = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const keep = (event: TouchEvent) => {
      if (event.touches.length === 1 && event.cancelable && isOurs(event.target, el)) {
        event.preventDefault();
      }
    };
    el.addEventListener('touchmove', keep, { passive: false });
    return () => {
      el.removeEventListener('touchmove', keep);
    };
  }, []);
  return {
    ref,
    onPointerDown: ({ pointerId, pointerType, isPrimary, clientX, clientY }: PointerEvent) => {
      from.current =
        isPrimary && pointerType !== 'mouse' ? { id: pointerId, x: clientX, y: clientY } : null;
    },
    onPointerMove: ({ pointerId, clientX, clientY }: PointerEvent) => {
      const start = from.current;
      if (start?.id !== pointerId) return;
      const way = swipeOf(clientX - start.x, clientY - start.y);
      if (!way) return;
      end();
      onSwipe(way);
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
}

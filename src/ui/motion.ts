import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * What is moving, which styles/motion.css keys its rules on: a whole screen, a part of one opening
 * or closing, the sheet on a phone, or the page's light or dark mode.
 */
export type Move = 'screen' | 'panel' | 'sheet' | 'mode';

/**
 * Which way it moves. Going further in comes from the right and going back from the left, as the
 * arrows on the buttons point; what opens in place unfolds downwards and folds back up.
 */
export type Way = 'in' | 'out' | 'open' | 'close';

/** The visitor asked their device for less motion. */
export const still = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let latest = 0;

/** What a click can be meant for. A label passes it on to its own input. */
const CONTROLS = 'button, a, label, input';

/**
 * While a movement runs, the browser gives every click to the page itself, not to what's under the
 * pointer. So a click ends the movement and is then handed on, and none is lost. Not between
 * screens: there a second click was meant for the screen that's leaving.
 */
function passClicksOn(transition: ViewTransition): void {
  const onClick = (event: MouseEvent) => {
    if (event.target !== document.documentElement) return;
    const { clientX, clientY } = event;
    transition.skipTransition();
    void transition.finished.then(() => {
      const under = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>(CONTROLS);
      // A real press also takes the focus, which is all a press on a text field is for.
      under?.focus({ preventScroll: true });
      under?.click();
    });
  };
  document.addEventListener('click', onClick, true);
  void transition.finished.finally(() => {
    document.removeEventListener('click', onClick, true);
  });
}

/**
 * Makes a change to the page as one smooth movement: the browser pictures the page before and after
 * `update`, and moves from one to the other (the View Transitions API). `then` runs once the new
 * page is in place, for moving the focus.
 *
 * A new movement cuts the last one short, so quick taps never queue up behind an animation. (That is
 * why this isn't React's own `<ViewTransition>`, which waits for the running one to end.) Where the
 * browser can't, or the visitor wants less motion, the change is made at once.
 */
export function move(
  kind: Move,
  update: () => void,
  { way, then }: { way?: Way; then?: () => void } = {},
): void {
  const root = document.documentElement;
  // What opens inside a phone's sheet moves with the sheet.
  const as = kind === 'panel' && document.querySelector('[data-move="sheet"]') ? 'sheet' : kind;
  const top = () => document.querySelector('main')?.getBoundingClientRect().top ?? 0;
  const change = () => {
    const before = top();
    flushSync(update);
    then?.();
    // How far the page scrolled as the screen changed, for the picture of the old one to make up.
    if (kind === 'screen') root.style.setProperty('--left-at', `${String(before - top())}px`);
  };
  if (!('startViewTransition' in document) || still()) {
    change();
    return;
  }
  const id = ++latest;
  root.dataset['moving'] = as;
  if (way) root.dataset['way'] = way;
  else delete root.dataset['way'];
  const transition = document.startViewTransition(change);
  // Rejects when it's cut short or the page is hidden. The change itself is made either way.
  transition.ready.catch(() => undefined);
  if (kind !== 'screen') passClicksOn(transition);
  void transition.finished.finally(() => {
    if (id !== latest) return;
    delete root.dataset['moving'];
    delete root.dataset['way'];
    root.style.removeProperty('--left-at');
  });
}

/**
 * Whether `value` has changed since the component appeared, so that what is merely shown again
 * doesn't move as if it were new. Going from nothing to something doesn't count.
 */
export function useChanged(value: string | null | undefined): boolean {
  const [last, setLast] = useState({ value, changed: false });
  if (last.value === value) return last.changed;
  const changed = last.value != null;
  setLast({ value, changed });
  return changed;
}

/** How long something takes to leave: `--quick` in tokens.css. */
const LEAVE_MS = 150;

/**
 * Keeps showing what has just gone for as long as it takes to fade out. `value` is what should be
 * there now, or null.
 */
export function useLinger<T>(value: T | null): { shown: T | null; leaving: boolean } {
  const [shown, setShown] = useState(value);
  if (value !== null && value !== shown) setShown(value);
  const leaving = value === null && shown !== null;
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(
      () => {
        setShown(null);
      },
      still() ? 0 : LEAVE_MS,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [leaving]);
  return { shown: value ?? shown, leaving };
}

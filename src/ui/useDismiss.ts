import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Closes a popup when the pointer goes down outside `ref` or Escape is pressed inside it. Escape
 * goes no further than the document, so window-level key handlers don't also act on it. Popups
 * don't nest today; nested ones would need a stack, since every open popup listens on the
 * document and an Escape inside the inner one is also inside the outer.
 */
export function useDismiss(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onDismiss: (reason: 'outside' | 'escape') => void,
) {
  const dismiss = useRef(onDismiss);
  useLayoutEffect(() => {
    dismiss.current = onDismiss;
  });

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (ref.current && e.target instanceof Node && !ref.current.contains(e.target))
        dismiss.current('outside');
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !(e.target instanceof Node) || !ref.current?.contains(e.target))
        return;
      e.stopPropagation();
      dismiss.current('escape');
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, ref]);
}

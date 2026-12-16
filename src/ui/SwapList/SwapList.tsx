import { useEffect, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { cssColor, parseOklch } from '../../color/css.ts';
import type { SwapOption } from '../../state/results.ts';
import { blockGuard } from '../../theme/guard.ts';
import { Sheet } from '../Sheet/Sheet.tsx';
import { useDismiss } from '../useDismiss.ts';
import { useToken } from '../useToken.ts';
import styles from './SwapList.module.css';

export type SwapClose = 'pick' | 'outside' | 'escape' | 'close';

export interface SwapListProps {
  /** "Best 5 of 23 for the shoes": the heading and the list's name. */
  title: string;
  options: readonly SwapOption[];
  /** "Show all 23", or null once every option is listed. */
  allLabel: string | null;
  onShowAll: () => void;
  /** The last request for options failed: say so, and offer to try again. */
  failed?: boolean;
  onRetry?: () => void;
  onPick: (index: number) => void;
  onClose: (reason: SwapClose) => void;
  phone: boolean;
}

/**
 * A suggested piece's ranked options (CLAUDE.md §7.7, §8.4): a dropdown under the row on wide
 * screens, a bottom sheet on phones. A listbox of buttons with a roving tab stop: arrows move,
 * Enter or Space puts that option on stage, Escape closes. It opens on the option on stage.
 */
export function SwapList({
  title,
  options,
  allLabel,
  onShowAll,
  failed = false,
  onRetry,
  onPick,
  onClose,
  phone,
}: SwapListProps) {
  const popover = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const retry = useRef<HTMLButtonElement>(null);
  /** After Show all, focus goes to the first option it added, not back to the top. */
  const focusAt = useRef<number | null>(null);
  const ground = parseOklch(useToken(phone ? 'surface-raised' : 'surface'));
  const current = Math.max(
    0,
    options.findIndex((o) => o.selected),
  );

  useDismiss(popover, !phone, (reason) => {
    onClose(reason);
  });

  // Tabbing out of the dropdown closes it, as a menu does; a click elsewhere is useDismiss's.
  // It sits inside the row it opened from.
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const box = popover.current;
    if (!box) return;
    const onFocusOut = (e: FocusEvent) => {
      // Focus going back to the row's own button is that button's toggle, not a dismissal.
      const to = e.relatedTarget;
      if (to instanceof Node && !(box.parentElement ?? box).contains(to)) close.current('outside');
    };
    box.addEventListener('focusout', onFocusOut);
    return () => {
      box.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  useEffect(() => {
    (items.current[current] ?? retry.current)?.focus();
    // Only on opening: a longer list after Show all keeps focus where it went.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (focusAt.current === null) return;
    items.current[focusAt.current]?.focus();
    focusAt.current = null;
  }, [options.length]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = items.current.findIndex((b) => b === document.activeElement);
    if (at < 0) return;
    const last = options.length - 1;
    const to =
      e.key === 'ArrowDown'
        ? Math.min(at + 1, last)
        : e.key === 'ArrowUp'
          ? Math.max(at - 1, 0)
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : null;
    if (to === null) return;
    e.preventDefault();
    items.current[to]?.focus();
  };

  const list = (
    <>
      {options.length > 0 ? (
        <div
          role="listbox"
          aria-label={title}
          tabIndex={-1}
          className={styles.list}
          onKeyDown={onKey}
        >
          {options.map((o, i) => {
            const guard = o.color && ground ? blockGuard(o.color, ground) : null;
            const chip: CSSProperties | undefined = o.color
              ? { background: cssColor(o.color), ...(guard ? { '--guard': cssColor(guard) } : {}) }
              : undefined;
            return (
              <button
                key={o.key}
                ref={(el) => {
                  items.current[i] = el;
                }}
                type="button"
                role="option"
                aria-selected={o.selected}
                tabIndex={i === current ? 0 : -1}
                className={styles.option}
                onClick={() => {
                  onPick(i);
                }}
              >
                <span
                  className={styles.chip}
                  data-empty={o.color ? undefined : 'true'}
                  style={chip}
                  aria-hidden="true"
                />
                <span className={styles.text}>{o.text}</span>
                {o.state ? <span className={styles.state}>{o.state}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}
      {failed ? (
        <div className={styles.failed}>
          <p role="status">Couldn’t load these options.</p>
          <button ref={retry} type="button" className={styles.retry} onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : allLabel ? (
        <button
          type="button"
          className={styles.all}
          onClick={() => {
            focusAt.current = options.length;
            onShowAll();
          }}
        >
          {allLabel}
          <span aria-hidden="true">→</span>
        </button>
      ) : null}
    </>
  );

  if (phone) {
    return (
      <Sheet
        open
        title={title}
        closeLabel="Close"
        onClose={() => {
          onClose('close');
        }}
      >
        {list}
      </Sheet>
    );
  }

  return (
    <div ref={popover} className={styles.popover}>
      <span className={styles.caps} aria-hidden="true">
        {title}
      </span>
      {list}
    </div>
  );
}

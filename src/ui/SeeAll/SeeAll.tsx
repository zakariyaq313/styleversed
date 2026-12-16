import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import type { ContrastBand } from '../../engine/metrics.ts';
import type { ResolvedOutfit } from '../../engine/resolve.ts';
import { Icon } from '../icons/Icon.tsx';
import type { OwnColors } from '../OutfitView/figure.ts';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import styles from './SeeAll.module.css';

export interface SeeAllRow {
  rank: number;
  key: string;
  outfit: ResolvedOutfit;
  /** The strategy's name. */
  name: string;
  /** The pieces the app chose. */
  parts: string;
  /** "HIGH CONTRAST". */
  tag: string;
  onStage: boolean;
}

export interface SeeAllProps {
  open: boolean;
  onClose: () => void;
  /** "All 214 outfits". */
  title: string;
  /** "For your Optic White casual shirt at Dinner out." */
  forText: string;
  band: ContrastBand | null;
  onBand: (band: ContrastBand | null) => void;
  rows: readonly SeeAllRow[];
  own: OwnColors;
  /** "Showing 20 of 214". */
  shown: string;
  /** Another page is left. */
  more: boolean;
  onMore: () => void;
  /** The last page couldn't be loaded: say so, and offer to try again. */
  failed?: boolean;
  onRetry?: () => void;
  onPick: (row: SeeAllRow) => void;
  phone: boolean;
}

const FILTERS: readonly [ContrastBand | null, string][] = [
  [null, 'Any contrast'],
  ['soft', 'Soft'],
  ['balanced', 'Balanced'],
  ['high', 'High'],
];

/**
 * Every outfit that fits, best first (CLAUDE.md §7.6, §8.4), twenty at a time, filtered by
 * contrast. A native modal <dialog>: focus is trapped, the page behind is inert, Escape closes it
 * and focus returns to what opened it. Full screen on phones.
 */
export function SeeAll({
  open,
  onClose,
  title,
  forText,
  band,
  onBand,
  rows,
  own,
  shown,
  more,
  onMore,
  failed = false,
  onRetry,
  onPick,
  phone,
}: SeeAllProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const filterName = useId();
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      close.current();
    };
    const onClick = (e: MouseEvent) => {
      if (e.target === dialog) close.current();
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('click', onClick);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby={headingId}>
      {open ? (
        <div className={styles.panel}>
          <div className={styles.header}>
            <div className={styles.titleRow}>
              <span className={styles.heading}>
                <h2 id={headingId} className={styles.title}>
                  {title}
                </h2>
                {phone ? null : (
                  <span className={styles.for}>
                    {forText} Best first; every outfit that fits is in this list.
                  </span>
                )}
              </span>
              <button type="button" aria-label="Close" className={styles.close} onClick={onClose}>
                <Icon name="close" size={phone ? 14 : 15} weight={2} />
              </button>
            </div>
            <div role="radiogroup" aria-label="Contrast" className={styles.filters}>
              {FILTERS.map(([value, label]) => (
                <label key={label} className={styles.filter}>
                  <input
                    type="radio"
                    name={filterName}
                    className={styles.radio}
                    checked={band === value}
                    onChange={() => {
                      onBand(value);
                    }}
                  />
                  <span className={styles.chip}>{label}</span>
                </label>
              ))}
            </div>
          </div>
          <ol className={styles.rows}>
            {rows.map((row) => (
              <li key={row.key}>
                <button
                  type="button"
                  className={styles.row}
                  data-on={row.onStage}
                  aria-current={row.onStage ? 'true' : undefined}
                  onClick={() => {
                    onPick(row);
                  }}
                >
                  {phone ? null : (
                    <span className={styles.rank}>{String(row.rank + 1).padStart(2, '0')}</span>
                  )}
                  <span className={styles.mini}>
                    <OutfitView outfit={row.outfit} own={own} height={phone ? 58 : 64} decorative />
                  </span>
                  <span className={styles.words}>
                    <span className={styles.nameLine}>
                      {phone ? (
                        <span className={styles.rank}>{String(row.rank + 1).padStart(2, '0')}</span>
                      ) : null}
                      <span className={styles.name}>{row.name}</span>
                    </span>
                    <span className={styles.parts}>{row.parts}</span>
                    {phone ? <span className={styles.tag}>{row.tag}</span> : null}
                  </span>
                  {phone ? null : (
                    <>
                      <span className={styles.tag}>{row.tag}</span>
                      <span className={styles.state}>{row.onStage ? 'On stage' : ''}</span>
                    </>
                  )}
                </button>
              </li>
            ))}
          </ol>
          <div className={styles.footer}>
            <span className={styles.shown} role="status">
              {failed ? 'Couldn’t load these outfits.' : shown}
            </span>
            {failed ? (
              <button type="button" className={styles.moreButton} onClick={onRetry}>
                Try again
              </button>
            ) : more ? (
              <button type="button" className={styles.moreButton} onClick={onMore}>
                Show 20 more
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

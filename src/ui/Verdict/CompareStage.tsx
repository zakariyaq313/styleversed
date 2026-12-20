import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { resolve, type OutfitIds } from '../../engine/resolve.ts';
import { Icon } from '../icons/Icon.tsx';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import { Stamp } from '../parts/Stamp/Stamp.tsx';
import stage from '../Result/Stage.module.css';
import { useBoxHeight } from '../useBoxHeight.ts';
import styles from './CompareStage.module.css';

export interface CompareStageProps {
  outfit: OutfitIds;
  /** The figure in words. */
  label: string;
  stamp?: { text: string; warn: boolean } | null;
  /** The change to compare with: its name ("tobacco") and the two colours. */
  compare?: { outfit: OutfitIds; name: string; color: string; yours: string } | null;
}

/** The photos' own height: any taller and they blur. */
const TALLEST = 880;
const STEP: Record<string, number> = {
  ArrowRight: 5,
  ArrowUp: 5,
  ArrowLeft: -5,
  ArrowDown: -5,
  PageUp: 20,
  PageDown: -20,
  Home: -100,
  End: 100,
};

/**
 * The visitor's outfit, and a handle at its left edge that draws the suggested change across it
 * (canvas KV7, KV7b). The handle is a slider, so the arrow keys move it too.
 */
export function CompareStage({ outfit, label, stamp = null, compare = null }: CompareStageProps) {
  const [room, height] = useBoxHeight<HTMLDivElement>();
  const panel = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(0);
  const tall = Math.min(height, TALLEST);
  const at = compare ? shown : 0;

  const follow = (event: PointerEvent) => {
    const box = panel.current?.getBoundingClientRect();
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const percent = ((event.clientX - box.left) / box.width) * 100;
    setShown(Math.round(Math.min(100, Math.max(0, percent))));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    setShown((now) => Math.min(100, Math.max(0, now + step)));
  };

  return (
    <section ref={panel} className={stage.stage} aria-label="Your outfit on the figure">
      <div ref={room} className={stage.room}>
        {height > 0 ? (
          <OutfitView outfit={resolve(outfit)} label={label} height={tall} ground="stage" />
        ) : null}
      </div>
      {compare ? (
        <div className={styles.over} style={{ clipPath: `inset(0 ${String(100 - at)}% 0 0)` }}>
          <div className={stage.room}>
            {height > 0 ? (
              <OutfitView
                outfit={resolve(compare.outfit)}
                height={tall}
                ground="stage"
                decorative
              />
            ) : null}
          </div>
        </div>
      ) : null}
      {stamp && at === 0 ? (
        <span className={stage.stamp}>
          <Stamp size="small" tone={stamp.warn ? 'warn' : 'plain'}>
            {stamp.text}
          </Stamp>
        </span>
      ) : null}
      {compare ? (
        <>
          {at > 0 ? (
            <>
              <span className={styles.line} style={{ left: `${String(at)}%` }} />
              <span className={styles.tag} data-side="left">
                <span className={styles.dot} style={{ background: compare.color }} />
                Changed
              </span>
              <span className={styles.tag} data-side="right">
                <span className={styles.dot} style={{ background: compare.yours }} />
                Yours
              </span>
            </>
          ) : null}
          <div
            role="slider"
            tabIndex={0}
            aria-label={`Compare with ${compare.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={at}
            aria-valuetext={at === 0 ? 'Yours' : at === 100 ? 'Changed' : `${String(at)}% changed`}
            className={styles.handle}
            style={{ left: `clamp(50px, ${String(at)}%, 100% - 50px)` }}
            onKeyDown={onKeyDown}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={follow}
          >
            {at > 0 ? (
              <Icon name="chevron-right" size={14} weight={2.8} className={styles.back} />
            ) : null}
            {at === 0 ? (
              <span className={styles.dot} style={{ background: compare.color }} />
            ) : null}
            {at < 100 ? <Icon name="chevron-right" size={14} weight={2.8} /> : null}
          </div>
        </>
      ) : null}
    </section>
  );
}

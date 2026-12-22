import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { resolve, type OutfitIds } from '../../engine/resolve.ts';
import { Icon } from '../icons/Icon.tsx';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import { Stamp } from '../parts/Stamp/Stamp.tsx';
import stage from '../Result/Stage.module.css';
import { useLinger } from '../motion.ts';
import { useBoxHeight } from '../useBoxHeight.ts';
import { usePhone } from '../usePhone.ts';
import styles from './CompareStage.module.css';

export interface CompareStageProps {
  outfit: OutfitIds;
  /** The figure in words. */
  label: string;
  stamp?: { text: string; warn: boolean } | null;
  /** The change to compare with, and its name: "tobacco". */
  compare?: { outfit: OutfitIds; name: string } | null;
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

/** Where on the stage 0 and 100 are, in percent: beside the figure, so the handle never leaves the panel. */
const FROM = 10;
const TO = 90;
/** Open a little on arrival, past the figure's edge and its name, so it's plain what the handle does. */
const START = 27;
/** On a phone the figure is small on its panel, so the line starts down the middle of it (D81). */
const PHONE_START = 50;
const clamp = (n: number): number => Math.round(Math.min(100, Math.max(0, n)));

/**
 * The visitor's outfit, with the suggested change drawn over it up to a line that can be moved
 * (canvas KV7b). The line's handle is a slider, so the arrow keys move it too.
 */
export function CompareStage({ outfit, label, stamp = null, compare = null }: CompareStageProps) {
  const [room, height] = useBoxHeight<HTMLDivElement>();
  const panel = useRef<HTMLElement>(null);
  const start = usePhone() ? PHONE_START : START;
  const [at, setAt] = useState(start);
  /** While it's held, the line stays under the pointer; moved by a key, it glides. */
  const [held, setHeld] = useState(false);
  const stamped = useLinger(stamp);
  // Another comparison starts with the handle back where it begins.
  const subject = JSON.stringify([outfit, compare?.outfit]);
  const [compared, setCompared] = useState(subject);
  if (compared !== subject) {
    setCompared(subject);
    setAt(start);
  }
  const tall = Math.min(height, TALLEST);
  const line = FROM + (at * (TO - FROM)) / 100;

  const follow = (event: PointerEvent) => {
    const box = panel.current?.getBoundingClientRect();
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const percent = ((event.clientX - box.left) / box.width) * 100;
    setAt(clamp(((percent - FROM) / (TO - FROM)) * 100));
  };
  /** A click or a tap on the stage puts the line there, so dragging is never the only way (SC 2.5.7). */
  const jump = (event: MouseEvent) => {
    const box = panel.current?.getBoundingClientRect();
    if (!box || !compare) return;
    const percent = ((event.clientX - box.left) / box.width) * 100;
    setAt(clamp(((percent - FROM) / (TO - FROM)) * 100));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    setAt((now) => clamp(now + step));
  };

  return (
    // The handle is a slider for the keyboard; a click on the stage is a pointer's shortcut to it.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <section
      ref={panel}
      className={stage.stage}
      data-on-stage
      data-move="stage"
      data-shape="card"
      data-held={held || undefined}
      aria-label="Your outfit on the figure"
      onClick={compare ? jump : undefined}
    >
      <div ref={room} className={stage.room}>
        {height > 0 ? <OutfitView outfit={resolve(outfit)} label={label} height={tall} /> : null}
      </div>
      {compare ? (
        <div
          className={styles.over}
          data-enter="fade"
          style={{ clipPath: `inset(0 ${String(100 - line)}% 0 0)` }}
        >
          <div className={stage.room}>
            {height > 0 ? (
              <OutfitView outfit={resolve(compare.outfit)} height={tall} decorative />
            ) : null}
          </div>
        </div>
      ) : null}
      {compare ? (
        <>
          <div
            className={styles.side}
            data-enter="fade"
            style={{ left: 0, right: `${String(100 - line)}%` }}
          >
            <span className={styles.tag}>Suggested</span>
          </div>
          <div
            className={styles.side}
            data-enter="fade"
            data-yours
            style={{ left: `${String(line)}%`, right: 0 }}
          >
            <span className={styles.tag}>Yours</span>
          </div>
          <div className={styles.line} data-enter="fade" style={{ left: `${String(line)}%` }}>
            <div
              role="slider"
              tabIndex={0}
              aria-label={`Compare with ${compare.name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={at}
              aria-valuetext={
                at === 0 ? 'All yours' : at === 100 ? 'All suggested' : `${String(at)}% suggested`
              }
              className={styles.handle}
              onKeyDown={onKeyDown}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                setHeld(true);
              }}
              onPointerMove={follow}
              onLostPointerCapture={() => {
                setHeld(false);
              }}
            >
              <Icon name="chevron-right" size={14} weight={2.8} className={styles.back} />
              <Icon name="chevron-right" size={14} weight={2.8} />
            </div>
          </div>
        </>
      ) : null}
      {stamped.shown ? (
        <span
          key={stamped.shown.text}
          className={stage.stamp}
          data-enter="stamp"
          data-leave={stamped.leaving || undefined}
        >
          <Stamp size="small" tone={stamped.shown.warn ? 'warn' : 'plain'}>
            {stamped.shown.text}
          </Stamp>
        </span>
      ) : null}
    </section>
  );
}

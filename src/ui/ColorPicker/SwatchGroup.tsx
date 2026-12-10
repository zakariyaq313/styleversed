import { useRef, useState, type KeyboardEvent } from 'react';
import type { Oklch } from '../../color/convert.ts';
import { cssColor } from '../../color/css.ts';
import { COLOR_BY_ID, type ColorId } from '../../data/colors.ts';
import { blockGuard } from '../../theme/guard.ts';
import { Icon } from '../icons/Icon.tsx';
import styles from './ColorPicker.module.css';

const COLUMNS = 5;

export interface SwatchGroupProps {
  name: string;
  ids: readonly ColorId[];
  selected: ColorId | null;
  /** The picker's ground, for the guard outline on swatches too close to it. */
  ground: Oklch | null;
  onPick: (id: ColorId) => void;
}

/**
 * One group of swatches: a radio group with a single tab stop (roving tabindex). Arrows move by
 * one, or by a row; Enter, Space or a click chooses. Selection shows as a ring and a check badge,
 * never by colour alone, and every swatch is named.
 */
export function SwatchGroup({ name, ids, selected, ground, onPick }: SwatchGroupProps) {
  const [stop, setStop] = useState(() => Math.max(0, selected ? ids.indexOf(selected) : 0));
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const at = Math.min(stop, ids.length - 1);

  const move = (to: number) => {
    const next = Math.max(0, Math.min(ids.length - 1, to));
    setStop(next);
    tiles.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLUMNS, ArrowUp: -COLUMNS }[e.key];
    if (step !== undefined) {
      e.preventDefault();
      move(i + step);
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      move(e.key === 'Home' ? 0 : ids.length - 1);
    }
  };

  return (
    <div role="radiogroup" aria-label={name} className={styles.group}>
      <span className={styles.caps} aria-hidden="true">
        {name}
      </span>
      <div className={styles.grid}>
        {ids.map((id, i) => {
          const color = COLOR_BY_ID.get(id);
          if (!color) return null;
          const on = id === selected;
          const guard = ground ? blockGuard(color.oklch, ground) : null;
          return (
            <button
              key={id}
              ref={(el) => {
                tiles.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={color.name}
              tabIndex={i === at ? 0 : -1}
              className={styles.tile}
              onClick={() => {
                setStop(i);
                onPick(id);
              }}
              onKeyDown={(e) => {
                onKeyDown(e, i);
              }}
            >
              <span
                className={styles.swatch}
                data-on={on}
                style={{
                  background: cssColor(color.oklch),
                  ...(guard ? { '--guard': cssColor(guard) } : {}),
                }}
              >
                {on ? (
                  <span className={styles.badge} aria-hidden="true">
                    <Icon name="check" size={11} weight={3} />
                  </span>
                ) : null}
              </span>
              <span className={styles.tileName} data-on={on} aria-hidden="true">
                {color.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

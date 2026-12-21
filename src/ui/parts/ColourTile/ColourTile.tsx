import type { KeyboardEvent } from 'react';
import { Icon } from '../../icons/Icon.tsx';
import styles from './ColourTile.module.css';

export interface ColourTileProps {
  /** The colour's library name, shown under the swatch. */
  name: string;
  /** Any CSS colour: the swatch is drawn in it exactly. */
  color: string;
  selected: boolean;
  /** Roving tabindex: the grid gives 0 to one tile and -1 to the rest. */
  tabIndex?: 0 | -1;
  onSelect?: (() => void) | undefined;
  onKeyDown?: ((event: KeyboardEvent<HTMLButtonElement>) => void) | undefined;
}

/**
 * One colour in the picker's grid (canvas FD3, MC1): a swatch with its name under it. Chosen shows a
 * dark ring and a check badge and the name in bold, so it never rests on colour alone. Focus rings
 * the whole tile. Never unavailable: every colour the list shows can be chosen.
 */
export function ColourTile({
  name,
  color,
  selected,
  tabIndex = 0,
  onSelect,
  onKeyDown,
}: ColourTileProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      tabIndex={tabIndex}
      className={styles.tile}
      onClick={onSelect}
      onKeyDown={onKeyDown}
    >
      <span className={styles.swatch} style={{ background: color }}>
        {selected ? (
          <span className={styles.badge} data-enter="pop">
            <Icon name="check" size={10} weight={2.8} />
          </span>
        ) : null}
      </span>
      <span className={styles.name}>{name}</span>
    </button>
  );
}

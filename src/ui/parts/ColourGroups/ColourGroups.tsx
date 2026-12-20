import { useId, useRef, type KeyboardEvent } from 'react';
import { cssColor } from '../../../color/css.ts';
import { COLOR_BY_ID, type ColorId } from '../../../data/colors.ts';
import { ColourTile } from '../ColourTile/ColourTile.tsx';
import styles from './ColourGroups.module.css';

export interface ColourGroup {
  name: string;
  /** After the name, quieter: "yours might be". */
  aside?: string;
  ids: readonly ColorId[];
}

export interface ColourGroupsProps {
  groups: readonly ColourGroup[];
  value: string | null;
  onChoose: (colour: ColorId) => void;
  /** Where each group's name goes: beside its colours (canvas R7) or above them (MC1). */
  names?: 'beside' | 'above';
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** A garment's colours as one set of radio buttons, in named groups. */
export function ColourGroups({ groups, value, onChoose, names = 'beside' }: ColourGroupsProps) {
  const id = useId();
  const grid = useRef<HTMLDivElement>(null);
  const colours = groups.flatMap((group) => group.ids);
  const at = colours.findIndex((c) => c === value);
  // As native radios do: an arrow moves to the next colour and chooses it.
  const onKeyDown = (event: KeyboardEvent, from: number) => {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const to = (from + step + colours.length) % colours.length;
    const next = colours[to];
    if (next) onChoose(next);
    grid.current?.querySelectorAll<HTMLElement>('[role=radio]')[to]?.focus();
  };
  return (
    <div
      ref={grid}
      role="radiogroup"
      aria-label="Colour"
      className={styles.colours}
      data-names={names}
    >
      {groups.map((group, g) => (
        <div
          key={group.name}
          role="group"
          aria-labelledby={`${id}-${String(g)}`}
          className={styles.group}
        >
          <span id={`${id}-${String(g)}`} className={styles.label}>
            {group.name}
            {group.aside ? <span className={styles.aside}> · {group.aside}</span> : null}
          </span>
          <div className={styles.tiles}>
            {group.ids.map((colour) => {
              const i = colours.indexOf(colour);
              const { name = colour, oklch } = COLOR_BY_ID.get(colour) ?? {};
              return (
                <ColourTile
                  key={colour}
                  name={name}
                  color={oklch ? cssColor([...oklch]) : 'transparent'}
                  selected={i === at}
                  tabIndex={i === Math.max(at, 0) ? 0 : -1}
                  onSelect={() => {
                    onChoose(colour);
                  }}
                  onKeyDown={(event) => {
                    onKeyDown(event, i);
                  }}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

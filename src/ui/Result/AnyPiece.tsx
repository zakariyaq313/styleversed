import { useId, useRef, type KeyboardEvent } from 'react';
import { cssColor } from '../../color/css.ts';
import { COLOR_BY_ID, type ColorId } from '../../data/colors.ts';
import type { OutfitIds } from '../../engine/resolve.ts';
import type { SlotRead } from '../../engine/rules.ts';
import { garmentsFor, inColour, SLOT_NAME, withPiece } from '../../state/suggestion.ts';
import { Chip } from '../parts/Chip/Chip.tsx';
import { ColourTile } from '../parts/ColourTile/ColourTile.tsx';
import { Tell } from '../parts/Tell/Tell.tsx';
import styles from './AnyPiece.module.css';
import { Panel } from './Panel.tsx';

export interface AnyPieceProps {
  slot: SlotRead;
  outfit: OutfitIds;
  onPutOn: (outfit: OutfitIds) => void;
  onBack: () => void;
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * Any garment for a slot, in any colour it's sold in (canvas R7). A tap puts it on, whether or not
 * it goes with the rest; the words above say what we think of it.
 */
export function AnyPiece({ slot, outfit, onPutOn, onBack }: AnyPieceProps) {
  const id = useId();
  const grid = useRef<HTMLDivElement>(null);
  const garments = garmentsFor(slot);
  const now = outfit[slot] ?? null;
  const garment = garments.find((g) => g.id === now?.[0]);
  const groups = garment
    ? [
        { name: 'Usual', ids: garment.colors },
        { name: 'Less common', ids: garment.rareColors ?? [] },
      ].filter((group) => group.ids.length > 0)
    : [];
  const colours = groups.flatMap((group) => group.ids);
  const at = colours.findIndex((c) => c === now?.[1]);

  const choose = (colour: ColorId | undefined) => {
    if (garment && colour) onPutOn(withPiece(outfit, slot, [garment.id, colour]));
  };
  // As native radios do: an arrow moves to the next colour and chooses it.
  const onKeyDown = (event: KeyboardEvent, from: number) => {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const to = (from + step + colours.length) % colours.length;
    choose(colours[to]);
    grid.current?.querySelectorAll<HTMLElement>('[role=radio]')[to]?.focus();
  };

  return (
    <Panel title={`Any ${SLOT_NAME[slot].toLowerCase()}`} back="Back to our picks" onBack={onBack}>
      <div className={styles.garments} role="group" aria-label="Garment">
        {garments.map((g) => (
          <Chip
            key={g.id}
            pressed={g.id === garment?.id}
            onToggle={() => {
              if (g.id !== garment?.id) onPutOn(withPiece(outfit, slot, inColour(g, now)));
            }}
          >
            {g.name}
          </Chip>
        ))}
        {slot === 'layer' ? (
          <Chip
            pressed={!now}
            onToggle={() => {
              if (now) onPutOn(withPiece(outfit, slot, null));
            }}
          >
            No jacket
          </Chip>
        ) : null}
      </div>
      {garment?.tell ? <Tell name={garment.name} term={garment.term} tell={garment.tell} /> : null}
      {garment ? (
        <div ref={grid} role="radiogroup" aria-label="Colour" className={styles.colours}>
          {groups.map((group) => (
            <div
              key={group.name}
              role="group"
              aria-labelledby={`${id}-${group.name}`}
              className={styles.group}
            >
              <span id={`${id}-${group.name}`} className={styles.label}>
                {group.name}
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
                        choose(colour);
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
      ) : null}
    </Panel>
  );
}

import { useEffect, useRef, useState } from 'react';
import { GARMENT_PICKER, pickColours } from './pickColours.ts';
import type { PieceIds } from '../../engine/resolve.ts';
import type { SlotRead } from '../../engine/rules.ts';
import { inColour } from '../../state/suggestion.ts';
import { useChanged } from '../motion.ts';
import { Chip } from '../parts/Chip/Chip.tsx';
import { ColourGroups } from '../parts/ColourGroups/ColourGroups.tsx';
import { SearchField } from '../parts/SearchField/SearchField.tsx';
import { Tell } from '../parts/Tell/Tell.tsx';
import styles from './Picker.module.css';

export interface PickerProps {
  slot: SlotRead;
  piece: PieceIds | null;
  onPick: (piece: PieceIds) => void;
}

/**
 * Picks a piece the visitor owns (canvas MC1): the garment, then its colour from every colour in one
 * list, since theirs may be one the garment isn't usually sold in (D31, D53).
 */
export function Picker({ slot, piece, onPick }: PickerProps) {
  const garments = GARMENT_PICKER[slot];
  const garment = garments.find((g) => g.id === piece?.[0]);
  const changed = useChanged(garment?.id);
  const [query, setQuery] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const { groups, note } = garment ? pickColours(garment, query) : { groups: [], note: '' };

  // The chosen colour may be far down the list; it starts, and stays, in view.
  const chosen = piece?.join('.');
  useEffect(() => {
    const box = list.current;
    const tile = box?.querySelector<HTMLElement>('[aria-checked=true]');
    if (!box || !tile) return;
    const { top, bottom } = tile.getBoundingClientRect();
    const view = box.getBoundingClientRect();
    if (top < view.top || bottom > view.bottom - FADE) {
      box.scrollTop += top - view.top - (view.height - FADE - (bottom - top)) / 2;
    }
  }, [chosen, query]);

  return (
    <div className={styles.picker} data-slot={slot}>
      <div className={styles.garments} role="group" aria-label="Garment">
        {garments.map((g) => (
          <Chip
            key={g.id}
            pressed={g.id === garment?.id}
            onToggle={() => {
              if (g.id === garment?.id) return;
              setQuery('');
              onPick(inColour(g, piece));
            }}
          >
            {g.name}
          </Chip>
        ))}
      </div>
      {garment ? (
        <>
          {garment.tell ? (
            <div key={garment.id} data-enter={changed ? '' : undefined}>
              <Tell name={garment.name} term={garment.term} tell={garment.tell} />
            </div>
          ) : null}
          <div className={styles.search}>
            <SearchField
              label={`Search colours for ${garment.plural}`}
              placeholder="Search a colour, or a shop’s name for it"
              value={query}
              onChange={(typed) => {
                setQuery(typed);
                // Naming one colour chooses it (D33).
                const { named } = pickColours(garment, typed);
                if (named) onPick([garment.id, named]);
              }}
            />
            <p role="status" className={styles.note}>
              {note}
            </p>
          </div>
          <div className={styles.frame}>
            <div
              key={garment.id}
              ref={list}
              className={styles.list}
              data-enter={changed ? 'fade' : undefined}
            >
              <ColourGroups
                names="above"
                groups={groups}
                value={piece?.[1] ?? null}
                onChoose={(colour) => {
                  onPick([garment.id, colour]);
                }}
              />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

/** How much of the list's foot fades out (Picker.module.css). */
const FADE = 40;

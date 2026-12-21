import { useState } from 'react';
import {
  COLOUR_TABS,
  coloursIn,
  GARMENT_PICKER,
  pickColours,
  tabOf,
  type ColourTab,
} from './pickColours.ts';
import { COLOR_BY_ID, type ColorId } from '../../data/colors.ts';
import type { PieceIds } from '../../engine/resolve.ts';
import type { SlotRead } from '../../engine/rules.ts';
import { inColour } from '../../state/suggestion.ts';
import { useChanged } from '../motion.ts';
import { Chip } from '../parts/Chip/Chip.tsx';
import { Choices } from '../parts/Choices/Choices.tsx';
import { ColourGroups } from '../parts/ColourGroups/ColourGroups.tsx';
import { SearchField } from '../parts/SearchField/SearchField.tsx';
import { SwipeRow } from '../parts/SwipeRow/SwipeRow.tsx';
import { Tell } from '../parts/Tell/Tell.tsx';
import { usePhone } from '../usePhone.ts';
import styles from './Picker.module.css';

export interface PickerProps {
  slot: SlotRead;
  piece: PieceIds | null;
  onPick: (piece: PieceIds) => void;
}

const CHIPS = COLOUR_TABS.map(({ value, label, dots }) => ({
  value,
  label,
  ...(dots && { dots: dots.flatMap((id) => COLOR_BY_ID.get(id)?.hex ?? []) }),
}));

/**
 * Picks a piece the visitor owns: the garment, then its colour. The usual ones show first and every
 * other is under its family (D73), since theirs may be one the garment isn't usually sold in (D31).
 */
export function Picker({ slot, piece, onPick }: PickerProps) {
  const phone = usePhone();
  const garments = GARMENT_PICKER[slot];
  const garment = garments.find((g) => g.id === piece?.[0]);
  const changed = useChanged(garment?.id);
  const [query, setQuery] = useState('');
  /** The chip they pressed; until then, the one that holds the chosen colour. */
  const [opened, setOpened] = useState<ColourTab | null>(null);
  const colour = (piece?.[1] ?? null) as ColorId | null;
  const { found, note } = garment ? pickColours(garment, query) : { found: null, note: '' };
  const tab = opened ?? (garment ? tabOf(garment, colour) : 'usual');
  const name = COLOUR_TABS.find((t) => t.value === tab)?.label ?? '';

  return (
    <div className={styles.picker}>
      <SwipeRow label="Garment" chosen={garment?.id}>
        {garments.map((g) => (
          <Chip
            key={g.id}
            pressed={g.id === garment?.id}
            onToggle={() => {
              if (g.id === garment?.id) return;
              setQuery('');
              setOpened(null);
              onPick(inColour(g, piece));
            }}
          >
            {g.name}
          </Chip>
        ))}
      </SwipeRow>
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
              placeholder={phone ? 'Search a colour' : 'Search a colour, or a shop’s name for it'}
              value={query}
              onChange={(typed) => {
                setQuery(typed);
                // Naming one colour chooses it (D33).
                const { named } = pickColours(garment, typed);
                if (!named) return;
                setOpened(null);
                onPick([garment.id, named]);
              }}
            />
            <p role="status" className={styles.note}>
              {note}
            </p>
          </div>
          <Choices
            row
            label="Kind of colour"
            options={CHIPS}
            chosen={found ? [] : [tab]}
            onChoose={(value) => {
              setQuery('');
              setOpened(value);
            }}
          />
          <div className={styles.colours}>
            <ColourGroups
              names="hidden"
              groups={[{ name: found ? 'Found' : name, ids: found ?? coloursIn(garment, tab) }]}
              value={colour}
              onChoose={(id) => {
                // Browsing stays on its chip; after a search, the chip that holds the colour opens.
                setOpened(found ? null : tab);
                onPick([garment.id, id]);
              }}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}

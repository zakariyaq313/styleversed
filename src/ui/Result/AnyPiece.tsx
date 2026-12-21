import type { OutfitIds } from '../../engine/resolve.ts';
import type { SlotRead } from '../../engine/rules.ts';
import { garmentsFor, inColour, SLOT_NAME, withPiece } from '../../state/suggestion.ts';
import { useChanged } from '../motion.ts';
import { Chip } from '../parts/Chip/Chip.tsx';
import { ColourGroups } from '../parts/ColourGroups/ColourGroups.tsx';
import { SwipeRow } from '../parts/SwipeRow/SwipeRow.tsx';
import { Tell } from '../parts/Tell/Tell.tsx';
import styles from './AnyPiece.module.css';
import { Panel } from './Panel.tsx';

export interface AnyPieceProps {
  slot: SlotRead;
  outfit: OutfitIds;
  onPutOn: (outfit: OutfitIds) => void;
  onBack: () => void;
  /** Phones: back to the outfit. */
  onDone: () => void;
}

/**
 * Any garment for a slot, in any colour it's sold in (canvas R7). A tap puts it on, whether or not
 * it goes with the rest; the words above say what we think of it.
 */
export function AnyPiece({ slot, outfit, onPutOn, onBack, onDone }: AnyPieceProps) {
  const garments = garmentsFor(slot);
  const now = outfit[slot] ?? null;
  const garment = garments.find((g) => g.id === now?.[0]);
  const changed = useChanged(garment?.id);
  const groups = garment
    ? [
        { name: 'Usual', ids: garment.colors },
        { name: 'Less common', ids: garment.rareColors ?? [] },
      ].filter((group) => group.ids.length > 0)
    : [];

  return (
    <Panel
      title={`Any ${SLOT_NAME[slot].toLowerCase()}`}
      back="Back to our picks"
      onBack={onBack}
      onDone={onDone}
    >
      <SwipeRow label="Garment" chosen={garment?.id ?? 'none'}>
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
      </SwipeRow>
      {garment?.tell ? (
        <div key={garment.id} data-enter={changed ? '' : undefined}>
          <Tell name={garment.name} term={garment.term} tell={garment.tell} />
        </div>
      ) : null}
      {garment ? (
        <div
          key={`${garment.id}.colours`}
          className={styles.colours}
          data-enter={changed ? 'fade' : undefined}
        >
          <ColourGroups
            groups={groups}
            value={now?.[1] ?? null}
            onChoose={(colour) => {
              onPutOn(withPiece(outfit, slot, [garment.id, colour]));
            }}
          />
        </div>
      ) : null}
    </Panel>
  );
}

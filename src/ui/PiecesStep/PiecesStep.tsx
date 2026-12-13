import { useEffect, useRef } from 'react';
import type { Conflict } from '../../engine/conflicts.ts';
import type { ColorRef, PieceChoice, PieceSlot } from '../../state/answers.ts';
import { ConflictAlert } from '../ConflictAlert/ConflictAlert.tsx';
import { Icon } from '../icons/Icon.tsx';
import { PieceRow } from '../PieceRow/PieceRow.tsx';
import styles from './PiecesStep.module.css';

export interface PiecesStepProps {
  pieces: Partial<Record<PieceSlot, PieceChoice>>;
  /** The row whose colour picker opens when the step appears (Change on the results). */
  opening?: PieceSlot | null;
  /** The check path: every piece needs a garment and a colour. */
  need: boolean;
  /** The optional jacket row is showing. */
  jacket: boolean;
  /** The layer holds a suit, so the bottom row is its trousers. */
  suit: boolean;
  conflicts: readonly Conflict[];
  flagged: ReadonlySet<PieceSlot>;
  phone: boolean;
  onGarment: (slot: PieceSlot, garmentId: string | null) => void;
  onColor: (slot: PieceSlot, color: ColorRef | null) => void;
  onAddJacket: () => void;
  onRemoveJacket: () => void;
  onSplitSuit: () => void;
  onChangeEvent: () => void;
}

/** Step 3: the pieces you have (or are wearing), the optional jacket, and any conflicts. */
export function PiecesStep({
  pieces,
  opening = null,
  need,
  jacket,
  suit,
  conflicts,
  flagged,
  phone,
  onGarment,
  onColor,
  onAddJacket,
  onRemoveJacket,
  onSplitSuit,
  onChangeEvent,
}: PiecesStepProps) {
  const slots: PieceSlot[] = jacket
    ? ['top', 'bottom', 'footwear', 'layer']
    : ['top', 'bottom', 'footwear'];

  // Adding or removing the jacket, or splitting a suit, removes the button that was used, so
  // focus moves to where the work continues: the new row, the Add button, the bottom row.
  const rows = useRef<HTMLOListElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<PieceSlot | 'add' | null>(null);
  useEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    if (target === 'add') add.current?.focus();
    else
      rows.current
        ?.querySelector<HTMLElement>(`[data-slot="${target}"] [role="combobox"]`)
        ?.focus();
  }, [jacket, suit]);

  return (
    <div className={styles.step}>
      <ol ref={rows} aria-label="Your pieces" className={styles.rows}>
        {slots.map((slot) => (
          <PieceRow
            key={slot}
            slot={slot}
            choice={pieces[slot] ?? null}
            openOnMount={slot === opening}
            need={need}
            flagged={flagged.has(slot)}
            suitTrousers={
              slot === 'bottom' && suit ? { color: pieces.layer?.color ?? null } : undefined
            }
            suitWorn={slot === 'layer' && suit}
            phone={phone}
            onGarment={(id) => {
              onGarment(slot, id);
            }}
            onColor={(color) => {
              onColor(slot, color);
            }}
            onRemove={
              slot === 'layer'
                ? () => {
                    focusNext.current = 'add';
                    onRemoveJacket();
                  }
                : undefined
            }
            onSplit={() => {
              focusNext.current = 'bottom';
              onSplitSuit();
            }}
          />
        ))}
      </ol>
      {jacket ? null : (
        <button
          ref={add}
          type="button"
          className={styles.add}
          onClick={() => {
            focusNext.current = 'layer';
            onAddJacket();
          }}
        >
          <Icon name="plus" size={16} weight={2} />
          Add a jacket or coat
          <span className={styles.optional}>optional</span>
        </button>
      )}
      {conflicts.length > 0 ? (
        <ConflictAlert conflicts={conflicts} onChangeEvent={onChangeEvent} />
      ) : null}
    </div>
  );
}

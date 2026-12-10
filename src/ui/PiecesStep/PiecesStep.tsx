import type { Conflict } from '../../engine/conflicts.ts';
import type { ColorRef, PieceChoice, PieceSlot } from '../../state/answers.ts';
import { ConflictAlert } from '../ConflictAlert/ConflictAlert.tsx';
import { Icon } from '../icons/Icon.tsx';
import { PieceRow } from '../PieceRow/PieceRow.tsx';
import styles from './PiecesStep.module.css';

export interface PiecesStepProps {
  pieces: Partial<Record<PieceSlot, PieceChoice>>;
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

  return (
    <div className={styles.step}>
      <ol aria-label="Your pieces" className={styles.rows}>
        {slots.map((slot) => (
          <PieceRow
            key={slot}
            slot={slot}
            choice={pieces[slot] ?? null}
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
            onRemove={slot === 'layer' ? onRemoveJacket : undefined}
            onSplit={onSplitSuit}
          />
        ))}
      </ol>
      {jacket ? null : (
        <button type="button" className={styles.add} onClick={onAddJacket}>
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

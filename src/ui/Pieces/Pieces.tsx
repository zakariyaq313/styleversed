import { useRef, useState } from 'react';
import { cssColor } from '../../color/css.ts';
import type { PieceIds } from '../../engine/resolve.ts';
import type { SlotRead } from '../../engine/rules.ts';
import { mineLabel, mineRows, readiness, standIn, type Mine } from '../../state/pieces.ts';
import { Icon } from '../icons/Icon.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { LinkButton } from '../parts/LinkButton/LinkButton.tsx';
import { PieceList, PieceListItem, PieceRow } from '../parts/PieceRow/PieceRow.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { Steps } from '../parts/Steps/Steps.tsx';
import { Stage } from '../Result/Stage.tsx';
import type { ColorMode } from '../useColorMode.ts';
import { useOutfitTheme } from '../useOutfitTheme.ts';
import { Picker } from './Picker.tsx';
import styles from './Pieces.module.css';

export interface PiecesProps {
  pieces: Mine;
  steps: readonly string[];
  mode: ColorMode;
  onPiece: (slot: SlotRead, piece: PieceIds | null) => void;
  onBack: () => void;
  onNext: () => void;
}

const HINT = {
  none: 'Add at least one piece, and we’ll pick the rest.',
  ready: '',
  whole: 'That’s a whole outfit. Remove a piece and we’ll find one to go with the rest.',
};

/**
 * Complete my outfit's first question (canvas CP4, MC1): the pieces the visitor has, on the figure in
 * their colours with the rest in grey, and a row for each slot that opens to add, change or remove one.
 */
export function Pieces({ pieces, steps, mode, onPiece, onBack, onNext }: PiecesProps) {
  const [open, setOpen] = useState<SlotRead | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const outfit = standIn(pieces);
  useOutfitTheme(outfit, mode);
  const state = readiness(pieces);

  /** The button that opened or closed a row is gone, so focus goes to what took its place. */
  const show = (slot: SlotRead, next: boolean) => {
    setOpen(next ? slot : null);
    requestAnimationFrame(() => {
      card.current?.querySelector<HTMLElement>(`[data-slot='${slot}'] button`)?.focus();
    });
  };

  return (
    <main className={styles.pieces}>
      <Stage outfit={outfit} label={mineLabel(pieces)} />
      <section className={styles.words}>
        <Steps steps={steps} current={0} />
        <div className={styles.heading}>
          <RoundButton label="Back" direction="previous" tone="quiet" onClick={onBack} />
          <h1 tabIndex={-1} className={styles.title}>
            What have you got?
          </h1>
        </div>
        <div ref={card} className={styles.card} data-open={open ? true : undefined}>
          <PieceList label="Your pieces">
            {mineRows(pieces).map(({ slot, label, piece }) => (
              <PieceListItem key={slot}>
                <div data-slot={slot}>
                  {open === slot ? (
                    <div className={styles.open}>
                      <div className={styles.head}>
                        <button
                          type="button"
                          className={styles.close}
                          aria-expanded="true"
                          onClick={() => {
                            show(slot, false);
                          }}
                        >
                          {piece ? (
                            <span
                              className={styles.swatch}
                              style={{ background: cssColor(piece.color) }}
                            />
                          ) : (
                            <span className={styles.add}>
                              <Icon name="plus" size={18} weight={2} />
                            </span>
                          )}
                          <span className={styles.text}>
                            <span className={styles.sub}>{piece ? `${label} · yours` : label}</span>
                            <span className={styles.main}>
                              {piece ? piece.name : 'Which one is yours?'}
                            </span>
                          </span>
                        </button>
                        {piece ? (
                          <LinkButton
                            onClick={() => {
                              onPiece(slot, null);
                              show(slot, false);
                            }}
                          >
                            Remove
                          </LinkButton>
                        ) : null}
                        <LinkButton
                          onClick={() => {
                            show(slot, false);
                          }}
                        >
                          {piece ? 'Done' : 'Cancel'}
                        </LinkButton>
                      </div>
                      <Picker
                        slot={slot}
                        piece={piece?.ids ?? null}
                        onPick={(next) => {
                          onPiece(slot, next);
                        }}
                      />
                    </div>
                  ) : (
                    <PieceRow
                      slot={piece ? `${label} · yours` : label}
                      piece={piece ? { name: piece.name, color: cssColor(piece.color) } : undefined}
                      onOpen={() => {
                        show(slot, true);
                      }}
                    />
                  )}
                </div>
              </PieceListItem>
            ))}
          </PieceList>
        </div>
        <div className={styles.next}>
          <p role="status" className={styles.hint}>
            {HINT[state]}
          </p>
          <Button iconEnd="arrow-right" unavailable={state !== 'ready'} onClick={onNext}>
            Next: where you’re going
          </Button>
        </div>
      </section>
    </main>
  );
}

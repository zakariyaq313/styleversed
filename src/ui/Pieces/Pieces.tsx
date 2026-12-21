import { useRef, useState } from 'react';
import { cssColor } from '../../color/css.ts';
import type { PieceIds } from '../../engine/resolve.ts';
import type { SlotRead } from '../../engine/rules.ts';
import {
  dressed,
  mineLabel,
  mineRows,
  readiness,
  standIn,
  stillToAdd,
  type Mine,
} from '../../state/pieces.ts';
import { Icon } from '../icons/Icon.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { ChangingText } from '../parts/ChangingText/ChangingText.tsx';
import { LinkButton } from '../parts/LinkButton/LinkButton.tsx';
import { PieceList, PieceListItem, PieceRow } from '../parts/PieceRow/PieceRow.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { Steps } from '../parts/Steps/Steps.tsx';
import { Stage } from '../Result/Stage.tsx';
import type { ColorMode } from '../useColorMode.ts';
import { move } from '../motion.ts';
import { useOutfitTheme } from '../useOutfitTheme.ts';
import { usePhone } from '../usePhone.ts';
import { PhonePieces } from './PhonePieces.tsx';
import { Picker } from './Picker.tsx';
import styles from './Pieces.module.css';

export interface PiecesProps {
  /** Complete asks for what you have; Check for everything you have on (canvas KP). */
  tool: 'complete' | 'check';
  pieces: Mine;
  /** The row open on arrival: "Change them", from a verdict. */
  start?: SlotRead | null;
  steps: readonly string[];
  mode: ColorMode;
  onPiece: (slot: SlotRead, piece: PieceIds | null) => void;
  onBack: () => void;
  onNext: () => void;
  /** Checks a whole outfit, when Complete has nothing left to pick. */
  onCheck?: () => void;
}

export const HINT = {
  none: 'Add at least one piece, and we’ll pick the rest.',
  ready: '',
  whole: 'That’s a whole outfit, so there’s nothing left to pick.',
};

/** The first question of both tools: canvas CP4, and the phone's own (D81). */
export const Pieces = (props: PiecesProps) =>
  usePhone() ? <PhonePieces {...props} /> : <WidePieces {...props} />;

/**
 * The first question of both tools (canvas CP4, KP, MC1): the visitor's pieces, on the figure in their
 * colours with the rest in grey, and a row for each slot that opens to add, change or remove one.
 */
function WidePieces({
  tool,
  pieces,
  start = null,
  steps,
  mode,
  onPiece,
  onBack,
  onNext,
  onCheck,
}: PiecesProps) {
  const [open, setOpen] = useState<SlotRead | null>(start);
  /** The row that last opened or closed: the one that unfolds. */
  const [folding, setFolding] = useState<SlotRead | null>(start);
  const check = tool === 'check';
  const card = useRef<HTMLDivElement>(null);
  const outfit = standIn(pieces);
  useOutfitTheme(outfit, mode);
  const state = readiness(pieces);
  const ready = check ? dressed(pieces) : state === 'ready';
  const named = (label: string) => (check ? label : `${label} · yours`);

  /** The button that opened or closed a row is gone, so focus goes to what took its place. */
  const show = (slot: SlotRead, next: boolean, also?: () => void) => {
    move(
      'panel',
      () => {
        also?.();
        setOpen(next ? slot : null);
        setFolding(slot);
      },
      {
        way: next ? 'open' : 'close',
        then: () => {
          card.current?.querySelector<HTMLElement>(`[data-slot='${slot}'] button`)?.focus();
        },
      },
    );
  };

  return (
    <main className={styles.pieces}>
      <Stage outfit={outfit} label={mineLabel(pieces, tool)} />
      <section className={styles.words} data-moves>
        <Steps steps={steps} current={0} />
        <div className={styles.heading}>
          <RoundButton label="Back" direction="previous" tone="quiet" onClick={onBack} />
          <h1 tabIndex={-1} className={styles.title}>
            {check ? 'What are you wearing?' : 'What have you got?'}
          </h1>
        </div>
        <div
          ref={card}
          data-move="card"
          className={styles.card}
          data-open={open ? true : undefined}
        >
          <PieceList label="Your pieces">
            {mineRows(pieces).map(({ slot, label, piece }) => (
              <PieceListItem key={slot} move={slot === folding ? 'fold' : 'part'}>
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
                            <span className={styles.sub}>{piece ? named(label) : label}</span>
                            <ChangingText
                              className={styles.main}
                              text={piece ? piece.name : 'Which one is yours?'}
                            />
                          </span>
                        </button>
                        {piece ? (
                          <LinkButton
                            onClick={() => {
                              show(slot, false, () => {
                                onPiece(slot, null);
                              });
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
                          // The first garment brings its colours, and the row grows to hold them.
                          if (piece) onPiece(slot, next);
                          else {
                            move(
                              'panel',
                              () => {
                                onPiece(slot, next);
                              },
                              { way: 'open' },
                            );
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <PieceRow
                      slot={piece ? named(label) : label}
                      empty={check ? (slot === 'layer' ? 'Optional' : 'Not added yet') : undefined}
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
            {check ? stillToAdd(pieces) : HINT[state]}
          </p>
          {!check && state === 'whole' && onCheck ? (
            <Button iconEnd="arrow-right" onClick={onCheck}>
              Check it instead
            </Button>
          ) : (
            <Button iconEnd="arrow-right" unavailable={!ready} onClick={onNext}>
              Next: where you’re going
            </Button>
          )}
        </div>
      </section>
    </main>
  );
}

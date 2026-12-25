import { useRef, useState } from 'react';
import { cssColor } from '../../color/css.ts';
import type { SlotRead } from '../../engine/rules.ts';
import {
  dressed,
  mineLabel,
  mineRows,
  readiness,
  standIn,
  stillToAdd,
  type MineRow,
} from '../../state/pieces.ts';
import { Icon } from '../icons/Icon.tsx';
import { move } from '../motion.ts';
import { Button } from '../parts/Button/Button.tsx';
import { Dock } from '../parts/Dock/Dock.tsx';
import { LinkButton } from '../parts/LinkButton/LinkButton.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { Sheet, SheetHead } from '../parts/Sheet/Sheet.tsx';
import { Steps } from '../parts/Steps/Steps.tsx';
import { Stage } from '../Result/Stage.tsx';
import { useOutfitTheme } from '../useOutfitTheme.ts';
import { HINT, type PiecesProps } from './Pieces.tsx';
import { Picker } from './Picker.tsx';
import styles from './PhonePieces.module.css';

/**
 * The visitor's pieces on a phone (D81): the figure with a tag for each piece beside it, so nothing
 * scrolls. A tag opens a sheet to choose from, and the figure stays in view above it.
 */
export function PhonePieces({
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
  const main = useRef<HTMLElement>(null);
  const outfit = standIn(pieces);
  useOutfitTheme(outfit, mode);
  const check = tool === 'check';
  const state = readiness(pieces);
  const ready = check ? dressed(pieces) : state === 'ready';
  const rows = mineRows(pieces);
  const opened = rows.find((row) => row.slot === open);
  const title = check ? 'What are you wearing?' : 'What have you got?';
  const hint = check ? stillToAdd(pieces) : HINT[state];

  /** The tag or the sheet that was pressed is gone, so focus goes to what took its place. */
  const show = (next: SlotRead | null, also?: () => void) => {
    move(
      'sheet',
      () => {
        also?.();
        setOpen(next);
      },
      {
        way: next ? 'open' : 'close',
        then: () => {
          const to = next ? '[data-panel-title]' : `[data-slot='${String(open)}'] button`;
          main.current?.querySelector<HTMLElement>(to)?.focus({ preventScroll: true });
        },
      },
    );
  };
  const close = () => {
    show(null);
  };

  return (
    <main ref={main} className={styles.pieces} data-open={opened ? true : undefined}>
      {opened ? (
        <h1 tabIndex={-1} className="visually-hidden">
          {title}
        </h1>
      ) : (
        <div className={styles.question}>
          <Steps steps={steps} current={0} />
          <div className={styles.heading}>
            <RoundButton label="Back" direction="previous" tone="quiet" onClick={onBack} />
            <h1 tabIndex={-1} className={styles.title}>
              {title}
            </h1>
          </div>
        </div>
      )}
      <Stage
        outfit={outfit}
        label={mineLabel(pieces, tool)}
        shape={opened ? 'short' : 'aside'}
        piece={opened?.slot}
      >
        {opened ? null : (
          <ul className={styles.tags} aria-label="Your pieces">
            {rows.map((row) => (
              <li key={row.slot} data-slot={row.slot}>
                <Tag
                  row={row}
                  yours={!check}
                  empty={
                    check
                      ? row.slot === 'layer'
                        ? 'Optional'
                        : 'Not added yet'
                      : 'We’ll pick this'
                  }
                  onOpen={() => {
                    show(row.slot);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </Stage>
      {opened ? (
        <Sheet raised onRaise={close} handle="Close">
          <SheetHead title={opened.label} done={opened.piece ? 'Done' : 'Cancel'} onDone={close}>
            {opened.piece ? (
              <LinkButton
                onClick={() => {
                  show(null, () => {
                    onPiece(opened.slot, null);
                  });
                }}
              >
                Remove
              </LinkButton>
            ) : null}
          </SheetHead>
          <Picker
            slot={opened.slot}
            piece={opened.piece?.ids ?? null}
            onPick={(next) => {
              // The first garment brings its colours, and the sheet grows to hold them.
              if (opened.piece) onPiece(opened.slot, next);
              else {
                move(
                  'sheet',
                  () => {
                    onPiece(opened.slot, next);
                  },
                  { way: 'open' },
                );
              }
            }}
          />
        </Sheet>
      ) : (
        <Dock>
          <p role="status" className={styles.hint}>
            {hint}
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
        </Dock>
      )}
    </main>
  );
}

/** One slot, beside the part of the figure it's about. */
function Tag({
  row: { label, piece },
  yours,
  empty,
  onOpen,
}: {
  row: MineRow;
  yours: boolean;
  empty: string;
  onOpen: () => void;
}) {
  if (!piece) {
    return (
      <button type="button" className={styles.tag} data-empty onClick={onOpen}>
        <span className={styles.add}>
          <Icon name="plus" size={16} weight={2} />
        </span>
        <span>
          <b>{label}</b> <small>{empty}</small>
        </span>
      </button>
    );
  }
  return (
    <button type="button" className={styles.tag} onClick={onOpen}>
      <span className={styles.swatch} style={{ background: cssColor(piece.color) }} />
      <span>
        <small>{yours ? `${label} · yours` : label}</small> <b>{piece.name}</b>
      </span>
      <Icon name="chevron-right" size={14} weight={2.4} />
    </button>
  );
}

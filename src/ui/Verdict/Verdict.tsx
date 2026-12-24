import { useEffect, useId, useRef, useState } from 'react';
import type { Oklch } from '../../color/convert.ts';
import { cssColor } from '../../color/css.ts';
import { STAMP_WORDS } from '../../data/wording.ts';
import type { Fix } from '../../engine/check.ts';
import type { EngineClient } from '../../engine/client.ts';
import { resolve, type OutfitIds } from '../../engine/resolve.ts';
import { capital, pieceName, type EvalContext, type SlotRead } from '../../engine/rules.ts';
import type { Flow } from '../../state/flow.ts';
import { isMine, mineLabel, type Mine } from '../../state/pieces.ts';
import { reasonParts, summaryText } from '../../state/suggestion.ts';
import {
  changeName,
  oddsView,
  verdictView,
  wearing,
  type VerdictRow,
} from '../../state/verdict.ts';
import { Icon } from '../icons/Icon.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { Elsewhere } from '../parts/Elsewhere/Elsewhere.tsx';
import { PieceFlag } from '../parts/PieceFlag/PieceFlag.tsx';
import { PieceList, PieceListItem, PieceRow } from '../parts/PieceRow/PieceRow.tsx';
import { Reveal } from '../parts/Reveal/Reveal.tsx';
import { Summary } from '../parts/Summary/Summary.tsx';
import { Toast } from '../parts/Toast/Toast.tsx';
import type { ColorMode } from '../useColorMode.ts';
import { useLinger } from '../motion.ts';
import { useOutfitTheme } from '../useOutfitTheme.ts';
import { usePhone } from '../usePhone.ts';
import { CompareStage } from './CompareStage.tsx';
import { useVerdict } from './useVerdict.ts';
import styles from './Verdict.module.css';

export interface VerdictProps {
  client: EngineClient;
  flow: Flow;
  outfit: OutfitIds;
  ctx: EvalContext;
  mode: ColorMode;
  /** A fix put on, or undone. */
  onWear: (pieces: Mine) => void;
  /** "Change them": back to the pieces, with this one open. */
  onPiece: (slot: SlotRead | null) => void;
  /** Another event, in place. */
  onEvent: (event: string) => void;
  /** Change: back to Where. */
  onChange: () => void;
  /** The engine didn't answer: get a new one if it has stopped. */
  onRetry: () => void;
}

/**
 * Check my outfit's answer (canvas KV7): whether what the visitor has on works, what each point is
 * about, and the smallest change that settles it, which can be compared, put on and undone. On phones
 * the verdict comes before the figure, and the piece to change before the others (D81).
 */
export function Verdict({
  client,
  flow,
  outfit,
  ctx,
  mode,
  onWear,
  onPiece,
  onEvent,
  onChange,
  onRetry,
}: VerdictProps) {
  const { judged, stale, failed, again } = useVerdict(client, outfit, ctx);
  /** What the visitor came with: a change of ours isn't theirs. */
  const [given] = useState(flow.pieces);
  /** What was on before the last fix, and what the fix did. */
  const [before, setBefore] = useState<{ pieces: Mine; did: string } | null>(null);
  const [toast, setToast] = useState(false);
  const note = useLinger(toast && before ? before : null);
  const heading = useRef<HTMLHeadingElement>(null);
  const phone = usePhone();
  useOutfitTheme(resolve(outfit), mode);

  // The button that put a fix on goes with it, so the focus moves to the new verdict once it's in.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
    moved.current = false;
  }, [judged]);

  // While the next verdict is on its way, everything still speaks of this one's event.
  const event = judged ? (judged.ctx.event ?? null) : flow.event;
  const summary = <Summary text={summaryText({ ...flow, event })} onChange={onChange} />;
  if (failed || !judged) {
    const waiting = <CompareStage outfit={outfit} label={mineLabel(flow.pieces, 'check')} />;
    return (
      <main className={styles.verdict} aria-busy={!failed}>
        {phone ? null : waiting}
        <section className={styles.words}>
          {summary}
          {phone && !failed ? waiting : null}
          <h1 tabIndex={-1} className={failed ? styles.title : 'visually-hidden'}>
            {failed ? 'That didn’t work.' : 'Checking your outfit'}
          </h1>
          {failed ? (
            <>
              <p role="alert" className={styles.lead}>
                Your outfit couldn’t be checked.
              </p>
              <Button
                onClick={() => {
                  onRetry();
                  again();
                }}
              >
                Try again
              </Button>
            </>
          ) : null}
        </section>
      </main>
    );
  }

  const { ids, verdict, odds, worn } = judged;
  const { title, stamp, rows, whole, lead, compare, all, events } = odds
    ? oddsView(ids, event ?? '', verdict, odds)
    : verdictView(ids, verdict);
  const works = title === null;
  const reason = reasonParts(worn, event);
  const now = resolve(ids);
  const putOn = (fix: Fix) => {
    // A second press before the new verdict is in would lose what Undo goes back to.
    if (stale) return;
    const after = resolve(fix.outfit);
    const [on, more] = fix.changes.map(({ slot }) => after[slot]);
    setBefore({
      pieces: flow.pieces,
      did:
        on && !more
          ? `${capital(pieceName(on, { plural: on.slot === 'footwear' }))} on.`
          : 'Changes made.',
    });
    setToast(true);
    moved.current = true;
    onWear(wearing(fix.outfit));
  };

  const figure = (
    <CompareStage
      outfit={ids}
      label={mineLabel(flow.pieces, 'check')}
      stamp={
        works
          ? worn.tags.stamp
            ? { text: STAMP_WORDS[worn.tags.stamp], warn: false }
            : null
          : phone
            ? null // The verdict is right above it.
            : { text: stamp ?? '', warn: true }
      }
      compare={compare && { outfit: compare.outfit, name: changeName(ids, compare) }}
    />
  );
  const together =
    whole.length > 0 ? (
      <PieceListItem move="part">
        <PieceRow
          slot="Together"
          piece={{ name: 'The whole outfit', color: wheel(rows.map((row) => row.color)) }}
        />
        <PieceFlag notes={whole.map((issue) => issue.note)} />
      </PieceListItem>
    ) : null;
  const pieceRow = (row: VerdictRow) => {
    const yours = isMine(given, row.slot, ids);
    const flagged = row.notes.length > 0;
    return (
      <PieceListItem key={row.slot} move="part">
        <PieceRow
          slot={row.color && yours ? `${row.label} · yours` : row.label}
          piece={{ name: row.name, color: row.color && cssColor(row.color) }}
          onOpen={
            phone && !flagged
              ? () => {
                  onPiece(row.slot);
                }
              : undefined
          }
        />
        {flagged ? (
          <PieceFlag notes={row.notes} inline={!!odds && row.offers.length === 0}>
            {row.offers.map(({ fix, label, color }) => (
              <Button
                key={label}
                onClick={() => {
                  putOn(fix);
                }}
              >
                {color ? (
                  <span className={styles.dot} style={{ background: cssColor(color) }} />
                ) : null}
                {label}
              </Button>
            ))}
            <Button
              variant="quiet"
              onClick={() => {
                onPiece(row.slot);
              }}
            >
              {!row.color
                ? 'Add one'
                : row.slot === 'footwear' || now[row.slot]?.garment.name.endsWith('s')
                  ? 'Change them'
                  : 'Change it'}
            </Button>
          </PieceFlag>
        ) : null}
      </PieceListItem>
    );
  };
  const toChange = rows.filter((row) => row.notes.length > 0);

  return (
    <main className={styles.verdict}>
      {phone ? null : figure}
      <section className={styles.words} data-moves>
        {summary}
        <h1 ref={heading} tabIndex={-1} data-move="swap" className={styles.title}>
          {title ?? 'This works.'}
        </h1>
        {works ? (
          <p data-move="swap" className={styles.lead}>
            <b>{reason.lead}</b> {reason.rest}
          </p>
        ) : (
          <p data-move="swap" className={styles.lead}>
            {lead}
          </p>
        )}
        {phone ? figure : null}
        <div className={styles.card} data-move="card">
          <PieceList label="Your outfit">
            {phone ? toChange.map(pieceRow) : null}
            {together}
            {(phone ? rows.filter((row) => row.notes.length === 0) : rows).map(pieceRow)}
          </PieceList>
        </div>
        {all ? (
          <Button
            onClick={() => {
              putOn(all.fix);
            }}
          >
            {all.label}
          </Button>
        ) : null}
        {!works && !compare ? (
          <Button
            onClick={() => {
              onPiece(null);
            }}
          >
            Change your outfit
          </Button>
        ) : null}
        <Elsewhere
          events={events}
          onEvent={(id) => {
            if (stale) return;
            setToast(false);
            moved.current = true;
            onEvent(id);
          }}
        />
        {odds ? null : (
          <Why label={works ? 'Why this works' : 'Why the rest works'} notes={worn.notes} />
        )}
      </section>
      {note.shown ? (
        <div
          className={styles.toast}
          data-enter
          data-move="toast"
          data-leave={note.leaving || undefined}
          inert={note.leaving}
        >
          <Toast
            onUndo={() => {
              setToast(false);
              setBefore(null);
              moved.current = true;
              if (before) onWear(before.pieces);
            }}
            onDismiss={() => {
              setToast(false);
              heading.current?.focus({ preventScroll: true });
            }}
          >
            {note.shown.did}
          </Toast>
        </div>
      ) : null}
    </main>
  );
}

/** Every piece's colour in one disc, outside in, for what is said of them together. */
function wheel(colours: readonly (Oklch | null)[]): string {
  const worn = colours.filter((c) => c !== null).map(cssColor);
  const share = 100 / worn.length;
  const slices = worn.map((c, i) => `${c} ${String(i * share)}% ${String((i + 1) * share)}%`);
  return `conic-gradient(${slices.join(', ')})`;
}

function Why({ label, notes }: { label: string; notes: readonly string[] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  if (notes.length === 0) return null;
  return (
    <div>
      <button
        type="button"
        className={styles.why}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen((now) => !now);
        }}
      >
        {label}
        <Icon name="chevron" size={16} weight={2.4} />
      </button>
      <Reveal id={id} open={open}>
        <ul className={`${styles.reasons} ${styles.whyNotes}`}>
          {notes.map((note) => (
            <li key={note} className={styles.reason}>
              <Icon name="check" size={14} weight={2.8} />
              {note}
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}

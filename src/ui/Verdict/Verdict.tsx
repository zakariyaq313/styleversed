import { useEffect, useId, useRef, useState } from 'react';
import { cssColor } from '../../color/css.ts';
import type { Fix } from '../../engine/check.ts';
import type { EngineClient } from '../../engine/client.ts';
import { resolve, type OutfitIds } from '../../engine/resolve.ts';
import type { EvalContext, SlotRead } from '../../engine/rules.ts';
import type { Flow } from '../../state/flow.ts';
import { isMine, mineLabel, type Mine } from '../../state/pieces.ts';
import { objectionTitle, reasonParts, summaryText } from '../../state/suggestion.ts';
import { changeName, verdictView, withFix } from '../../state/verdict.ts';
import { Icon } from '../icons/Icon.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { PieceList, PieceListItem, PieceRow } from '../parts/PieceRow/PieceRow.tsx';
import { Summary } from '../parts/Summary/Summary.tsx';
import { Toast } from '../parts/Toast/Toast.tsx';
import type { ColorMode } from '../useColorMode.ts';
import { useOutfitTheme } from '../useOutfitTheme.ts';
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
  /** Change: back to Where. */
  onChange: () => void;
  /** The engine didn't answer: get a new one if it has stopped. */
  onRetry: () => void;
}

/**
 * Check my outfit's answer (canvas KV7): whether what the visitor has on works, what each point is
 * about, and the smallest change that settles it, which can be compared, put on and undone.
 */
export function Verdict({
  client,
  flow,
  outfit,
  ctx,
  mode,
  onWear,
  onPiece,
  onChange,
  onRetry,
}: VerdictProps) {
  const { judged, stale, failed, again } = useVerdict(client, outfit, ctx);
  /** What the visitor came with: a change of ours isn't theirs. */
  const [given] = useState(flow.pieces);
  /** What was on before the last fix, and what the fix did. */
  const [before, setBefore] = useState<{ pieces: Mine; did: string } | null>(null);
  const [toast, setToast] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useOutfitTheme(resolve(outfit), mode);

  // The button that put a fix on goes with it, so the focus moves to the new verdict once it's in.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
    moved.current = false;
  }, [judged]);

  const summary = <Summary text={summaryText(flow)} onChange={onChange} />;
  if (failed || !judged) {
    return (
      <main className={styles.verdict} aria-busy={!failed}>
        <CompareStage outfit={outfit} label={mineLabel(flow.pieces, 'check')} />
        <section className={styles.words}>
          {summary}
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

  const { ids, verdict, worn } = judged;
  const { rows, others, lead, compare, all } = verdictView(ids, verdict);
  const works = verdict.issues.length === 0;
  const reason = reasonParts(worn, ctx.event ?? null);
  const now = resolve(ids);
  const first = compare?.changes[0];
  const putOn = (fix: Fix) => {
    // A second press before the new verdict is in would lose what Undo goes back to.
    if (stale) return;
    const many = fix.changes.length > 1;
    const after = resolve(fix.outfit);
    const on = fix.changes.map(({ slot }) => after[slot]).find((p) => !!p);
    setBefore({
      pieces: flow.pieces,
      did: many ? 'Changes made.' : `${on?.color.name ?? ''} ${on?.garment.plural ?? ''} on.`,
    });
    setToast(true);
    moved.current = true;
    onWear(withFix(flow.pieces, fix));
  };

  return (
    <main className={styles.verdict}>
      <CompareStage
        // Another outfit starts with the handle back at the edge.
        key={worn.key}
        outfit={ids}
        label={mineLabel(flow.pieces, 'check')}
        stamp={
          works
            ? worn.tags.classic
              ? { text: 'Classic.', warn: false }
              : null
            : { text: objectionTitle(verdict.issues).replace(' to look at', ''), warn: true }
        }
        compare={
          compare && first
            ? {
                outfit: compare.outfit,
                name: changeName(ids, compare),
                color: cssColor(resolve(compare.outfit)[first.slot]?.color.oklch ?? [0.5, 0, 0]),
                yours: cssColor(now[first.slot]?.color.oklch ?? [0.5, 0, 0]),
              }
            : null
        }
      />
      <section className={styles.words}>
        {summary}
        <h1 ref={heading} tabIndex={-1} className={styles.title}>
          {works ? 'This works.' : objectionTitle(verdict.issues)}
        </h1>
        {works ? (
          <p className={styles.lead}>
            <b>{reason.lead}</b> {reason.rest}
          </p>
        ) : (
          <p className={styles.lead}>{lead}</p>
        )}
        {others.length > 0 ? (
          <ul className={styles.others}>
            {others.map((issue) => (
              <li key={issue.ruleId} className={styles.note}>
                <Icon name="warning" size={16} weight={2.6} />
                {issue.note}
              </li>
            ))}
          </ul>
        ) : null}
        <div className={styles.card}>
          <PieceList label="Your outfit">
            {rows.map((row) => {
              const yours = isMine(given, row.slot, ids);
              return (
                <PieceListItem key={row.slot}>
                  <PieceRow
                    slot={row.color && yours ? `${row.label} · yours` : row.label}
                    piece={{ name: row.name, color: row.color && cssColor(row.color) }}
                  />
                  {row.notes.length > 0 ? (
                    <div className={styles.flag}>
                      {row.notes.map((note) => (
                        <p key={note} className={styles.note}>
                          <Icon name="warning" size={16} weight={2.6} />
                          {note}
                        </p>
                      ))}
                      <div className={styles.ways}>
                        {row.offers.map(({ fix, label, color }) => (
                          <Button
                            key={label}
                            onClick={() => {
                              putOn(fix);
                            }}
                          >
                            {color ? (
                              <span
                                className={styles.dot}
                                style={{ background: cssColor(color) }}
                              />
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
                          {row.slot === 'footwear' || now[row.slot]?.garment.name.endsWith('s')
                            ? 'Change them'
                            : 'Change it'}
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </PieceListItem>
              );
            })}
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
        <Why label={works ? 'Why this works' : 'Why the rest works'} notes={worn.notes} />
      </section>
      {toast && before ? (
        <div className={styles.toast}>
          <Toast
            onUndo={() => {
              setToast(false);
              setBefore(null);
              moved.current = true;
              onWear(before.pieces);
            }}
            onDismiss={() => {
              setToast(false);
              heading.current?.focus({ preventScroll: true });
            }}
          >
            {before.did}
          </Toast>
        </div>
      ) : null}
    </main>
  );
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
      <ul id={id} className={styles.others} hidden={!open}>
        {notes.map((note) => (
          <li key={note} className={styles.reason}>
            <Icon name="check" size={14} weight={2.8} />
            {note}
          </li>
        ))}
      </ul>
    </div>
  );
}

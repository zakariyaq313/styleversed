import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { cssColor } from '../../color/css.ts';
import type { Stuck } from '../../engine/stuck.ts';
import type { SlotRead } from '../../engine/rules.ts';
import type { Flow } from '../../state/flow.ts';
import { mineLabel, standIn, type Mine } from '../../state/pieces.ts';
import { stuckView } from '../../state/stuck.ts';
import { summaryText } from '../../state/suggestion.ts';
import { Button } from '../parts/Button/Button.tsx';
import { Elsewhere } from '../parts/Elsewhere/Elsewhere.tsx';
import { PieceFlag } from '../parts/PieceFlag/PieceFlag.tsx';
import { PieceList, PieceListItem, PieceRow } from '../parts/PieceRow/PieceRow.tsx';
import { Summary } from '../parts/Summary/Summary.tsx';
import type { ColorMode } from '../useColorMode.ts';
import { useOutfitTheme } from '../useOutfitTheme.ts';
import { usePhone } from '../usePhone.ts';
import styles from './Result.module.css';
import { Stage } from './Stage.tsx';

export interface NothingFitsProps {
  /** As it was when the engine answered: the pieces and the event the reasons are about. */
  flow: Flow;
  stuck: Stuck;
  mode: ColorMode;
  /** Another answer is on its way. */
  busy: boolean;
  waiting: string | null;
  /** The control that led here is gone, so the heading takes the focus. */
  takeFocusRef: RefObject<boolean>;
  onChange: () => void;
  /** The faulty pieces let go, for us to pick instead. */
  onSwap: (pieces: Mine) => void;
  /** Back to the visitor's pieces, with this one open. */
  onPiece: (slot: SlotRead) => void;
  onEvent: (event: string) => void;
}

/**
 * Nothing goes with the visitor's own pieces (canvas N7): which one is in the way and why, a swap
 * that settles it, and the events that would take them all. On phones the figure is small, under the
 * words, and the pieces that are ours to pick take one line (D81).
 */
export function NothingFits({
  flow,
  stuck,
  mode,
  busy,
  waiting,
  takeFocusRef,
  onChange,
  onSwap,
  onPiece,
  onEvent,
}: NothingFitsProps) {
  const { pieces, event } = flow;
  const phone = usePhone();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (takeFocusRef.current) heading.current?.focus({ preventScroll: true });
    takeFocusRef.current = false;
  }, [takeFocusRef, stuck]);
  const figure = useMemo(() => standIn(pieces), [pieces]);
  useOutfitTheme(figure, mode);
  const { title, stamp, lead, rows, rest, swap, events } = stuckView(
    pieces,
    event ?? 'none',
    stuck,
  );
  const together = stuck.faults.length > 1;
  const swapIt = (
    <Button
      onClick={() => {
        // A second press before the answer is in would lose what Undo goes back to.
        if (!busy) onSwap(swap.pieces);
      }}
    >
      {swap.label}
    </Button>
  );
  const stage = { outfit: figure, label: mineLabel(pieces), pending: waiting };
  return (
    <main className={phone ? styles.stuck : styles.result} aria-busy={busy}>
      {phone ? null : <Stage {...stage} stamp={stamp} stampTone="warn" />}
      <section className={phone ? styles.stuckWords : styles.words} data-moves>
        <div className={styles.talk} data-move="talk">
          <Summary text={summaryText(flow)} onChange={onChange} />
          <h1 ref={heading} tabIndex={-1} className={styles.name}>
            {title}
          </h1>
          <p className={styles.reason}>{lead}</p>
        </div>
        {phone ? <Stage {...stage} shape="low" /> : null}
        <div data-move="card">
          <PieceList label="Your pieces">
            {(phone ? rows.filter((row) => row.name) : rows).map((row) => (
              <PieceListItem key={row.slot}>
                <PieceRow
                  slot={row.name ? `${row.label} · yours` : row.label}
                  piece={{
                    name: row.name ?? row.waits ?? '',
                    color: row.color && cssColor(row.color),
                  }}
                  quiet={!row.name}
                />
                {row.note ? (
                  <PieceFlag notes={[row.note]} inline={together}>
                    {together ? null : swapIt}
                    <Button
                      variant="quiet"
                      onClick={() => {
                        onPiece(row.slot);
                      }}
                    >
                      {row.change}
                    </Button>
                  </PieceFlag>
                ) : null}
              </PieceListItem>
            ))}
            {phone && rest ? (
              <PieceListItem>
                <p className={styles.rest}>{rest}</p>
              </PieceListItem>
            ) : null}
          </PieceList>
        </div>
        {together ? <div className={styles.actions}>{swapIt}</div> : null}
        <Elsewhere
          events={events}
          onEvent={(id) => {
            if (!busy) onEvent(id);
          }}
        />
      </section>
    </main>
  );
}

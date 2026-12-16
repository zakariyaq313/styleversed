import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Superseded, type EngineClient } from '../../engine/client.ts';
import type { ContrastBand } from '../../engine/metrics.ts';
import type { StyleOptions } from '../../engine/rules.ts';
import { resolve } from '../../engine/resolve.ts';
import type { Reply, Shown } from '../../engine/service.ts';
import type { Answers, ColorRef, PieceSlot } from '../../state/answers.ts';
import {
  altCards,
  announcement,
  stageAnnouncement,
  stageReason,
  askOf,
  backLabel,
  countText,
  editorRows,
  emptyText,
  eventOptions,
  eyebrow,
  forText,
  ownColors,
  pendingLine,
  roughNote,
  shownText,
  suggestedText,
  swapAnnouncement,
  swapOptions,
  swapTitle,
  tagLine,
} from '../../state/results.ts';
import { Alternatives } from '../Alternatives/Alternatives.tsx';
import { ResultEditor } from '../ResultEditor/ResultEditor.tsx';
import { ResultStage } from '../ResultStage/ResultStage.tsx';
import { SeeAll, type SeeAllRow } from '../SeeAll/SeeAll.tsx';
import styles from './ResultsScreen.module.css';

type Results = Extract<Reply, { kind: 'results' }>;

export interface ResultsScreenProps {
  client: EngineClient;
  answers: Answers;
  phone: boolean;
  onEvent: (event: string) => void;
  /** Style options re-rank in place, like the event. */
  onStyle: (style: StyleOptions) => void;
  /** A piece of yours changed in place, in the editor: the results re-rank. */
  onGarment: (slot: PieceSlot, garmentId: string | null) => void;
  onColor: (slot: PieceSlot, color: ColorRef | null) => void;
  /** Back to step 3, from "Nothing fits" (which waits for its design). */
  onEditAnswers: () => void;
  onStartOver: () => void;
  /** Said through the shell's live region when a new result arrives. */
  onAnnounce: (text: string) => void;
}

type View =
  | { kind: 'waiting' }
  | { kind: 'failed' }
  | { kind: 'empty'; reply: Results }
  | {
      kind: 'ready';
      key: string;
      reply: Results;
      /** The ranked outfit on stage, by its place in the list. */
      stage: Shown;
      /** The same outfit after the visitor's swaps, or null if none. */
      swapped: Shown | null;
    };

/** A suggested piece's options, as far as they've been loaded. */
interface SwapState {
  slot: PieceSlot;
  size: number;
  rows: Shown[];
  /** The last request failed; Try again repeats it, with the same limit. */
  failed: { limit: number | undefined } | null;
}

/** The best few first; Show all loads the rest. */
const SWAP_FIRST = 5;

interface AllState {
  open: boolean;
  band: ContrastBand | null;
  rows: Shown[];
  next: number | null;
  /** The page that failed to load, by where it starts; Try again asks for it again. */
  failedFrom: number | null;
}

const CLOSED: AllState = { open: false, band: null, rows: [], next: null, failedFrom: null };

/** A change that takes longer than this to rank shows that it's on its way. */
const PENDING_MS = 150;

const BAND_TAG: Record<ContrastBand, string> = {
  high: 'HIGH CONTRAST',
  balanced: 'BALANCED',
  soft: 'SOFT CONTRAST',
};

/**
 * The find and whole-outfit results (CLAUDE.md §2.2–2.3, §8.4): the outfit on stage, six
 * alternatives, the editor and See all. Ranking runs in the engine worker; changing the event or
 * a piece of yours re-ranks in place, keeping the last result on screen until the new one arrives.
 */
export function ResultsScreen({
  client,
  answers,
  phone,
  onEvent,
  onStyle,
  onGarment,
  onColor,
  onEditAnswers,
  onStartOver,
  onAnnounce,
}: ResultsScreenProps) {
  const stageId = useId();
  const altId = useId();
  const editorId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const ask = askOf(answers);
  const askKey = JSON.stringify(ask);
  const [view, setView] = useState<View>({ kind: 'waiting' });
  const [all, setAll] = useState<AllState>(CLOSED);
  /** Only the latest See all request may land: a slow reply never overwrites a newer list. */
  const pageRequest = useRef(0);
  const [swap, setSwap] = useState<SwapState | null>(null);
  /** The same for swap lists. */
  const swapRequest = useRef(0);
  const announce = useRef(onAnnounce);
  useLayoutEffect(() => {
    announce.current = onAnnounce;
  });

  useEffect(() => {
    if (askKey === 'null') return;
    const request = JSON.parse(askKey) as NonNullable<typeof ask>;
    let live = true;
    client.results(request).then(
      (reply) => {
        if (!live) return;
        const [best] = reply.picks;
        pageRequest.current++;
        setAll(CLOSED);
        swapRequest.current++;
        setSwap(null);
        if (best) {
          setView({ kind: 'ready', key: askKey, reply, stage: best, swapped: null });
          announce.current(announcement(best, reply.picks.length - 1));
        } else {
          setView({ kind: 'empty', reply });
          announce.current('Nothing fits these pieces.');
        }
      },
      (error: unknown) => {
        if (live && !(error instanceof Superseded)) setView({ kind: 'failed' });
      },
    );
    return () => {
      live = false;
    };
  }, [client, askKey]);

  // The first result takes focus to its heading, so keyboard and screen-reader users start there.
  const focused = useRef(false);
  useEffect(() => {
    if (view.kind === 'waiting' || focused.current) return;
    focused.current = true;
    heading.current?.focus();
  }, [view.kind]);

  const own = useMemo(() => ownColors(answers), [answers]);

  // A change is on its way while the result on screen is for an older ask. Past 150 ms the stage
  // says so; a quicker answer never flickers.
  const busy = view.kind === 'ready' && view.key !== askKey;
  const [slowKey, setSlowKey] = useState<string | null>(null);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => {
      setSlowKey(askKey);
    }, PENDING_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [busy, askKey]);
  const pending = busy && slowKey === askKey;

  if (view.kind !== 'ready') {
    if (view.kind === 'waiting') {
      return <main className={styles.waiting} aria-busy="true" aria-label="Finding outfits" />;
    }
    const failed = view.kind === 'failed';
    return (
      <main className={styles.message} aria-labelledby={stageId}>
        <h1 id={stageId} ref={heading} tabIndex={-1} className={styles.messageTitle}>
          {failed ? 'Something went wrong' : 'Nothing fits these pieces'}
        </h1>
        <p className={styles.messageText}>
          {failed
            ? 'The outfits couldn’t be ranked. Try your answers again.'
            : emptyText(view.reply.empty)}
        </p>
        <button type="button" className={styles.messageButton} onClick={onEditAnswers}>
          Edit answers
        </button>
      </main>
    );
  }

  const { reply, stage, swapped } = view;
  const onStage = swapped ?? stage;
  const outfit = resolve(onStage.ids);
  const closeSwap = () => {
    swapRequest.current++;
    setSwap(null);
  };
  const setStage = (shown: Shown) => {
    closeSwap();
    setView({ ...view, stage: shown, swapped: null });
    announce.current(stageAnnouncement(shown, shown.rank));
  };

  // Swaps: a suggested slot's options with everything else on stage held (CLAUDE.md §7.7).
  const loadSwaps = (slot: PieceSlot, limit?: number) => {
    const request = ++swapRequest.current;
    client
      .swaps(reply.listId, onStage.ids, slot, limit)
      .then((r) => {
        if (request === swapRequest.current) {
          setSwap({ slot, size: r.size, rows: r.rows, failed: null });
        }
      })
      .catch(() => {
        // Said in the list's place, with a way to ask again; what was loaded stays.
        if (request !== swapRequest.current) return;
        setSwap((s) =>
          s?.slot === slot
            ? { ...s, failed: { limit } }
            : { slot, size: 0, rows: [], failed: { limit } },
        );
      });
  };
  const toggleSwap = (slot: PieceSlot) => {
    if (swap?.slot === slot) closeSwap();
    else loadSwaps(slot, SWAP_FIRST);
  };
  const backFromSwap = () => {
    closeSwap();
    setView({ ...view, swapped: null });
    announce.current(stageAnnouncement(stage, stage.rank));
    heading.current?.focus();
  };
  const pickSwap = (index: number) => {
    const row = swap?.rows[index];
    closeSwap();
    if (!row || row.key === onStage.key) return;
    setView({ ...view, swapped: row });
    announce.current(swapAnnouncement(row));
  };
  const rowsNow = editorRows(outfit, answers);
  const swapRow = swap ? rowsNow.find((r) => r.slot === swap.slot) : undefined;

  // See all: a page at a time from the engine, for the list on stage and the chosen band.
  const loadPage = (band: ContrastBand | null, from: number, rows: Shown[]) => {
    const request = ++pageRequest.current;
    client
      .page(reply.listId, band ? { from, band } : { from })
      .then((p) => {
        if (request !== pageRequest.current) return;
        setAll((a) =>
          a.open ? { ...a, rows: [...rows, ...p.rows], next: p.next, failedFrom: null } : a,
        );
      })
      .catch(() => {
        if (request !== pageRequest.current) return;
        setAll((a) => (a.open ? { ...a, failedFrom: from } : a));
      });
  };
  const closeAll = () => {
    pageRequest.current++;
    setAll(CLOSED);
  };
  const openAll = (band: ContrastBand | null) => {
    setAll({ open: true, band, rows: [], next: null, failedFrom: null });
    loadPage(band, 0, []);
  };

  const cards = altCards(reply.picks, answers, onStage.ids, swapped ? null : stage.rank).map(
    (card) => ({
      ...card,
      outfit: resolve(card.ids),
    }),
  );
  const rows: SeeAllRow[] = all.rows.map((r) => {
    const o = resolve(r.ids);
    return {
      rank: r.rank,
      key: r.key,
      outfit: o,
      name: r.strategy.name,
      parts: suggestedText(o, answers),
      tag: BAND_TAG[r.tags.contrast],
      onStage: !swapped && r.rank === stage.rank,
    };
  });
  const rough = roughNote(answers);
  // Find needs at least one piece of yours, so the last one can't be set back to "suggest one".
  const yours = Object.keys(answers.pieces) as PieceSlot[];
  const noneLabels = Object.fromEntries(
    yours.map((slot) => [slot, yours.length > 1 ? 'Not decided, suggest one' : null]),
  );

  return (
    <div className={styles.screen} aria-busy={busy}>
      <main className={styles.main} aria-labelledby={stageId}>
        <ResultStage
          outfit={outfit}
          own={own}
          eyebrow={eyebrow(stage.rank, reply.size, !!swapped)}
          title={onStage.strategy.name}
          reason={stageReason(onStage, answers.event)}
          {...(rough ? { roughNote: rough } : {})}
          classic={onStage.tags.classic}
          {...(onStage.note ? { note: onStage.note } : {})}
          tags={tagLine(onStage.tags)}
          {...(swapped ? { back: { label: backLabel(stage.rank), onClick: backFromSwap } } : {})}
          {...(pending ? { pending: pendingLine(answers.event) } : {})}
          headingId={stageId}
          headingRef={heading}
          phone={phone}
        />
        {cards.length > 1 ? (
          <Alternatives
            title="Other ways to wear it"
            cards={cards}
            own={own}
            more={{
              label: phone ? 'See all' : `See all ${countText(reply.size)}`,
              onClick: () => {
                openAll(null);
              },
            }}
            onPick={(i) => {
              const pick = reply.picks[i];
              if (pick) setStage(pick);
            }}
            headingId={altId}
            phone={phone}
          />
        ) : null}
      </main>
      <ResultEditor
        {...(answers.path === 'whole' ? { title: 'Your outfit' } : {})}
        rows={rowsNow}
        event={answers.event ?? 'none'}
        events={eventOptions()}
        onEvent={onEvent}
        style={answers.style}
        onStyle={onStyle}
        pieces={answers.pieces}
        need={false}
        noneLabels={noneLabels}
        onGarment={onGarment}
        onColor={onColor}
        onStartOver={onStartOver}
        swap={
          swap && swapRow
            ? {
                slot: swap.slot,
                title:
                  swap.rows.length > 0
                    ? swapTitle(swap.rows, swap.slot, swap.size, swapRow.label)
                    : `Options for the ${swapRow.label.toLowerCase()}`,
                options: swapOptions(swap.rows, swap.slot, outfit),
                allLabel: swap.size > swap.rows.length ? `Show all ${countText(swap.size)}` : null,
                failed: swap.failed !== null,
              }
            : null
        }
        onSwap={toggleSwap}
        onSwapPick={pickSwap}
        onSwapAll={() => {
          if (swap) loadSwaps(swap.slot);
        }}
        onSwapRetry={() => {
          if (swap?.failed) loadSwaps(swap.slot, swap.failed.limit);
        }}
        onSwapClose={closeSwap}
        headingId={editorId}
        phone={phone}
      />
      <SeeAll
        open={all.open}
        onClose={closeAll}
        title={`All ${countText(reply.size)} outfits`}
        forText={forText(answers)}
        band={all.band}
        onBand={openAll}
        rows={rows}
        own={own}
        shown={shownText(all.rows.length, reply.size, all.band)}
        more={all.next !== null}
        onMore={() => {
          if (all.next !== null) loadPage(all.band, all.next, all.rows);
        }}
        failed={all.failedFrom !== null}
        onRetry={() => {
          if (all.failedFrom !== null) loadPage(all.band, all.failedFrom, all.rows);
        }}
        onPick={(row) => {
          const pick = all.rows.find((r) => r.rank === row.rank);
          if (pick) setStage(pick);
          closeAll();
        }}
        phone={phone}
      />
    </div>
  );
}

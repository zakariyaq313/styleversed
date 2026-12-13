import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Superseded, type EngineClient } from '../../engine/client.ts';
import type { ContrastBand } from '../../engine/metrics.ts';
import { resolve } from '../../engine/resolve.ts';
import type { Reply, Shown } from '../../engine/service.ts';
import type { Answers, PieceSlot } from '../../state/answers.ts';
import {
  altCards,
  announcement,
  askOf,
  countText,
  editorRows,
  emptyText,
  eventOptions,
  eyebrow,
  forText,
  ownColors,
  roughNote,
  shownText,
  suggestedText,
  tagTexts,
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
  /** Back to step 3 with that piece's colour picker open. */
  onChange: (slot: PieceSlot) => void;
  onEditAnswers: () => void;
  onStartOver: () => void;
  /** Said through the shell's live region when a new result arrives. */
  onAnnounce: (text: string) => void;
}

type View =
  | { kind: 'waiting' }
  | { kind: 'failed' }
  | { kind: 'empty'; reply: Results }
  | { kind: 'ready'; key: string; reply: Results; stage: Shown };

interface AllState {
  open: boolean;
  band: ContrastBand | null;
  rows: Shown[];
  next: number | null;
}

const CLOSED: AllState = { open: false, band: null, rows: [], next: null };

const BAND_TAG: Record<ContrastBand, string> = {
  high: 'HIGH CONTRAST',
  balanced: 'BALANCED',
  soft: 'SOFT CONTRAST',
};

/**
 * The find and whole-outfit results (CLAUDE.md §2.2–2.3, §8.4): the outfit on stage, six
 * alternatives, the editor and See all. Ranking runs in the engine worker; changing the event
 * re-ranks in place, keeping the last result on screen until the new one arrives.
 */
export function ResultsScreen({
  client,
  answers,
  phone,
  onEvent,
  onChange,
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
        if (best) {
          setView({ kind: 'ready', key: askKey, reply, stage: best });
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

  const { reply, stage } = view;
  const outfit = resolve(stage.ids);
  const setStage = (shown: Shown) => {
    setView({ ...view, stage: shown });
  };

  // See all: a page at a time from the engine, for the list on stage and the chosen band.
  const loadPage = (band: ContrastBand | null, from: number, rows: Shown[]) => {
    const request = ++pageRequest.current;
    client
      .page(reply.listId, band ? { from, band } : { from })
      .then((p) => {
        if (request !== pageRequest.current) return;
        setAll((a) => (a.open ? { ...a, rows: [...rows, ...p.rows], next: p.next } : a));
      })
      .catch(() => undefined);
  };
  const closeAll = () => {
    pageRequest.current++;
    setAll(CLOSED);
  };
  const openAll = (band: ContrastBand | null) => {
    setAll({ open: true, band, rows: [], next: null });
    loadPage(band, 0, []);
  };

  const cards = altCards(reply.picks, answers, stage.rank).map((card) => ({
    ...card,
    outfit: resolve(card.ids),
  }));
  const rows: SeeAllRow[] = all.rows.map((r) => {
    const o = resolve(r.ids);
    return {
      rank: r.rank,
      key: r.key,
      outfit: o,
      name: r.strategy.name,
      parts: suggestedText(o, answers),
      tag: BAND_TAG[r.tags.contrast],
      onStage: r.rank === stage.rank,
    };
  });
  const rough = roughNote(answers);

  return (
    <div className={styles.screen} aria-busy={view.key !== askKey}>
      <main className={styles.main} aria-labelledby={stageId}>
        <ResultStage
          outfit={outfit}
          own={own}
          eyebrow={eyebrow(stage.rank, reply.size)}
          title={stage.strategy.name}
          reason={stage.reason}
          {...(rough ? { roughNote: rough } : {})}
          classic={stage.tags.classic}
          tags={tagTexts(stage.tags)}
          headingId={stageId}
          headingRef={heading}
          phone={phone}
        />
        {cards.length > 1 ? (
          <Alternatives
            cards={cards}
            own={own}
            moreLabel={`See all ${countText(reply.size)}`}
            onPick={(rank) => {
              const pick = reply.picks.find((p) => p.rank === rank);
              if (pick) setStage(pick);
            }}
            onSeeAll={() => {
              openAll(null);
            }}
            headingId={altId}
            phone={phone}
          />
        ) : null}
      </main>
      <ResultEditor
        rows={editorRows(outfit, answers)}
        event={answers.event ?? 'none'}
        events={eventOptions()}
        onEvent={onEvent}
        onChange={onChange}
        onEditAnswers={onEditAnswers}
        onStartOver={onStartOver}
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

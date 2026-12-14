import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Verdict } from '../../engine/check.ts';
import type { EngineClient } from '../../engine/client.ts';
import { resolve, type OutfitIds } from '../../engine/resolve.ts';
import type { Answers, ColorRef, PieceSlot } from '../../state/answers.ts';
import {
  applyFix,
  checkIds,
  checkRows,
  checkView,
  contextOf,
  eventOptions,
  fixCards,
  ownColors,
  roughNote,
} from '../../state/results.ts';
import { Alternatives } from '../Alternatives/Alternatives.tsx';
import { ResultEditor } from '../ResultEditor/ResultEditor.tsx';
import { ResultStage } from '../ResultStage/ResultStage.tsx';
import styles from './ResultsScreen.module.css';

export interface CheckScreenProps {
  client: EngineClient;
  answers: Answers;
  phone: boolean;
  onEvent: (event: string) => void;
  /** A piece changed in place, in the editor: the outfit is re-checked once it is complete. */
  onGarment: (slot: PieceSlot, garmentId: string | null) => void;
  onColor: (slot: PieceSlot, color: ColorRef | null) => void;
  /** Back to step 3, if the check fails. */
  onEditAnswers: () => void;
  onStartOver: () => void;
  /** A fix, or the way back from one, replaces your pieces. */
  onAnswers: (answers: Answers) => void;
  onAnnounce: (text: string) => void;
}

type View =
  | { kind: 'waiting' }
  | { kind: 'failed' }
  | { kind: 'ready'; key: string; ids: OutfitIds; verdict: Verdict };

const noop = () => undefined;

/**
 * The check result (CLAUDE.md §2.4, §8.4): a verdict on the outfit you entered, one line per check
 * with its source, and fix cards in place of alternatives. A fix changes your pieces and is
 * re-checked at once; "Back to what you had" undoes it. Pieces change in place in the editor; an
 * edit holds only once the outfit is complete again, so closing a piece with its colour (or a
 * suit's trousers) still to choose puts back what you had.
 */
export function CheckScreen({
  client,
  answers,
  phone,
  onEvent,
  onGarment,
  onColor,
  onEditAnswers,
  onStartOver,
  onAnswers,
  onAnnounce,
}: CheckScreenProps) {
  const stageId = useId();
  const fixId = useId();
  const editorId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const ids = checkIds(answers);
  const ctx = contextOf(answers);
  const key = JSON.stringify([ids, ctx]);
  const [view, setView] = useState<View>({ kind: 'waiting' });
  /** Your pieces before the first fix you applied: where "Back to what you had" goes. */
  const [before, setBefore] = useState<Answers | null>(null);
  /** Your pieces when you opened one to change it: put back if you leave the outfit incomplete. */
  const editFrom = useRef<Answers | null>(null);
  const announce = useRef(onAnnounce);
  useLayoutEffect(() => {
    announce.current = onAnnounce;
  });

  useEffect(() => {
    const [outfit, context] = JSON.parse(key) as [OutfitIds | null, typeof ctx];
    if (!outfit || !context) return;
    let live = true;
    client.check(outfit, context).then(
      (reply) => {
        if (!live) return;
        setView({ kind: 'ready', key, ids: outfit, verdict: reply.verdict });
      },
      () => {
        if (live) setView({ kind: 'failed' });
      },
    );
    return () => {
      live = false;
    };
  }, [client, key]);

  const own = useMemo(() => ownColors(answers), [answers]);
  const ready = view.kind === 'ready' ? view : null;
  const outfit = ready ? resolve(ready.ids) : null;
  const words = ready && outfit ? checkView(ready.verdict, outfit, answers, !!before) : null;

  // Each new verdict is announced. The first takes focus to its heading, and so does the verdict
  // after a fix, since the card you used is gone; a new event leaves focus on the select.
  const focusNext = useRef(true);
  const verdictKey = ready?.key ?? null;
  const said = words?.announcement ?? null;
  useEffect(() => {
    if (!verdictKey || !said) return;
    announce.current(said);
    if (focusNext.current) heading.current?.focus();
    focusNext.current = false;
  }, [verdictKey, said]);

  if (!ready || !outfit || !words) {
    if (view.kind === 'failed') {
      return (
        <main className={styles.message} aria-labelledby={stageId}>
          <h1 id={stageId} ref={heading} tabIndex={-1} className={styles.messageTitle}>
            Something went wrong
          </h1>
          <p className={styles.messageText}>The outfit couldn’t be checked. Try again.</p>
          <button type="button" className={styles.messageButton} onClick={onEditAnswers}>
            Edit answers
          </button>
        </main>
      );
    }
    return <main className={styles.waiting} aria-busy="true" aria-label="Checking your outfit" />;
  }

  const issues = ready.verdict.issues.length;
  const cards = fixCards(ready.verdict, before).filter((c) => issues > 0 || c.back);
  const rough = roughNote(answers);

  return (
    <div className={styles.screen} aria-busy={ready.key !== key}>
      <main className={styles.main} aria-labelledby={stageId}>
        <ResultStage
          outfit={outfit}
          own={own}
          eyebrow={words.eyebrow}
          title={words.title}
          reason={words.reason}
          {...(rough ? { roughNote: rough } : {})}
          classic={false}
          checks={words.items}
          tags={words.tags}
          headingId={stageId}
          headingRef={heading}
          phone={phone}
        />
        {cards.length > 0 ? (
          <Alternatives
            title={issues > 0 ? 'Small changes that fix it' : 'Undo the change'}
            cards={cards.map((c) => ({
              key: c.key,
              name: c.name,
              sub: c.sub,
              onStage: false,
              outfit: resolve(c.outfit),
            }))}
            own={own}
            onPick={(i) => {
              const card = cards[i];
              if (!card) return;
              focusNext.current = true;
              if (card.back) {
                if (before) onAnswers(before);
                setBefore(null);
              } else if (card.fix) {
                setBefore(before ?? answers);
                onAnswers(applyFix(answers, card.fix));
              }
            }}
            headingId={fixId}
            phone={phone}
          />
        ) : null}
      </main>
      <ResultEditor
        title="Your outfit"
        rows={checkRows(answers)}
        event={answers.event ?? 'none'}
        events={eventOptions()}
        onEvent={onEvent}
        pieces={answers.pieces}
        need
        noneLabels={{ layer: 'No jacket' }}
        onGarment={(slot, garmentId) => {
          setBefore(null);
          onGarment(slot, garmentId);
        }}
        onColor={(slot, color) => {
          setBefore(null);
          onColor(slot, color);
        }}
        onEditStart={() => {
          editFrom.current ??= answers;
        }}
        onEditEnd={() => {
          const from = editFrom.current;
          editFrom.current = null;
          if (from && !checkIds(answers)) onAnswers(from);
        }}
        onStartOver={onStartOver}
        swap={null}
        onSwap={noop}
        onSwapPick={noop}
        onSwapAll={noop}
        onSwapClose={noop}
        style={null}
        onStyle={noop}
        headingId={editorId}
        phone={phone}
      />
    </div>
  );
}

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';
import { cssColor } from '../../color/css.ts';
import { STAMP_WORDS } from '../../data/wording.ts';
import type { EngineClient } from '../../engine/client.ts';
import { resolve, type OutfitIds } from '../../engine/resolve.ts';
import type { EvalContext, SlotRead } from '../../engine/rules.ts';
import type { Flow } from '../../state/flow.ts';
import { cardFile, shareLink } from '../../state/share.ts';
import { isMine, mineOf, type Mine } from '../../state/pieces.ts';
import { oddsWords } from '../../state/verdict.ts';
import { swappedText } from '../../state/stuck.ts';
import { themeFor, themeItems } from '../../theme/deriveTheme.ts';
import {
  nearestPick,
  objectionTitle,
  phraseOf,
  rankingText,
  reasonParts,
  rowsOf,
  spoken,
  summaryText,
} from '../../state/suggestion.ts';
import { Icon } from '../icons/Icon.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { LinkButton } from '../parts/LinkButton/LinkButton.tsx';
import { PieceList, PieceListItem, PieceRow } from '../parts/PieceRow/PieceRow.tsx';
import { Reveal } from '../parts/Reveal/Reveal.tsx';
import { Sheet } from '../parts/Sheet/Sheet.tsx';
import { Summary } from '../parts/Summary/Summary.tsx';
import { move } from '../motion.ts';
import { Share, type Shared } from '../Share/Share.tsx';
import type { ColorMode } from '../useColorMode.ts';
import { useDrawnAhead } from '../useDrawnAhead.ts';
import { useOutfitTheme } from '../useOutfitTheme.ts';
import { usePhone } from '../usePhone.ts';
import type { Ranking, Results } from '../useRanking.ts';
import { AnyPiece } from './AnyPiece.tsx';
import { NothingFits } from './NothingFits.tsx';
import { PieceOptions } from './PieceOptions.tsx';
import styles from './Result.module.css';
import { Stage } from './Stage.tsx';
import { useStage } from './useStage.ts';

/** What the visitor can do with the outfit. A button shows once what it opens is built. */
export interface ResultActions {
  onSave?: () => void;
  /** "Build an outfit around these", from a piece. */
  onBuild?: (slot: SlotRead, outfit: OutfitIds) => void;
  /** "Where these rules come from". */
  onJudged?: () => void;
}

export interface ResultProps extends ResultActions {
  client: EngineClient;
  ranking: Ranking;
  flow: Flow;
  mode: ColorMode;
  /** The outfit on the stage changed; null for the best one. */
  onOutfit: (outfit: OutfitIds | null) => void;
  /** Change: back to How. */
  onChange: () => void;
  /** The visitor's own pieces changed: some left for us to pick instead, or that undone. */
  onWear: (pieces: Mine) => void;
  /** Back to the visitor's own pieces, with this one open. */
  onPiece: (slot: SlotRead) => void;
  /** Another event, in place. */
  onEvent: (event: string) => void;
}

/** Shorter waits than this never show, so a quick answer doesn't flicker. */
const PENDING_MS = 150;

/**
 * The result (canvas R3, R5–R9): the outfit on the stage, what it is and why it works, and its
 * pieces, any of which can be changed in place. On phones the outfit fills the screen, and the rest
 * is in a sheet to pull up (D81).
 */
export function Result({
  client,
  ranking,
  flow,
  onChange,
  onWear,
  onPiece,
  onEvent,
  ...rest
}: ResultProps) {
  const { latest, busy, failed, retry } = ranking;
  const slow = useSlow(busy);
  const waiting = slow ? rankingText(flow.event) : null;
  const summary = <Summary text={summaryText(flow)} onChange={onChange} />;
  const waitingHadFocusRef = useRef(false);
  /** The visitor's pieces before and after we swapped some, for saying so and undoing it. */
  const [swapped, setSwapped] = useState<{ before: Mine; after: Mine } | null>(null);
  const again = () => {
    // The button goes with the screen it's on, so the outfit's name takes the focus.
    waitingHadFocusRef.current = true;
    retry();
  };
  if (!failed && latest?.reply.stuck && latest.ask.path === 'find') {
    // Until the next answer is in, the screen keeps to what this one was about.
    const { chosen, ctx } = latest.ask;
    const pieces = mineOf(chosen);
    return (
      <NothingFits
        flow={busy ? { ...flow, pieces, event: ctx.event ?? null } : flow}
        stuck={latest.reply.stuck}
        mode={rest.mode}
        busy={busy}
        waiting={waiting}
        takeFocusRef={waitingHadFocusRef}
        onChange={onChange}
        onSwap={(after) => {
          waitingHadFocusRef.current = true;
          setSwapped({ before: pieces, after });
          onWear(after);
        }}
        onPiece={onPiece}
        onEvent={(event) => {
          waitingHadFocusRef.current = true;
          onEvent(event);
        }}
      />
    );
  }
  if (failed || (!busy && latest?.reply.picks.length === 0)) {
    return (
      <main className={styles.message}>
        {summary}
        <h1 tabIndex={-1} className={styles.name}>
          {failed ? 'That didn’t work.' : 'Nothing fits.'}
        </h1>
        <p role={failed ? 'alert' : undefined} className={styles.reason}>
          {failed
            ? 'The outfits couldn’t be ranked.'
            : 'Try another look, or fewer colours to avoid.'}
        </p>
        <Button onClick={failed ? again : onChange}>
          {failed ? 'Try again' : 'Change your answers'}
        </Button>
      </main>
    );
  }
  if (!latest || latest.reply.picks.length === 0) {
    return (
      <main className={styles.result} aria-busy="true">
        <Stage outfit={null} pending={waiting} shape="full" />
        <section className={styles.words}>
          {summary}
          <WaitingHeading hadFocusRef={waitingHadFocusRef} />
        </section>
      </main>
    );
  }
  return (
    <Suggested
      // A new list starts from its own best outfit, with nothing open.
      key={latest.reply.listId}
      client={client}
      reply={latest.reply}
      ctx={latest.ctx}
      flow={flow}
      busy={busy}
      waiting={waiting}
      takeFocusRef={waitingHadFocusRef}
      onChange={onChange}
      onRetry={again}
      swapped={swapped}
      onUndo={() => {
        if (!swapped) return;
        waitingHadFocusRef.current = true;
        setSwapped(null);
        onWear(swapped.before);
      }}
      {...rest}
    />
  );
}

/** The heading while there's no outfit to name. It notes whether the focus was on it as it went. */
function WaitingHeading({ hadFocusRef }: { hadFocusRef: RefObject<boolean> }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const el = heading.current;
    return () => {
      hadFocusRef.current ||= el === document.activeElement;
    };
  }, [hadFocusRef]);
  return (
    <h1 ref={heading} tabIndex={-1} className="visually-hidden">
      Finding your outfit
    </h1>
  );
}

/** True once `busy` has lasted long enough to mention. */
function useSlow(busy: boolean): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => {
      setSlow(true);
    }, PENDING_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [busy]);
  return busy && slow;
}

interface SuggestedProps extends Omit<ResultProps, 'ranking' | 'onPiece' | 'onWear' | 'onEvent'> {
  reply: Results;
  ctx: EvalContext;
  busy: boolean;
  waiting: string | null;
  /** The waiting screen's heading had the focus, so this one takes it. */
  takeFocusRef: RefObject<boolean>;
  onRetry: () => void;
  swapped: { before: Mine; after: Mine } | null;
  onUndo: () => void;
}

function Suggested({
  client,
  reply,
  ctx,
  flow,
  mode,
  busy,
  waiting,
  takeFocusRef,
  onOutfit,
  onChange,
  onRetry,
  swapped,
  onUndo,
  onSave,
  onBuild,
  onJudged,
}: SuggestedProps) {
  const { picks, listId } = reply;
  // While a newer list is on its way, the outfit in `flow` belongs to that one.
  const outfit = busy ? null : flow.outfit;
  const { staged, failed } = useStage(client, picks, outfit, ctx);
  const [at, setAt] = useState(() => nearestPick(picks, outfit));
  /** What the visitor made of each suggestion, so going on and coming back doesn't lose it. */
  const [changed, setChanged] = useState<ReadonlyMap<number, OutfitIds>>(() =>
    outfit ? new Map([[at, outfit]]) : new Map(),
  );
  const [open, setOpen] = useState<{ slot: SlotRead; any: boolean } | null>(null);
  const [news, setNews] = useState(false);
  const [shared, setShared] = useState<Shared | null>(null);
  const doneId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const words = useRef<HTMLElement>(null);
  const phone = usePhone();
  const [raised, setRaised] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  /** How tall the sheet is let down, which the stage goes on leaving for it. */
  const [resting, setResting] = useState(0);
  useEffect(() => {
    if (takeFocusRef.current) heading.current?.focus({ preventScroll: true });
    takeFocusRef.current = false;
  }, [takeFocusRef]);

  const worn = staged?.worn;
  const onStage = useMemo(() => (worn ? resolve(worn.ids) : null), [worn]);
  useOutfitTheme(onStage, mode);
  const six = useMemo(() => picks.map((pick) => resolve(pick.ids)), [picks]);
  useDrawnAhead(six, onStage);

  if (!worn || !onStage) {
    return (
      <main className={styles.result} aria-busy="true">
        <Stage outfit={null} stopped={failed} pending={waiting} shape="full" />
        <section className={styles.words}>
          <Summary text={summaryText(flow)} onChange={onChange} />
          <h1 tabIndex={-1} className="visually-hidden">
            Finding your outfit
          </h1>
          {failed ? <WearFailed onRetry={onRetry} /> : null}
        </section>
      </main>
    );
  }

  const { issues, odds } = staged;
  /** What the visitor asked for. The figure and the words follow once the engine has explained it. */
  const ids = (busy ? null : (outfit ?? picks[0]?.ids)) ?? worn.ids;
  const rows = rowsOf(resolve(ids));
  const opened = open ? rows.find((r) => r.slot === open.slot) : undefined;
  const flip = (to: number) => {
    const next = changed.get(to) ?? picks[to]?.ids;
    // A newer list is about to replace this one, and nothing from it should carry over.
    if (!next || busy) return;
    setAt(to);
    setNews(true);
    onOutfit(to === 0 && !changed.has(0) ? null : next);
  };
  const putOn = (next: OutfitIds) => {
    if (busy) return;
    setChanged((now) => new Map(now).set(at, next));
    setNews(true);
    onOutfit(next);
  };
  /** Focus follows what opened or closed, since the control that did it is gone. */
  const show = (next: { slot: SlotRead; any: boolean } | null) => {
    const from = open?.slot ?? next?.slot;
    move(
      'panel',
      () => {
        setOpen(next);
      },
      {
        // "Any shoes, any colour" lies beyond our options for the shoes, which lie beyond the list.
        way: depth(next) > depth(open) ? 'in' : 'out',
        then: () => {
          if (sheet.current) sheet.current.scrollTop = 0;
          const target = next ? '[data-panel-title]' : `[data-slot='${String(from)}'] button`;
          (words.current ?? sheet.current)?.querySelector<HTMLElement>(target)?.focus();
        },
      },
    );
  };
  const place = `Outfit ${String(at + 1)} of ${String(picks.length)}.`;
  const reason = reasonParts(worn, ctx.event ?? null);
  // Wrong for the event, or pieces that clash, is said before anything smaller.
  const big = odds && oddsWords(worn.ids, ctx.event ?? '', odds.faults);
  const objection = big?.title ?? (issues.length > 0 ? objectionTitle(issues.length) : null);
  const share = () => {
    // The outfit on the stage was ranked for the answers before these.
    if (busy) return;
    const { name } = worn.strategy;
    setShared({
      card: {
        outfit: onStage,
        name,
        effect: worn.effect,
        event: ctx.event ?? 'none',
        level: worn.tags.level,
        stamp: worn.tags.stamp,
        ground: themeFor(themeItems(onStage)).light.tokens.stage,
      },
      link: shareLink(flow, worn.ids, window.location.href),
      file: cardFile(name, worn.ids),
    });
  };
  const done = swapped && swappedText(swapped.before, swapped.after, worn.ids);
  /**
   * Phones: the sheet pulled up or let down. Down, it has the outfit's name and no more. Up, it lies
   * over the figure, which only shrinks into view while a piece is being changed.
   */
  const raise = (up: boolean) => {
    const height = sheet.current?.parentElement?.getBoundingClientRect().height;
    if (up && height) setResting(height);
    move(
      'sheet',
      () => {
        setRaised(up);
        setOpen(null);
      },
      {
        way: up ? 'open' : 'close',
        then: () => {
          // The handle stays; anything else that was pressed is gone.
          if (document.activeElement === document.body) {
            heading.current?.focus({ preventScroll: true });
          }
        },
      },
    );
  };

  const status = (
    <div role="status" className="visually-hidden">
      {news ? spoken(worn, objection, place) : ''}
    </div>
  );
  const title = objection ?? worn.strategy.name;
  const about = (
    <>
      <div className={styles.top}>
        <Summary text={summaryText(flow)} onChange={onChange} />
        {/* An outfit with a problem has no name or reason to put on a card. */}
        {objection ? null : (
          <div className={styles.actions}>
            {onSave && !phone ? (
              <Button variant="quiet" icon="heart" onClick={onSave}>
                Save
              </Button>
            ) : null}
            <Button icon="share" unavailable={waiting !== null} onClick={share}>
              Share
            </Button>
          </div>
        )}
      </div>
      {failed ? <WearFailed onRetry={onRetry} /> : null}
      {done ? (
        <div className={styles.done}>
          <span id={doneId}>{done}</span>
          <LinkButton onClick={onUndo}>Undo</LinkButton>
        </div>
      ) : null}
      <h1
        ref={heading}
        tabIndex={-1}
        className={styles.name}
        data-long={title.length > LONG || undefined}
        aria-describedby={done ? doneId : undefined}
      >
        <span key={title} data-enter="text">
          {title}
        </span>
      </h1>
    </>
  );
  const why = big ? (
    <p key={big.lead} className={styles.reason} data-enter>
      {big.lead}
    </p>
  ) : objection ? (
    <ul className={styles.issues}>
      {issues.map((issue) => (
        <li key={issue.ruleId} data-enter>
          <Icon name="issue" size={18} weight={2.6} />
          {issue.note}
        </li>
      ))}
    </ul>
  ) : (
    <>
      <p key={`${reason.lead}${reason.rest}`} className={styles.reason} data-enter>
        <b>{reason.lead}</b> {reason.rest}
      </p>
      <Why notes={worn.notes} onJudged={onJudged} />
    </>
  );
  const change =
    open && opened ? (
      open.any ? (
        <AnyPiece
          slot={open.slot}
          outfit={ids}
          onPutOn={putOn}
          onBack={() => {
            show({ slot: open.slot, any: false });
          }}
          onDone={() => {
            show(null);
          }}
        />
      ) : (
        <PieceOptions
          // Another outfit or piece starts its own list.
          key={`${String(at)}.${open.slot}`}
          client={client}
          listId={listId}
          slot={open.slot}
          label={opened.label}
          outfit={ids}
          onRetry={onRetry}
          onPutOn={putOn}
          onBack={() => {
            show(null);
          }}
          onAny={() => {
            show({ slot: open.slot, any: true });
          }}
          {...(onBuild && opened.color
            ? {
                onBuild: () => {
                  onBuild(open.slot, ids);
                },
              }
            : {})}
        />
      )
    ) : null;
  const list = (
    <PieceList label="The outfit">
      {rows.map((row) => (
        <PieceListItem key={row.slot}>
          <div data-slot={row.slot}>
            <PieceRow
              slot={isMine(flow.pieces, row.slot, ids) ? `${row.label} · yours` : row.label}
              piece={{ name: row.name, color: row.color && cssColor(row.color) }}
              onOpen={() => {
                show({ slot: row.slot, any: false });
              }}
            />
          </div>
        </PieceListItem>
      ))}
    </PieceList>
  );
  const stamp = worn.tags.stamp && issues.length === 0 ? STAMP_WORDS[worn.tags.stamp] : null;
  const stage = { outfit: onStage, pending: waiting, at, count: picks.length, onFlip: flip };
  const shareDialog = (
    <Share
      shared={shared}
      onClose={() => {
        setShared(null);
      }}
    />
  );

  if (phone) {
    // With a piece open its options take the words' place, so the stamp says what we think.
    const verdict = change && objection ? objection.replace(' to look at', '') : null;
    // A piece opened on a wide screen stays open when the screen turns narrow.
    const up = raised || change !== null;
    return (
      <main
        className={styles.result}
        style={{ '--resting': `${String(resting)}px` } as CSSProperties}
        aria-busy={busy}
      >
        <Stage
          {...stage}
          shape={change ? 'short' : raised ? 'covered' : 'full'}
          piece={change ? open?.slot : undefined}
          onPull={
            change
              ? undefined
              : (pulledUp) => {
                  if (pulledUp !== raised) raise(pulledUp);
                }
          }
          stamp={verdict ?? stamp}
          stampTone={verdict ? 'warn' : 'plain'}
        />
        <Sheet
          raised={up}
          over={raised && !change}
          onRaise={raise}
          handle={up ? 'Hide the details' : 'Show the details'}
          bodyRef={sheet}
        >
          {status}
          {change ? (
            <>
              <h1 ref={heading} tabIndex={-1} className="visually-hidden">
                {title}
              </h1>
              {failed ? <WearFailed onRetry={onRetry} /> : null}
              {change}
            </>
          ) : (
            <>
              {about}
              {raised ? (
                <>
                  {why}
                  {list}
                </>
              ) : (
                <button
                  type="button"
                  className={styles.peek}
                  onClick={() => {
                    raise(true);
                  }}
                >
                  <span className={styles.gist}>
                    {objection ? (
                      'See why'
                    ) : (
                      <>
                        {worn.effect} <span>{phraseOf(ctx.event ?? null)}</span>
                      </>
                    )}
                  </span>
                  <span className={styles.colours} aria-hidden="true">
                    {rows.map(({ slot, color }) =>
                      color ? <span key={slot} style={{ background: cssColor(color) }} /> : null,
                    )}
                  </span>
                  <Icon name="chevron" size={18} weight={2.4} />
                </button>
              )}
            </>
          )}
        </Sheet>
        {shareDialog}
      </main>
    );
  }

  return (
    <main className={styles.result} aria-busy={busy}>
      <Stage {...stage} stamp={stamp} />
      <section ref={words} className={styles.words} data-moves>
        {status}
        <div className={styles.talk} data-move="talk" data-steady>
          {about}
          {why}
        </div>
        <div data-move="card">{change ?? list}</div>
      </section>
      {shareDialog}
    </main>
  );
}

/** A name with more letters than this takes a smaller size on a phone, to stay on one line. */
const LONG = 18;

/** How far in from the list of pieces. */
const depth = (open: { any: boolean } | null): number => (open ? (open.any ? 2 : 1) : 0);

function WearFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <p role="alert">
      That outfit didn’t go on. <LinkButton onClick={onRetry}>Try again</LinkButton>
    </p>
  );
}

/** Every reason the engine gave, opened in place (canvas R6). */
function Why({
  notes,
  onJudged,
}: {
  notes: readonly string[];
  onJudged: (() => void) | undefined;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  if (notes.length === 0) return null;
  return (
    <div className={styles.why}>
      <div className={styles.whyHead}>
        <button
          type="button"
          className={styles.whyButton}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            setOpen((now) => !now);
          }}
        >
          Why this works
          <Icon name="chevron" size={16} weight={2.4} />
        </button>
        {open && onJudged ? (
          <LinkButton onClick={onJudged}>Where these rules come from</LinkButton>
        ) : null}
      </div>
      <Reveal id={id} open={open}>
        <ul className={styles.notes}>
          {notes.map((note) => (
            <li key={note}>
              <Icon name="check" size={14} weight={2.8} />
              {note}
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}

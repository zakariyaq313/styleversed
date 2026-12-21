/**
 * The engine behind the worker (CLAUDE.md §4, §7): one message in, one plain-data answer out.
 * Ranked lists are lazy and hold closures, so they stay here; the page asks for what it shows
 * (the first screen, a page of See all, a slot's swaps, a check verdict). Pure and synchronous,
 * so it is tested without a worker; `worker.ts` only wires it to `onmessage`.
 */
import { checkOutfit, objections, type Issue, type Verdict } from './check';
import { diversify } from './diversify';
import { whyEmpty, whyEmptyWhole, type EmptyReason } from './empty';
import { rankAll, type RankRequest, type RankedList } from './enumerate';
import { explain, type Explanation } from './explain';
import { atOdds, type Odds } from './odds';
import { page, type PageQuery } from './page';
import { prefsOf } from './prefs';
import { resolve, type OutfitIds, type Piece, type PieceIds, type ResolvedOutfit } from './resolve';
import type { EvalContext, SlotRead } from './rules';
import { scoreOutfit } from './score';
import { whyStuck, type Stuck } from './stuck';
import { swapOrder, swaps } from './swaps';
import { rankWhole } from './whole';

/** What to rank: around chosen pieces, or a whole outfit for an event. */
export type Ask = ({ path: 'find' } & RankRequest) | { path: 'whole'; ctx: EvalContext };

export type Message =
  /** `blame`: when nothing goes with the chosen pieces, say which are in the way, not `empty`. */
  | { id: number; kind: 'results'; ask: Ask; blame?: true }
  | { id: number; kind: 'page'; listId: number; query: PageQuery }
  | { id: number; kind: 'swaps'; listId: number; stage: OutfitIds; slot: SlotRead; limit?: number }
  | { id: number; kind: 'check'; outfit: OutfitIds; ctx: EvalContext }
  /** An outfit the visitor put together, explained like a suggestion. */
  | { id: number; kind: 'wear'; outfit: OutfitIds; ctx: EvalContext };

/** An outfit as the page shows it. */
export interface Worn extends Explanation {
  ids: OutfitIds;
  key: string;
}

/** One from a ranked list. */
export interface Shown extends Worn {
  rank: number;
  score: number;
}

export type Reply =
  | {
      id: number;
      kind: 'results';
      listId: number;
      size: number;
      /** The first screen: the top pick, then the alternatives. */
      picks: Shown[];
      /** Why nothing fits, when nothing does. */
      empty: EmptyReason | null;
      /** With `blame`: the pieces in the way, when nothing goes with them. */
      stuck: Stuck | null;
      /** Time spent in the engine, for the budget (CLAUDE.md §7.12). */
      ms: number;
    }
  | { id: number; kind: 'page'; rows: Shown[]; next: number | null }
  | { id: number; kind: 'swaps'; size: number; rows: Shown[] }
  | { id: number; kind: 'check'; verdict: Verdict }
  /**
   * `issues`: what Check would say, if it isn't an outfit the app could have suggested. `odds`:
   * what is wrong before any of those count.
   */
  | { id: number; kind: 'wear'; worn: Worn; issues: Issue[]; odds: Odds | null }
  /** `replaced`: the list asked about was replaced by newer results (a race, not a failure). */
  | { id: number; kind: 'error'; message: string; replaced?: true };

const pieceIds = (p: Piece | null): PieceIds | null => (p ? [p.garment.id, p.color.id] : null);

/** The outfit as ids; a suit is written once, on the layer. */
export function idsOf(o: ResolvedOutfit): OutfitIds {
  const suit = o.layer?.garment === o.bottom.garment;
  return {
    layer: pieceIds(o.layer),
    top: [o.top.garment.id, o.top.color.id],
    bottom: suit ? null : pieceIds(o.bottom),
    footwear: [o.footwear.garment.id, o.footwear.color.id],
  };
}

function shown(list: RankedList, rank: number, ctx: EvalContext): Shown {
  const ranked = list.at(rank);
  return {
    rank,
    ids: idsOf(ranked.outfit),
    key: ranked.outfit.key,
    score: ranked.score,
    ...explain(ranked, ctx),
  };
}

class Replaced extends Error {
  constructor() {
    super('That list has been replaced by a newer one.');
  }
}

export function createService(): { handle(message: Message): Reply } {
  let current: { listId: number; ask: Ask; list: RankedList } | null = null;
  let nextListId = 1;

  const listFor = (listId: number) => {
    if (current?.listId !== listId) throw new Replaced();
    return current;
  };

  function answer(m: Message): Reply {
    switch (m.kind) {
      case 'results': {
        const start = performance.now();
        const list = m.ask.path === 'whole' ? rankWhole(m.ask.ctx) : rankAll(m.ask);
        const { ctx } = m.ask;
        // Your own jacket fixed, or a jacket preference: every outfit has one or none, so don't
        // look further for the other kind.
        const layer = m.ask.path === 'find' ? m.ask.chosen.layer : undefined;
        const deep = layer === undefined && prefsOf(ctx).jacket === 'either';
        const picks = diversify(list, ctx, { deep }).map((r) => shown(list, r, ctx));
        const none = list.size === 0;
        const { ask } = m;
        const stuck = none && m.blame && ask.path === 'find' ? whyStuck(ask) : null;
        const empty =
          !none || m.blame ? null : ask.path === 'find' ? whyEmpty(ask) : whyEmptyWhole(ctx);
        current = { listId: nextListId++, ask: m.ask, list };
        return {
          id: m.id,
          kind: 'results',
          listId: current.listId,
          size: list.size,
          picks,
          empty,
          stuck,
          ms: performance.now() - start,
        };
      }
      case 'page': {
        const { list, ask } = listFor(m.listId);
        const p = page(list, m.query);
        return {
          id: m.id,
          kind: 'page',
          rows: p.ranks.map((r) => shown(list, r, ask.ctx)),
          next: p.next,
        };
      }
      case 'swaps': {
        const { ask } = listFor(m.listId);
        const request: RankRequest = ask.path === 'whole' ? { chosen: {}, ctx: ask.ctx } : ask;
        const options = swaps(request, resolve(m.stage), m.slot);
        const order = swapOrder(options, m.slot).slice(0, m.limit ?? options.size);
        return {
          id: m.id,
          kind: 'swaps',
          size: options.size,
          rows: order.map((r) => shown(options, r, ask.ctx)),
        };
      }
      case 'check':
        return { id: m.id, kind: 'check', verdict: checkOutfit(m.outfit, m.ctx) };
      case 'wear': {
        const scored = scoreOutfit(resolve(m.outfit), m.ctx);
        const issues = objections(m.outfit, m.ctx);
        return {
          id: m.id,
          kind: 'wear',
          worn: { ids: m.outfit, key: scored.outfit.key, ...explain(scored, m.ctx) },
          issues,
          odds: issues.length > 0 ? atOdds(m.outfit, m.ctx) : null,
        };
      }
    }
  }

  return {
    handle(message) {
      try {
        return answer(message);
      } catch (e) {
        return {
          id: message.id,
          kind: 'error',
          message: e instanceof Error ? e.message : String(e),
          ...(e instanceof Replaced ? { replaced: true as const } : {}),
        };
      }
    },
  };
}

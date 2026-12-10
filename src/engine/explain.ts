import { WHITELIST } from '../data/garments';
import { clothing, contrastBand, garmentPieces, outfitLevel, type ContrastBand } from './metrics';
import type { Piece, ResolvedOutfit } from './resolve';
import { capital, hasRole, matches, midSentence, pieceName, type EvalContext } from './rules';
import type { Scored } from './score';
import { strategyOf, type Strategy } from './strategies';

export interface Tags {
  /** The top against the bottom (R2). */
  contrast: ContrastBand;
  /** The outfit's formality level, before colour nudges. */
  level: number;
  /** Holds a canon pair: the top pick can be "The Classic Choice". */
  classic: boolean;
}

export interface Explanation {
  strategy: Strategy;
  /** One sentence from the strategy's template, naming the pieces. */
  reason: string;
  /** The best positive score term's note, as its rule wrote it: the evidence behind the pick. */
  note?: string;
  tags: Tags;
}

const shoes = (o: ResolvedOutfit) => pieceName(o.footwear, { plural: true });

const list = (items: readonly string[]): string =>
  items.length < 2
    ? (items[0] ?? '')
    : `${items.slice(0, -1).join(', ')} and ${items.at(-1) ?? ''}`;

/** "a navy suit", "an optic white formal shirt": every library colour name is said as spelt. */
const an = (name: string): string => `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;

const clause = (note: string): string => midSentence(note.replace(/\.$/, ''));

/** Each piece's sentence name, a suit once, shoes in the plural. */
const names = (pieces: readonly Piece[], o: ResolvedOutfit): string[] =>
  pieces.map((p) => (p === o.footwear ? shoes(o) : pieceName(p)));

function lead(id: Strategy['id'], o: ResolvedOutfit): string {
  const top = pieceName(o.top);
  const bottom = pieceName(o.bottom);
  switch (id) {
    case 'business-classic':
      return `${an(pieceName(o.layer ?? o.bottom))} with ${an(top)} and ${shoes(o)}: the business-formal uniform`;
    case 'high-low': {
      const rule = WHITELIST.find((w) => w.all.every((ref) => matches(ref, garmentPieces(o))));
      const layer = o.layer ? pieceName(o.layer) : top;
      return `${an(layer)} over ${bottom} and ${shoes(o)}: ${clause(rule?.note ?? '')}`;
    }
    case 'denim-anchor':
      return `Denim works like a neutral, so the ${top} sits easily on the ${bottom}`;
    case 'colour-pop': {
      const accent = clothing(o).find((p) => hasRole(p, 'accent')) ?? o.top;
      const rest = garmentPieces(o).filter((p) => p !== accent);
      return `The ${pieceName(accent)} is the only colour; ${list(names(rest, o))} keep everything around it quiet`;
    }
    case 'tonal': {
      const pieces = garmentPieces(o).filter((p) => p !== o.footwear);
      return `The ${list(names(pieces, o))} stay in one colour family, a clear step apart in lightness`;
    }
    case 'high-contrast':
      return `The ${top} against the ${bottom} is a crisp light-dark split`;
    case 'balanced':
      return `The ${top} and ${bottom} sit a moderate step apart in lightness`;
    case 'soft-contrast':
      return `The ${top} and ${bottom} are close in lightness, so the outfit reads soft`;
  }
}

/** The strategies named after a canon pair already say it; their canon note would repeat it. */
const NAMED_BY_CANON: readonly Strategy['id'][] = ['business-classic', 'high-low'];

/** The strategy, a one-sentence reason, its evidence and the rule tags for a scored outfit. */
export function explain(scored: Scored, ctx: EvalContext): Explanation {
  const o = scored.outfit;
  const strategy = strategyOf(o, ctx);
  const best = scored.terms
    .filter(
      (t) =>
        t.score > 0 && t.note && !(t.ruleId === 'canon' && NAMED_BY_CANON.includes(strategy.id)),
    )
    .reduce<(typeof scored.terms)[number] | undefined>(
      (a, t) => (a && a.score >= t.score ? a : t),
      undefined,
    );
  const text = lead(strategy.id, o);
  return {
    strategy,
    reason: `${capital(text)}.`,
    ...(best?.note ? { note: best.note } : {}),
    tags: {
      contrast: contrastBand(o.top.color, o.bottom.color),
      level: Math.round(outfitLevel(o, ctx.occasion).base),
      classic: scored.canon.length > 0,
    },
  };
}

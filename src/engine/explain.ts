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
  /** One sentence from the strategy's template, naming the pieces: `${effect}: ${detail}.` */
  reason: string;
  /** What the outfit does ("Easy contrast"); the screen follows it with the event's phrase (D39). */
  effect: string;
  /** The pieces that do it ("an optic white casual shirt a step lighter than the khaki chinos"). */
  detail: string;
  /** The best positive score term's note, as its rule wrote it: the evidence behind the pick. */
  note?: string;
  /** Every reason in the outfit's favour, strongest first: "Why this works" (canvas R6). */
  notes: string[];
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

/** ", under a navy structured blazer": the jacket the top and bottom sit under, if any (D39). A suit
 * is its own trousers, so it isn't named again. */
function under(o: ResolvedOutfit): string {
  if (!o.layer || o.layer.garment === o.bottom.garment) return '';
  return `, under ${an(pieceName(o.layer))}`;
}

/** The sentence in two parts, the effect and the detail; the screen puts the event between them
 * ("Easy contrast for dinner out: …", D39). */
function parts(id: Strategy['id'], o: ResolvedOutfit): [effect: string, detail: string] {
  const top = pieceName(o.top);
  const bottom = pieceName(o.bottom);
  switch (id) {
    case 'business-classic':
      return [
        'The business-formal uniform',
        `${an(pieceName(o.layer ?? o.bottom))} with ${an(top)} and ${shoes(o)}`,
      ];
    case 'high-low': {
      const rule = WHITELIST.find((w) => w.all.every((ref) => matches(ref, garmentPieces(o))));
      const layer = o.layer ? pieceName(o.layer) : top;
      return [`${capital(an(layer))} over ${bottom} and ${shoes(o)}`, clause(rule?.note ?? '')];
    }
    case 'denim-anchor':
      return ['Denim works as a neutral', `the ${top} sits easily on the ${bottom}`];
    case 'colour-pop': {
      const accent = clothing(o).find((p) => hasRole(p, 'accent')) ?? o.top;
      const rest = garmentPieces(o).filter((p) => p !== accent);
      return [
        'One colour',
        `the ${pieceName(accent)}, with the ${list(names(rest, o))} kept quiet around it`,
      ];
    }
    case 'tonal': {
      const pieces = garmentPieces(o).filter((p) => p !== o.footwear);
      return [
        'One colour family',
        `the ${list(names(pieces, o))}, a clear step apart in lightness`,
      ];
    }
    case 'high-contrast':
      return ['A crisp light-dark split', `the ${top} against the ${bottom}${under(o)}`];
    case 'balanced': {
      const way = o.top.color.oklch[0] > o.bottom.color.oklch[0] ? 'lighter' : 'darker';
      return ['Easy contrast', `${an(top)} a step ${way} than the ${bottom}${under(o)}`];
    }
    case 'soft-contrast':
      return ['Soft and quiet', `the ${top} and ${bottom} are close in lightness${under(o)}`];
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
  const notes = scored.terms
    .filter((t) => t.score > 0 && t.note)
    .sort((a, b) => b.score - a.score)
    .map((t) => t.note ?? '');
  const [effect, detail] = parts(strategy.id, o);
  return {
    strategy,
    reason: `${effect}: ${detail}.`,
    effect,
    detail,
    ...(best?.note ? { note: best.note } : {}),
    notes: [...new Set(notes)],
    tags: {
      contrast: contrastBand(o.top.color, o.bottom.color),
      level: Math.round(outfitLevel(o, ctx.occasion).base),
      classic: scored.canon.length > 0,
    },
  };
}

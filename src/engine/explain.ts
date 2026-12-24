import { WHITELIST } from '../data/garments';
import type { StampId } from '../data/wording';
import { clothing, garmentPieces, outfitLevel } from './metrics';
import type { Piece, ResolvedOutfit } from './resolve';
import { capital, hasRole, matches, midSentence, pieceName, type EvalContext } from './rules';
import type { Scored } from './score';
import { stampOf } from './stamp';
import { strategyOf, type Strategy } from './strategies';

export interface Tags {
  /** The outfit's formality level, before colour nudges. */
  level: number;
  /** The word by the figure's shoulder, for the few outfits that earn one (D85). */
  stamp: StampId | null;
}

export interface Explanation {
  strategy: Strategy;
  /** The reason in two parts, from the strategy's template. What the outfit does ("Easy contrast"): the screen follows it with the event's phrase (D39). */
  effect: string;
  /** The pieces that do it ("an optic white casual shirt a step lighter than the khaki chinos"). */
  detail: string;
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

/** The strategy, a one-sentence reason, its evidence and the rule tags for a scored outfit. */
export function explain(scored: Scored, ctx: EvalContext): Explanation {
  const o = scored.outfit;
  const strategy = strategyOf(o, ctx);
  const notes = scored.terms
    .filter((t) => t.score > 0 && t.note)
    .sort((a, b) => b.score - a.score)
    .map((t) => t.note ?? '');
  const [effect, detail] = parts(strategy.id, o);
  return {
    strategy,
    effect,
    detail,
    notes: [...new Set(notes)],
    tags: {
      level: Math.round(outfitLevel(o, ctx.occasion).base),
      stamp: stampOf(scored, ctx),
    },
  };
}

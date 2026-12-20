/**
 * Enumerates and ranks every outfit that fits a request (CLAUDE.md §7, steps 1–4). Pure; no React.
 *
 * The naive way (resolve each combination, run every gate and score term, sort) is exact but slow:
 * one chosen piece is up to about 630k valid outfits. Instead:
 *  1. Candidates per slot; per-piece rules (outside the event, rare and pick-only colours) are
 *     settled once per candidate.
 *  2. Pair tables for the pairwise gates and the two-garment vetoes, so a partial outfit is
 *     dropped as soon as a pair fails. Longer vetoes and the high-low canon become bitmasks per
 *     candidate; the business-formal canon is a bit per slot (`EveryPiece`).
 *  3. The three-slot clothing rules (restraint, N10, R3, R6a, R12, R13, three accents, tonal, the
 *     white-shirt canon) are folds of their pairs (`Rule.pairFold`): each pair of the layer, top
 *     and bottom gives a word of flags, and a combination's value depends only on the OR of its
 *     three words, evaluated once per distinct word.
 *  4. Every other rule declares what it reads (`Rule.reads`). Rules that read the same things are
 *     grouped and evaluated once per distinct combination of those, by the rule's own code on a
 *     real outfit, then reused from a table. Groups that read at most two clothing slots are
 *     summed into the clothing pair tables up front; groups that read the shoes or a level run
 *     per outfit, merged while their tables stay small, so each outfit does few lookups.
 *  5. Formality levels are memoised in a dense table by the pieces' ranges and colour biases,
 *     and one scratch outfit is reused, so the inner loop builds almost nothing.
 *  6. The sort is lazy: outfits are bucketed into classes of equal score by a counting sort, and
 *     a class is put in tie-break order only when a rank inside it is first read.
 * The result must equal the naive ranking exactly, order and scores: enumerate.test.ts checks it
 * against the one-by-one evaluation, and checks every rule's `reads` by changing what it doesn't.
 */
import { COLORS } from '../data/colors';
import type { ColorId } from '../data/colors';
import { GARMENTS, coveredSlots, suggestedColors } from '../data/garments';
import type { GarmentDef } from '../data/garments';
import { belongs } from './events';
import { GATES } from './gates';
import {
  contrastBand,
  isRare,
  lightness,
  outfitLevel,
  pieceRange,
  tonalBits,
  tonalFromBits,
} from './metrics';
import type { ContrastBand } from './metrics';
import { resolve } from './resolve';
import type { OutfitIds, OutfitLevels, Piece, ResolvedOutfit } from './resolve';
import { ALL_SLOTS, matches } from './rules';
import type { ClothingPair, EvalContext, PairFold, Read, Scope, SlotRead } from './rules';
import { suggestable } from './prefs';
import { SCORE_TERMS, scoreOutfit } from './score';
import type { Scored } from './score';

/** What the user chose for a slot: a garment, optionally its colour, or (layer only) none. */
export type SlotChoice = { garmentId: string; colorId?: ColorId } | 'none';

export interface RankRequest {
  chosen: Partial<Record<SlotRead, SlotChoice>>;
  ctx: EvalContext;
}

export interface Ranked extends Scored {
  /** 0-based position in the full ranked list. */
  rank: number;
}

export interface RankedList {
  readonly size: number;
  /** The score at a rank, without building the outfit. */
  score(rank: number): number;
  /** The top-against-bottom contrast band at a rank, from a table: for filtered paging. */
  band(rank: number): ContrastBand;
  /**
   * The first rank at or after `from` in a band, or null. Skips whole score classes with no
   * outfit in the band, so they are never put in tie-break order.
   */
  nextInBand(band: ContrastBand, from: number): number | null;
  /** The outfit at a rank, resolved but not scored: cheap enough to scan many ranks. */
  outfit(rank: number): ResolvedOutfit;
  /** The outfit at a rank, resolved and scored with its explanation terms. */
  at(rank: number): Ranked;
}

/** Scores closer than this are equal (as in rank.ts). */
const SCORE_EPSILON = 1e-9;
/** Largest memo table per rule group, in entries (8 MB of float64). */
const TABLE_MAX = 1 << 20;
/** The most keys a merged group of per-outfit rules may have (see makeGroups). */
const MERGE_MAX = 1 << 17;
const L = 0;
const T = 1;
const B = 2;
const F = 3;
const SLOT_INDEX: Readonly<Record<SlotRead, number>> = { layer: L, top: T, bottom: B, footwear: F };

const GARMENT_BY_ID = new Map(GARMENTS.map((g) => [g.id, g]));
const GARMENT_ORDER = new Map(GARMENTS.map((g, i) => [g.id, i]));
const COLOR_ORDER = new Map(COLORS.map((c, i) => [c.id as string, i]));
const COLOR_BY_ID = new Map(COLORS.map((c) => [c.id as string, c]));

/** A garment picked as one slot that also fills the bottom: the suit. */
export const isSuitGarment = (g: GarmentDef): boolean =>
  g.slot !== 'bottom' && coveredSlots(g).includes('bottom');

/** A candidate for one slot. `suitBottom` marks the bottom half of a suit (not a garment of its own). */
interface Candidate {
  piece: Piece | null;
  suitBottom: boolean;
}

function piecesFor(slot: SlotRead, garment: GarmentDef, colorId?: ColorId): Piece[] {
  const colors = colorId ? [colorId] : suggestedColors(garment);
  return colors.map((id) => {
    const color = COLOR_BY_ID.get(id);
    if (!color) throw new Error(`Unknown colour "${id}".`);
    return { slot, garment, color };
  });
}

/** The pieces a slot may hold for a choice: the chosen garment (in its colour, or every colour), or every garment. */
export function slotCandidates(slot: SlotRead, choice: SlotChoice | undefined): Piece[] {
  if (choice === 'none') return [];
  if (choice) {
    const garment = GARMENT_BY_ID.get(choice.garmentId);
    if (!garment) throw new Error(`Unknown garment "${choice.garmentId}".`);
    if (garment.slot !== slot) throw new Error(`${garment.name} doesn't go in the ${slot} slot.`);
    return piecesFor(slot, garment, choice.colorId);
  }
  return GARMENTS.filter((g) => g.slot === slot).flatMap((g) => piecesFor(slot, g));
}

/** Is the candidate one of the pieces a scope runs over (metrics: garmentPieces, clothing)? */
const inScope = (scope: Scope, slot: number, c: Candidate): boolean =>
  !!c.piece && (scope === 'garments' ? !c.suitBottom : slot !== F);

// ---------- Rule groups ----------

/** Facts a group can read, and the index each value gets in a memo key. */
const levelIndex = (base: number): number => Math.round(base * 2) - 2; // 1, 1.5 … 5 → 0 … 8
const nudgedIndex = (nudged: number): number => Math.round(nudged * 24) - 24; // multiples of 1/24

/** A rule as the enumerator sees it: what it reads, and its value for an outfit. */
interface Member {
  reads: readonly Read[];
  /** A gate fails (and drops the outfit), a score term adds, a canon part counts. */
  kind: 'gate' | 'score' | 'canon';
  value(o: ResolvedOutfit): number;
}

/** Rules that read the same things, evaluated together and memoised under one key. */
interface Group {
  slots: number[];
  gates: Member[];
  terms: Member[];
  parts: Member[];
  /** Score per key (−Infinity when a gate fails), and canon parts held per key. */
  values: Float64Array | null;
  helds: Uint8Array | null;
  /**
   * Key stride per slot (layer, top, bottom, footwear), level index and nudged index; 0 for
   * what the group doesn't read, so a key is one sum of products.
   */
  s0: number;
  s1: number;
  s2: number;
  s3: number;
  levelStride: number;
  nudgedStride: number;
  /** A group too big to table keeps its last result only. */
  lastKey: number;
  lastValue: number;
  lastHeld: number;
}

/** What a group can read, in key order. */
const READ_ORDER: readonly Read[] = [...ALL_SLOTS, 'level', 'nudged'];

/** The number of keys a group reading these needs. */
function keyCount(reads: readonly Read[], sizes: readonly number[]): number {
  let size = 1;
  for (const s of ALL_SLOTS) if (reads.includes(s)) size *= sizes[SLOT_INDEX[s]] ?? 1;
  if (reads.includes('level')) size *= 9;
  if (reads.includes('nudged')) size *= 97;
  return size;
}

/**
 * Rules grouped by what they read. Groups that run once per outfit (`perOutfit`) are merged
 * while the merged table stays under MERGE_MAX keys: one lookup then serves several groups, and
 * each rule is evaluated on a few more keys, which is far cheaper than a lookup per outfit.
 */
function makeGroups(
  members: readonly Member[],
  sizes: readonly number[],
  perOutfit: (reads: readonly Read[]) => boolean,
): Group[] {
  const sets: { reads: Read[]; rules: Member[] }[] = [];
  for (const m of members) {
    const reads = READ_ORDER.filter((r) => m.reads.includes(r));
    const same = sets.find((set) => set.reads.join() === reads.join());
    if (same) same.rules.push(m);
    else sets.push({ reads, rules: [m] });
  }
  const mergeable = (reads: readonly Read[]): boolean =>
    perOutfit(reads) && keyCount(reads, sizes) <= MERGE_MAX;
  const merged: { reads: Read[]; rules: Member[] }[] = [];
  for (const set of sets) {
    let best: { reads: Read[]; rules: Member[] } | undefined;
    let bestReads: Read[] = [];
    if (mergeable(set.reads)) {
      for (const m of merged) {
        if (!mergeable(m.reads)) continue;
        const union = READ_ORDER.filter((r) => m.reads.includes(r) || set.reads.includes(r));
        if (!mergeable(union)) continue;
        if (!best || keyCount(union, sizes) < keyCount(bestReads, sizes)) {
          best = m;
          bestReads = union;
        }
      }
    }
    if (best) {
      best.reads = bestReads;
      best.rules.push(...set.rules);
    } else {
      merged.push({ reads: set.reads, rules: [...set.rules] });
    }
  }
  return merged.map(({ reads, rules }) => {
    const slots = ALL_SLOTS.filter((s) => reads.includes(s)).map((s) => SLOT_INDEX[s]);
    const strides = [0, 0, 0, 0];
    let size = 1;
    for (const s of slots) {
      strides[s] = size;
      size *= sizes[s] ?? 1;
    }
    const levelStride = reads.includes('level') ? size : 0;
    if (levelStride) size *= 9;
    const nudgedStride = reads.includes('nudged') ? size : 0;
    if (nudgedStride) size *= 97;
    const tabled = size <= TABLE_MAX;
    return {
      slots,
      gates: rules.filter((r) => r.kind === 'gate'),
      terms: rules.filter((r) => r.kind === 'score'),
      parts: rules.filter((r) => r.kind === 'canon'),
      values: tabled ? new Float64Array(size).fill(NaN) : null,
      helds: tabled ? new Uint8Array(size) : null,
      s0: strides[0] ?? 0,
      s1: strides[1] ?? 0,
      s2: strides[2] ?? 0,
      s3: strides[3] ?? 0,
      levelStride,
      nudgedStride,
      lastKey: -1,
      lastValue: 0,
      lastHeld: 0,
    };
  });
}

/** The group's value at a key (−Infinity when a gate fails), evaluated on `o` the first time. */
function groupValue(g: Group, key: number, o: ResolvedOutfit): number {
  const values = g.values;
  if (values) {
    const v = values[key] ?? NaN;
    if (v === v) return v; // not NaN: already evaluated
  } else if (key === g.lastKey) {
    return g.lastValue;
  }
  let value = 0;
  let held = 0;
  if (g.gates.some((r) => r.value(o) !== 0)) {
    value = -Infinity;
  } else {
    for (const r of g.terms) value += r.value(o);
    for (const r of g.parts) held += r.value(o);
  }
  if (values && g.helds) {
    values[key] = value;
    g.helds[key] = held;
  } else {
    g.lastKey = key;
    g.lastValue = value;
    g.lastHeld = held;
  }
  return value;
}

/** The canon parts a group holds at a key (after groupValue has filled it). */
const groupHeld = (g: Group, key: number): number => (g.helds ? (g.helds[key] ?? 0) : g.lastHeld);

// ---------- Clothing by pairs ----------

/** A pair fold placed in the clothing word: its flags start at `shift`. */
interface Placed {
  fold: PairFold;
  shift: number;
  kind: 'gate' | 'score' | 'canon' | 'tonal';
}

/** R4 (tonal), for the tie-break, folded like the rules. */
const TONAL_FOLD: PairFold = {
  width: 2,
  bits: (_pair, a, b) => tonalBits(a, b),
  value: (bits) => Number(tonalFromBits(bits)),
};

/** What a clothing word is worth: score (−Infinity when a gate fails), canon parts held, tonal. */
interface ClothingValue {
  score: number;
  held: number;
  tonal: number;
}

/**
 * The clothing stage (layer, top, bottom) as three pair tables of flag words. A combination's
 * word is the OR of its pairs' words, and every three-slot rule's value depends only on its own
 * flags in that word (Rule.pairFold), so each distinct word is evaluated once. The tables hold
 * word ids, so a combination's value is one array lookup.
 */
function clothingStage(
  folds: readonly Placed[],
  cands: readonly (readonly Candidate[])[],
  ctx: EvalContext,
) {
  const word = (pair: ClothingPair, a: Candidate | undefined, b: Candidate | undefined): number => {
    const bp = b?.piece;
    if (!bp) return 0;
    let w = 0;
    for (const f of folds) w |= f.fold.bits(pair, a?.piece ?? null, bp, ctx) << f.shift;
    return w;
  };
  /** A pair table of word ids (each distinct word once), and the words. */
  const table = (pair: ClothingPair, as: readonly Candidate[], bs: readonly Candidate[]) => {
    const ids = new Int32Array(as.length * bs.length);
    const words: number[] = [];
    const idOf = new Map<number, number>();
    as.forEach((a, i) => {
      bs.forEach((b, j) => {
        const w = word(pair, a, b);
        let id = idOf.get(w);
        if (id === undefined) {
          id = words.length;
          idOf.set(w, id);
          words.push(w);
        }
        ids[i * bs.length + j] = id;
      });
    });
    return { ids, words };
  };
  const [layers = [], tops = [], bottoms = []] = cands;
  const lt = table('layer-top', layers, tops);
  const lb = table('layer-bottom', layers, bottoms);
  const tb = table('top-bottom', tops, bottoms);
  const valueOfWord = (w: number): ClothingValue => {
    const v = { score: 0, held: 0, tonal: 0 };
    for (const f of folds) {
      const x = f.fold.value((w >>> f.shift) & ((1 << f.fold.width) - 1), ctx);
      if (f.kind === 'gate' && x !== 0) v.score = -Infinity;
      else if (f.kind === 'score') v.score += x;
      else if (f.kind === 'canon') v.held += x;
      else if (f.kind === 'tonal') v.tonal = x;
    }
    return v;
  };
  // A combination's value, memoised by its three word ids (by its word alone if that table would
  // be too big); each distinct word is evaluated once.
  const nLB = lb.words.length;
  const nTB = tb.words.length;
  const size = lt.words.length * nLB * nTB;
  const slots = size <= TABLE_MAX ? new Int32Array(size).fill(-1) : null;
  const values: ClothingValue[] = [];
  const byWord = new Map<number, number>();
  const lookUp = (w: number): number => {
    let i = byWord.get(w);
    if (i === undefined) {
      i = values.length;
      values.push(valueOfWord(w));
      byWord.set(w, i);
    }
    return i;
  };
  return {
    lt: lt.ids,
    lb: lb.ids,
    tb: tb.ids,
    valueOf(iLT: number, iLB: number, iTB: number): ClothingValue {
      const k = (iLT * nLB + iLB) * nTB + iTB;
      let i = slots ? (slots[k] ?? -1) : -1;
      if (i < 0) {
        i = lookUp((lt.words[iLT] ?? 0) | (lb.words[iLB] ?? 0) | (tb.words[iTB] ?? 0));
        if (slots) slots[k] = i;
      }
      return values[i] ?? { score: -Infinity, held: 0, tonal: 0 };
    },
  };
}

// ---------- Enumeration ----------

function validate({ chosen }: RankRequest): void {
  const pieces = ALL_SLOTS.filter((s) => {
    const c = chosen[s];
    return c !== undefined && c !== 'none';
  });
  if (!pieces.length) throw new Error('Choose at least one piece to find outfits around.');
  for (const s of ALL_SLOTS) {
    if (chosen[s] === 'none' && s !== 'layer') throw new Error(`Only the layer can be none.`);
  }
  const layer = chosen.layer;
  const suit = layer && layer !== 'none' && GARMENT_BY_ID.get(layer.garmentId);
  if (suit && isSuitGarment(suit) && chosen.bottom) {
    throw new Error('A suit brings its own trousers; leave the bottom free.');
  }
}

export function rankAll(request: RankRequest): RankedList {
  validate(request);
  const { chosen, ctx } = request;

  // 1. Candidates. The layer may be empty; each suit brings its own bottom candidate.
  const layerPieces = slotCandidates('layer', chosen.layer).filter(
    (p) => !(chosen.bottom && isSuitGarment(p.garment)),
  );
  const cands: Candidate[][] = [
    [
      ...(chosen.layer ? [] : [{ piece: null, suitBottom: false }]),
      ...(chosen.layer === 'none' ? [{ piece: null, suitBottom: false }] : []),
      ...layerPieces.map((piece) => ({ piece, suitBottom: false })),
    ],
    slotCandidates('top', chosen.top).map((piece) => ({ piece, suitBottom: false })),
    slotCandidates('bottom', chosen.bottom).map((piece) => ({ piece, suitBottom: false })),
    slotCandidates('footwear', chosen.footwear).map((piece) => ({ piece, suitBottom: false })),
  ];

  // The event and the preferences narrow what is suggested (prefs.ts), without touching a score.
  ALL_SLOTS.forEach((slot, s) => {
    cands[s] = (cands[s] ?? []).filter((c) => suggestable(slot, chosen[slot], c.piece, ctx));
  });

  // Per-piece gates drop candidates; per-piece score terms become a score per candidate.
  const pieceGates = GATES.filter((g) => g.perPiece);
  const keep = (slot: number, c: Candidate): boolean =>
    pieceGates.every(
      (g) =>
        !g.perPiece ||
        !inScope(g.perPiece.scope, slot, c) ||
        !c.piece ||
        g.perPiece.value(c.piece, ctx) === 0,
    );
  for (let s = 0; s < 4; s++) cands[s] = (cands[s] ?? []).filter((c) => keep(s, c));

  const layers = cands[L] ?? [];
  const suitBottomOf = new Int32Array(layers.length).fill(-1);
  const bottoms = cands[B] ?? [];
  const plainBottoms = bottoms.map((_, i) => i);
  layers.forEach((c, i) => {
    if (c.piece && isSuitGarment(c.piece.garment)) {
      suitBottomOf[i] = bottoms.length;
      bottoms.push({ piece: { ...c.piece, slot: 'bottom' }, suitBottom: true });
    }
  });
  const sizes = cands.map((c) => c.length);
  if (sizes.some((n) => n > 255)) throw new Error('Too many candidates in one slot.');
  if (sizes.some((size) => size === 0)) return emptyList();

  const pieceTerms = SCORE_TERMS.filter((t) => t.perPiece);
  const unary = cands.map((list, s) =>
    Float64Array.from(list, (c) =>
      pieceTerms.reduce(
        (sum, t) =>
          t.perPiece && c.piece && inScope(t.perPiece.scope, s, c)
            ? sum + t.perPiece.value(c.piece, ctx)
            : sum,
        0,
      ),
    ),
  );

  // 2. "All of these garments" rules (vetoes, the high-low canon) as bitmasks: a bit per ref,
  // a mask per candidate of the refs it matches; a list holds when its bits are all present.
  // Vetoes and canon parts use separate masks, so the canon's stays small enough to index.
  const refLists = (lists: readonly (readonly string[])[], next: () => number) =>
    lists.map((list) => list.map((ref) => ({ ref, bit: next() })));
  const maskFor = (
    refs: readonly { ref: string; bit: number }[],
    counts: (p: Piece) => boolean = () => true,
  ) =>
    cands.map((list, s) =>
      Int32Array.from(list, (c) =>
        c.piece && inScope('garments', s, c) && counts(c.piece)
          ? refs.reduce((m, r) => (c.piece && matches(r.ref, [c.piece]) ? m | r.bit : m), 0)
          : 0,
      ),
    );
  let vetoBits = 0;
  const vetoLists = GATES.filter((g) => g.allOf).flatMap((g) =>
    refLists(g.allOf ?? [], () => 1 << vetoBits++),
  );
  if (vetoBits > 31) throw new Error('Too many veto refs for one bitmask.');
  const refMask = maskFor(vetoLists.flat());
  const maskOf = (list: readonly { bit: number }[]): number => list.reduce((m, r) => m | r.bit, 0);

  // The canon's parts by mask: high-low by refs; an every-piece part by a bit per slot, set on
  // the candidates that pass that slot's test (it holds when all four are set, at its level).
  const canon = SCORE_TERMS.find((t) => t.counts)?.counts;
  let canonBits = 0;
  const nextCanonBit = () => 1 << canonBits++;
  const canonLists = (canon?.parts ?? [])
    .filter((p) => p.allOf)
    .map((p) => refLists(p.allOf ?? [], nextCanonBit));
  const everyParts = (canon?.parts ?? []).flatMap((p) =>
    p.everyPiece ? [{ every: p.everyPiece, bits: [0, 1, 2, 3].map(nextCanonBit) }] : [],
  );
  if (canonBits > 16) throw new Error('Too many canon conditions for one table.');
  const canonMask = maskFor(canonLists.flat(2), (p) => belongs(p, ctx)).map((masks, s) =>
    masks.map((m, i) => {
      const piece = cands[s]?.[i]?.piece ?? null;
      const slot = ALL_SLOTS[s] ?? 'layer';
      return everyParts.reduce(
        (acc, e) => (e.every.pieces[slot](piece, ctx) ? acc | (e.bits[s] ?? 0) : acc),
        m,
      );
    }),
  );
  /** The high-low parts held, by canon mask. */
  const allOfHeld = Uint8Array.from({ length: 1 << canonBits }, (_, m) => {
    return canonLists.filter((lists) => lists.some((l) => (m & maskOf(l)) === maskOf(l))).length;
  });
  const everyChecks = everyParts.map((e) => ({
    mask: e.bits.reduce((a, b) => a | b, 0),
    level: e.every.level,
  }));

  // A veto of two refs is a pair condition (the refs met by two pieces, or by one piece alone),
  // so it goes into the pair tables below; only the longer vetoes are checked per outfit.
  const pairVetoes = Int32Array.from(vetoLists.filter((l) => l.length <= 2).map(maskOf));
  const vetoMasks = vetoLists.filter((l) => l.length > 2).map(maskOf);
  // 3. Pair tables: compat[a][b][i * sizes[b] + j] is 1 when every pairwise gate and two-ref
  // veto passes.
  const pairGates = GATES.filter((g) => g.perPair);
  const compat: Uint8Array[][] = [];
  for (let a = 0; a < 4; a++) {
    compat[a] = [];
    for (let b = a + 1; b < 4; b++) {
      const ca = cands[a] ?? [];
      const cb = cands[b] ?? [];
      const table = new Uint8Array(ca.length * cb.length).fill(1);
      ca.forEach((x, i) => {
        cb.forEach((y, j) => {
          const m = (refMask[a]?.[i] ?? 0) | (refMask[b]?.[j] ?? 0);
          if (pairVetoes.some((v) => (m & v) === v)) {
            table[i * cb.length + j] = 0;
            return;
          }
          for (const g of pairGates) {
            const pp = g.perPair;
            if (!pp || !x.piece || !y.piece) continue;
            if (!inScope(pp.scope, a, x) || !inScope(pp.scope, b, y)) continue;
            if (pp.fails(x.piece, y.piece, ctx)) {
              table[i * cb.length + j] = 0;
              break;
            }
          }
        });
      });
      (compat[a] ?? [])[b] = table;
    }
  }

  // Rules over the three clothing slots, by pairs (pair tables of flag words).
  const placed: Placed[] = [];
  let shift = 0;
  const place = (fold: PairFold, kind: Placed['kind']) => {
    placed.push({ fold, shift, kind });
    shift += fold.width;
  };
  for (const g of GATES) if (g.pairFold) place(g.pairFold, 'gate');
  for (const t of SCORE_TERMS) if (t.pairFold) place(t.pairFold, 'score');
  for (const p of canon?.parts ?? []) if (p.pairFold) place(p.pairFold, 'canon');
  place(TONAL_FOLD, 'tonal');
  if (shift > 31) throw new Error('Too many clothing flags for one word.');
  const stage = clothingStage(placed, [cands[L] ?? [], cands[T] ?? [], bottoms], ctx);

  // Every other rule, grouped by what it reads.
  const members: Member[] = [
    ...GATES.filter((g) => !g.perPair && !g.perPiece && !g.allOf && !g.pairFold).map(
      (g): Member => ({
        reads: g.reads,
        kind: 'gate',
        value: (o) => Number(!g.evaluate(o, ctx).pass),
      }),
    ),
    ...SCORE_TERMS.filter((t) => !t.perPiece && !t.counts && !t.pairFold).map((t): Member => ({
      reads: t.reads,
      kind: 'score',
      value: (o) => (t.scoreOf ? t.scoreOf(o, ctx) : t.evaluate(o, ctx).score),
    })),
    ...(canon?.parts ?? [])
      .filter((p) => !p.allOf && !p.pairFold && !p.everyPiece)
      .map((p): Member => ({
        reads: p.reads,
        kind: 'canon',
        value: (o) => Number(p.holds(o, ctx)),
      })),
  ];
  // Groups that read neither the shoes nor a level are the same for every shoe: they are taken
  // once per layer, top and bottom, and their gates can drop that partial outfit early.
  const perOutfit = (reads: readonly Read[]): boolean =>
    reads.includes('footwear') || reads.includes('level') || reads.includes('nudged');
  const groups = makeGroups(members, sizes, perOutfit);
  const outer = (g: Group): boolean => !g.slots.includes(F) && !g.levelStride && !g.nudgedStride;
  /** The clothing pair a shoe-free group fits in (L + T, L + B or T + B), or -1 for all three. */
  const pairOf = (g: Group): number =>
    !g.slots.includes(B) ? L + T : !g.slots.includes(T) ? L + B : !g.slots.includes(L) ? T + B : -1;
  const pairGroups = groups.filter((g) => outer(g) && pairOf(g) >= 0);
  const outerGroups = groups.filter((g) => outer(g) && pairOf(g) < 0);
  const innerGroups = groups.filter((g) => !outer(g));

  // 4. Formality levels, memoised in a dense table by each counted piece's class: its range and
  // colour bias (a missing layer and a suit's bottom half count as class 0).
  const levelClass = cands.map((list) => {
    const ids = new Map<string, number>();
    return Int32Array.from(list, (c) => {
      if (!c.piece || c.suitBottom) return 0;
      const { min, max } = pieceRange(c.piece);
      const sig = [min, max, c.piece.color.formalityBias].join(',');
      if (!ids.has(sig)) ids.set(sig, ids.size + 1);
      return ids.get(sig) ?? 0;
    });
  });
  const kT = Math.max(...(levelClass[T] ?? [0])) + 1;
  const kB = Math.max(...(levelClass[B] ?? [0])) + 1;
  const kF = Math.max(...(levelClass[F] ?? [0])) + 1;
  const kL = Math.max(...(levelClass[L] ?? [0])) + 1;
  const levelIds = new Int32Array(kL * kT * kB * kF).fill(-1);
  /** Each distinct level found: the levels, and their key indices for level and nudged groups. */
  const levelList: { levels: OutfitLevels; level: number; nudged: number }[] = [];

  // Tie-break data per candidate (mirrors rank.ts tieBreak; the differential test checks it).
  const rareCount = cands.map((list, s) =>
    Int32Array.from(list, (c) => (c.piece && inScope('garments', s, c) && isRare(c.piece) ? 1 : 0)),
  );
  const garmentOrder = cands.map((list) =>
    Int32Array.from(list, (c) => (c.piece ? (GARMENT_ORDER.get(c.piece.garment.id) ?? 0) : -1)),
  );
  const colorOrder = cands.map((list) =>
    Int32Array.from(list, (c) => (c.piece ? (COLOR_ORDER.get(c.piece.color.id) ?? 0) : -1)),
  );
  const shoeL = Float64Array.from(cands[F] ?? [], (c) => (c.piece ? lightness(c.piece.color) : 0));

  // 5. The scratch outfit, reused for every combination.
  const first = (s: number): Piece => {
    const p = cands[s]?.find((c) => c.piece)?.piece;
    if (!p) throw new Error('No candidate.');
    return p;
  };
  const scratch: ResolvedOutfit = {
    layer: null,
    top: first(T),
    bottom: first(B),
    footwear: first(F),
    key: '',
  };

  // 6. The groups that read at most two clothing slots, and the per-piece clothing scores, summed
  // up front into the three clothing pair tables. A gate that fails clears the pair from the
  // compatibility table, so the loop never reaches it. Groups that read all three stay lazy.
  const tops = cands[T] ?? [];
  const layerOfSuitBottom = new Int32Array(bottoms.length).fill(-1);
  suitBottomOf.forEach((bi, li) => {
    if (bi >= 0) layerOfSuitBottom[bi] = li;
  });
  /** Puts candidate i of slot s in the scratch outfit, keeping a suit's two halves together. */
  const seat = (s: number, i: number): void => {
    if (s === L) {
      scratch.layer = layers[i]?.piece ?? null;
      const bi = suitBottomOf[i] ?? -1;
      if (bi >= 0) scratch.bottom = bottoms[bi]?.piece ?? scratch.bottom;
    } else if (s === T) {
      scratch.top = tops[i]?.piece ?? scratch.top;
    } else if (s === B) {
      scratch.bottom = bottoms[i]?.piece ?? scratch.bottom;
      const li = layerOfSuitBottom[i] ?? -1;
      if (li >= 0) scratch.layer = layers[li]?.piece ?? null;
    }
  };
  const sameSuit = (li: number, bi: number): boolean =>
    (suitBottomOf[li] ?? -1) === bi || ((suitBottomOf[li] ?? -1) < 0 && !bottoms[bi]?.suitBottom);
  const pairTable = (a: number, b: number, extra: (i: number, j: number) => number) => {
    const na = cands[a]?.length ?? 0;
    const nb = cands[b]?.length ?? 0;
    const ok = compat[a]?.[b] ?? new Uint8Array(0);
    const here = pairGroups.filter((g) => pairOf(g) === a + b);
    const score = new Float64Array(na * nb);
    const held = new Uint8Array(na * nb);
    // These groups read no level (their reads say so; the fuzz test checks it), so any level
    // will do, and it saves the rules working one out.
    scratch.levels = { occasion: ctx.occasion, base: 3, nudged: 3 };
    for (let i = 0; i < na; i++) {
      for (let j = 0; j < nb; j++) {
        const k = i * nb + j;
        if (!ok[k]) continue;
        if (a === L && b === B && !sameSuit(i, j)) continue;
        seat(a, i);
        seat(b, j);
        let v = extra(i, j);
        let h = 0;
        for (const g of here) {
          const key = i * (a === L ? g.s0 : g.s1) + j * (b === T ? g.s1 : g.s2);
          const x = groupValue(g, key, scratch);
          v += x;
          if (g.parts.length) h += groupHeld(g, key);
        }
        if (v === -Infinity) ok[k] = 0;
        score[k] = v;
        held[k] = h;
      }
    }
    return { score, held };
  };
  const [unaryL, unaryT, unaryB, unaryF] = unary;
  const pairLT = pairTable(L, T, (i, j) => (unaryL?.[i] ?? 0) + (unaryT?.[j] ?? 0));
  const pairLB = pairTable(L, B, () => 0);
  const pairTB = pairTable(T, B, (_, j) => unaryB?.[j] ?? 0);

  let n = 0;
  // Room for every combination the loop can visit (a suit has one bottom), capped at 2^20 (about
  // 13 MB, more than the largest valid list needs); grow() covers anything past it.
  const plainLayers = suitBottomOf.filter((bi) => bi < 0).length;
  const visits =
    (plainLayers * plainBottoms.length + (layers.length - plainLayers)) *
    (cands[T]?.length ?? 0) *
    (cands[F]?.length ?? 0);
  const capacity = Math.max(1, Math.min(visits, 1 << 20));
  let packed = new Uint32Array(capacity);
  let scores = new Float64Array(capacity);
  let tonal = new Uint8Array(capacity);

  const shoes = cands[F] ?? [];
  const nT = tops.length;
  const nB = bottoms.length;
  const nF = shoes.length;
  const none = new Uint8Array(0);
  const cLT = compat[L]?.[T] ?? none;
  const cLB = compat[L]?.[B] ?? none;
  const cLF = compat[L]?.[F] ?? none;
  const cTB = compat[T]?.[B] ?? none;
  const cTF = compat[T]?.[F] ?? none;
  const cBF = compat[B]?.[F] ?? none;
  const [maskL, maskT, maskB, maskF] = refMask;
  const [canonL, canonT, canonB, canonF] = canonMask;
  const [lcL, lcT, lcB, lcF] = levelClass;
  // The longer vetoes, checked once with the clothing, then per shoe. A veto needing a ref that no
  // clothing candidate matches can only be met with a shoe that matches it, so each shoe checks
  // just the vetoes it could complete (exact: the others can't be met).
  let clothingBits = 0;
  for (const masks of [maskL, maskT, maskB]) for (const m of masks ?? []) clothingBits |= m;
  const clothingVetoes = Int32Array.from(vetoMasks.filter((v) => (v & ~clothingBits) === 0));
  const shoeVetoes = Array.from(shoes, (_, fi) =>
    Int32Array.from(vetoMasks.filter((v) => (v & ~clothingBits & ~(maskF?.[fi] ?? 0)) === 0)),
  );
  const isVetoed = (m: number, vetoes: Int32Array): boolean => {
    for (const v of vetoes) if ((m & v) === v) return true;
    return false;
  };
  const nOuter = outerGroups.length;
  const nInner = innerGroups.length;
  /** Each inner group's key share from the layer, top and bottom (and from the first two). */
  const partial = new Int32Array(nInner);
  const partialLT = new Int32Array(nInner);

  for (let li = 0; li < layers.length; li++) {
    scratch.layer = layers[li]?.piece ?? null;
    const suitBottom = suitBottomOf[li] ?? -1;
    const bottomChoices = suitBottom >= 0 ? [suitBottom] : plainBottoms;
    for (let ti = 0; ti < nT; ti++) {
      if (!cLT[li * nT + ti]) continue;
      scratch.top = tops[ti]?.piece ?? scratch.top;
      const wLT = stage.lt[li * nT + ti] ?? 0;
      const sLT = pairLT.score[li * nT + ti] ?? 0;
      const hLT = pairLT.held[li * nT + ti] ?? 0;
      const maskLT = (maskL?.[li] ?? 0) | (maskT?.[ti] ?? 0);
      const canonLT = (canonL?.[li] ?? 0) | (canonT?.[ti] ?? 0);
      const levelLT = ((lcL?.[li] ?? 0) * kT + (lcT?.[ti] ?? 0)) * kB;
      for (let k = 0; k < nInner; k++) {
        const g = innerGroups[k];
        if (g) partialLT[k] = li * g.s0 + ti * g.s1;
      }
      for (const bi of bottomChoices) {
        if (!cLB[li * nB + bi] || !cTB[ti * nB + bi]) continue;
        const clothingMask = maskLT | (maskB?.[bi] ?? 0);
        if (isVetoed(clothingMask, clothingVetoes)) continue;
        const clothingCanon = canonLT | (canonB?.[bi] ?? 0);
        // The clothing stage: the three-slot rules by their pair words, the pair tables, then the
        // groups that read all three clothing slots. None of it depends on the shoe.
        const folded = stage.valueOf(wLT, stage.lb[li * nB + bi] ?? 0, stage.tb[ti * nB + bi] ?? 0);
        if (folded.score === -Infinity) continue;
        scratch.bottom = bottoms[bi]?.piece ?? scratch.bottom;
        let clothingScore =
          sLT +
          (pairLB.score[li * nB + bi] ?? 0) +
          (pairTB.score[ti * nB + bi] ?? 0) +
          folded.score;
        let clothingHeld =
          folded.held + hLT + (pairLB.held[li * nB + bi] ?? 0) + (pairTB.held[ti * nB + bi] ?? 0);
        let dropped = false;
        for (let k = 0; k < nOuter; k++) {
          const g = outerGroups[k];
          if (!g) continue;
          const key = li * g.s0 + ti * g.s1 + bi * g.s2;
          const v = groupValue(g, key, scratch);
          if (v === -Infinity) {
            dropped = true;
            break;
          }
          clothingScore += v;
          if (g.parts.length) clothingHeld += groupHeld(g, key);
        }
        if (dropped) continue;
        for (let k = 0; k < nInner; k++) {
          const g = innerGroups[k];
          if (g) partial[k] = (partialLT[k] ?? 0) + bi * g.s2;
        }
        const levelRow = (levelLT + (lcB?.[bi] ?? 0)) * kF;

        for (let fi = 0; fi < nF; fi++) {
          if (!cLF[li * nF + fi] || !cTF[ti * nF + fi] || !cBF[bi * nF + fi]) continue;
          const mask = clothingMask | (maskF?.[fi] ?? 0);
          if (isVetoed(mask, shoeVetoes[fi] ?? clothingVetoes)) continue;
          scratch.footwear = shoes[fi]?.piece ?? scratch.footwear;

          const levelKey = levelRow + (lcF?.[fi] ?? 0);
          let id = levelIds[levelKey] ?? -1;
          if (id < 0) {
            delete scratch.levels;
            const { base, nudged } = outfitLevel(scratch, ctx.occasion);
            id = levelList.length;
            levelList.push({
              levels: { occasion: ctx.occasion, base, nudged },
              level: levelIndex(base),
              nudged: nudgedIndex(nudged),
            });
            levelIds[levelKey] = id;
          }
          const lv = levelList[id];
          if (!lv) continue;
          scratch.levels = lv.levels;

          let score = clothingScore + (unaryF?.[fi] ?? 0);
          const canonM = clothingCanon | (canonF?.[fi] ?? 0);
          let held = clothingHeld + (allOfHeld[canonM] ?? 0);
          for (const e of everyChecks) {
            if ((canonM & e.mask) === e.mask && lv.levels.base === e.level) held++;
          }
          for (let k = 0; k < nInner; k++) {
            const g = innerGroups[k];
            if (!g) continue;
            const key =
              (partial[k] ?? 0) + fi * g.s3 + lv.level * g.levelStride + lv.nudged * g.nudgedStride;
            const v = groupValue(g, key, scratch);
            if (v === -Infinity) {
              dropped = true;
              break;
            }
            score += v;
            if (g.parts.length) held += groupHeld(g, key);
          }
          if (dropped) {
            dropped = false;
            continue;
          }
          if (canon && held) score += canon.score(held);

          if (n === packed.length) {
            packed = grow(packed);
            scores = grow(scores);
            tonal = grow(tonal);
          }
          packed[n] = (li | (ti << 8) | (bi << 16) | (fi << 24)) >>> 0;
          scores[n] = score;
          tonal[n] = folded.tonal;
          n++;
        }
      }
    }
  }

  // Sort, lazily. Outfits go into classes of equal score (within SCORE_EPSILON), best first, by a
  // counting sort; a class is put in tie-break order (rank.ts: non-tonal, darker shoe, fewer rare
  // colours, library order) only when a rank inside it is first read. The first screen and the
  // pages near the top touch a few small classes, so most of the list is never tie-broken.
  const part = (p: number, s: number): number => (p >>> (8 * s)) & 255;
  // Each distinct score gets an id (one map lookup per outfit); the ids are then put in score
  // order and merged into classes.
  const { valueId, valueOfId, countOfId } = distinctScores(scores, n);
  const byValue = valueOfId
    .map((_, id) => id)
    .sort((a, b) => (valueOfId[b] ?? 0) - (valueOfId[a] ?? 0));
  const classOfId = new Int32Array(valueOfId.length);
  const classStart: number[] = [];
  let classes = -1;
  // A class holds the scores within SCORE_EPSILON of its highest, so scores can't drift down a
  // class one small step at a time.
  let classTop = Infinity;
  let filled = 0;
  for (const id of byValue) {
    const x = valueOfId[id] ?? 0;
    if (classes < 0 || classTop - x > SCORE_EPSILON) {
      classStart[++classes] = filled;
      classTop = x;
    }
    classOfId[id] = classes;
    filled += countOfId[id] ?? 0;
  }
  classStart.push(n);
  const order = new Uint32Array(n);
  const cursor = Int32Array.from(classStart);
  for (let i = 0; i < n; i++) {
    const c = classOfId[valueId[i] ?? 0] ?? 0;
    order[cursor[c] ?? 0] = i;
    cursor[c] = (cursor[c] ?? 0) + 1;
  }

  const lightnesses = [...new Set(shoeL)].sort((a, b) => a - b);
  const shoeRank = Int32Array.from(shoeL, (l) => lightnesses.indexOf(l));
  const G = GARMENTS.length + 1;
  const C = COLORS.length + 1;
  /** The tie-break as two exact integers: smaller comes first. */
  const tieKeys = (i: number): [hi: number, lo: number] => {
    const p = packed[i] ?? 0;
    let rare = 0;
    let garments = 0;
    let colors = 0;
    for (let s = 0; s < 4; s++) {
      rare += rareCount[s]?.[part(p, s)] ?? 0;
      garments = garments * G + (garmentOrder[s]?.[part(p, s)] ?? 0) + 1;
      colors = colors * C + (colorOrder[s]?.[part(p, s)] ?? 0) + 1;
    }
    const shoe = shoeRank[part(p, F)] ?? 0;
    return [(((tonal[i] ?? 0) * lightnesses.length + shoe) * 5 + rare) * G ** 4 + garments, colors];
  };
  const ordered = new Uint8Array(classStart.length);
  /** The class holding a rank (binary search over the class starts). */
  const classAt = (rank: number): number => {
    let lo = 0;
    let hi = classStart.length - 2;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if ((classStart[mid] ?? 0) <= rank) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  const indexAt = (rank: number): number => {
    const c = classAt(rank);
    if (!ordered[c]) {
      ordered[c] = 1;
      const from = classStart[c] ?? 0;
      const members = order.subarray(from, classStart[c + 1] ?? n);
      if (members.length > 1) {
        const keys = new Map<number, [number, number]>();
        for (const i of members) keys.set(i, tieKeys(i));
        members.sort((a, b) => {
          const ka = keys.get(a) ?? [0, 0];
          const kb = keys.get(b) ?? [0, 0];
          return ka[0] - kb[0] || ka[1] - kb[1];
        });
      }
    }
    return order[rank] ?? 0;
  };

  const idsOf = (p: number): OutfitIds => {
    const ids = (c: Candidate | undefined): readonly [string, string] | null =>
      c?.piece ? [c.piece.garment.id, c.piece.color.id] : null;
    const bottom = bottoms[part(p, B)];
    const top = ids(tops[part(p, T)]);
    const footwear = ids(shoes[part(p, F)]);
    if (!top || !footwear) throw new Error('Incomplete outfit.');
    return {
      layer: ids(layers[part(p, L)]),
      top,
      bottom: bottom?.suitBottom ? null : ids(bottom),
      footwear,
    };
  };

  const BANDS: readonly ContrastBand[] = ['high', 'balanced', 'soft'];
  const bandOf = new Uint8Array(tops.length * bottoms.length);
  tops.forEach((t, i) => {
    bottoms.forEach((b, j) => {
      if (t.piece && b.piece)
        bandOf[i * bottoms.length + j] = BANDS.indexOf(contrastBand(t.piece.color, b.piece.color));
    });
  });

  const bandAt = (rank: number): number => {
    const p = packed[indexAt(rank)] ?? 0;
    return bandOf[part(p, T) * bottoms.length + part(p, B)] ?? 0;
  };
  /** Per score class, a bit per band it holds; built on the first filtered read. */
  let classBands: Uint8Array | null = null;
  const bandsOfClass = (): Uint8Array => {
    if (classBands) return classBands;
    classBands = new Uint8Array(classStart.length);
    for (let i = 0; i < n; i++) {
      const p = packed[i] ?? 0;
      const c = classOfId[valueId[i] ?? 0] ?? 0;
      classBands[c] =
        (classBands[c] ?? 0) | (1 << (bandOf[part(p, T) * bottoms.length + part(p, B)] ?? 0));
    }
    return classBands;
  };

  const check = (rank: number): void => {
    if (!Number.isInteger(rank) || rank < 0 || rank >= n) {
      throw new RangeError(`No outfit at rank ${String(rank)}.`);
    }
  };
  return {
    size: n,
    score: (rank) => {
      check(rank);
      return scores[indexAt(rank)] ?? 0;
    },
    band(rank) {
      check(rank);
      return BANDS[bandAt(rank)] ?? 'high';
    },
    nextInBand(band, from) {
      if (from !== n) check(from);
      const want = BANDS.indexOf(band);
      const bits = bandsOfClass();
      for (let r = from; r < n;) {
        const c = classAt(r);
        if (!((bits[c] ?? 0) & (1 << want))) {
          r = classStart[c + 1] ?? n;
          continue;
        }
        if (bandAt(r) === want) return r;
        r++;
      }
      return null;
    },
    outfit(rank) {
      check(rank);
      return resolve(idsOf(packed[indexAt(rank)] ?? 0));
    },
    at(rank) {
      check(rank);
      return { ...scoreOutfit(resolve(idsOf(packed[indexAt(rank)] ?? 0)), ctx), rank };
    },
  };
}

/** Gives each distinct score an id, in one pass: each outfit's id, and each id's score and count. */
function distinctScores(scores: Float64Array, n: number) {
  const idOf = new Map<number, number>();
  const valueOfId: number[] = [];
  const countOfId: number[] = [];
  const valueId = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const x = scores[i] ?? 0;
    let id = idOf.get(x);
    if (id === undefined) {
      id = valueOfId.length;
      idOf.set(x, id);
      valueOfId.push(x);
      countOfId.push(0);
    }
    valueId[i] = id;
    countOfId[id] = (countOfId[id] ?? 0) + 1;
  }
  return { valueId, valueOfId, countOfId };
}

function grow<A extends Uint32Array | Float64Array | Uint8Array>(a: A): A {
  const next = new (a.constructor as new (n: number) => A)(a.length * 2);
  next.set(a);
  return next;
}

function emptyList(): RankedList {
  return {
    size: 0,
    score: () => {
      throw new RangeError('The list is empty.');
    },
    band: () => {
      throw new RangeError('The list is empty.');
    },
    nextInBand: (_band, from) => {
      if (from !== 0) throw new RangeError(`No outfit at rank ${String(from)}.`);
      return null;
    },
    outfit: () => {
      throw new RangeError('The list is empty.');
    },
    at: () => {
      throw new RangeError('The list is empty.');
    },
  };
}

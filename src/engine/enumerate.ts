/**
 * Enumerates and ranks every outfit that fits a request (CLAUDE.md §7, steps 1–4). Pure; no React.
 *
 * The naive way (resolve each combination, run every gate and score term, sort) is exact but slow:
 * one chosen piece is up to about 630k valid outfits. Instead:
 *  1. Candidates per slot; per-piece rules (outside the event, rare and pick-only colours) are
 *     settled once per candidate.
 *  2. Pair tables for the pairwise gates, so a partial outfit is dropped as soon as a pair fails.
 *  3. "All of these garments" rules (vetoes, the high-low canon) become bitmasks per candidate.
 *  4. Every other rule declares what it reads (`Rule.reads`). Rules that read the same things are
 *     grouped and evaluated once per distinct combination of those, by the rule's own code on a
 *     real outfit, then reused from a table. Groups that don't read the shoes or a level run once
 *     per layer, top and bottom, outside the shoe loop.
 *  5. Formality levels are memoised by the pieces' ranges and colour biases, and one scratch
 *     outfit is reused, so the inner loop builds almost nothing.
 * The result must equal the naive ranking exactly, order and scores: enumerate.test.ts checks it
 * against the one-by-one evaluation, and checks every rule's `reads` by changing what it doesn't.
 */
import { COLORS } from '../data/colors';
import type { ColorId } from '../data/colors';
import { GARMENTS, coveredSlots, suggestedColors } from '../data/garments';
import type { GarmentDef } from '../data/garments';
import { GATES } from './gates';
import { isRare, isTonal, lightness, outfitLevel, pieceRange } from './metrics';
import { resolve } from './resolve';
import type { OutfitIds, OutfitLevels, Piece, ResolvedOutfit } from './resolve';
import { ALL_SLOTS, matches } from './rules';
import type { EvalContext, Read, Scope, SlotRead } from './rules';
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
  /** The outfit at a rank, resolved and scored with its explanation terms. */
  at(rank: number): Ranked;
}

/** Scores closer than this are equal (as in rank.ts). */
const SCORE_EPSILON = 1e-9;
/** Largest memo table per rule group, in entries (8 MB of float64). */
const TABLE_MAX = 1 << 20;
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
const isSuitGarment = (g: GarmentDef): boolean =>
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

function slotCandidates(slot: SlotRead, choice: SlotChoice | undefined): Piece[] {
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
  level: boolean;
  nudged: boolean;
  gates: Member[];
  terms: Member[];
  parts: Member[];
  /** Score per key (−Infinity when a gate fails), and canon parts held per key. */
  values: Float64Array | null;
  helds: Uint8Array | null;
  /** Key stride per slot (layer, top, bottom, footwear); 0 for a slot it doesn't read. */
  s0: number;
  s1: number;
  s2: number;
  s3: number;
  levelStride: number;
  nudgedStride: number;
  lastKey: number;
  lastValue: number;
  lastHeld: number;
}

function makeGroups(members: readonly Member[], sizes: readonly number[]): Group[] {
  const bySignature = new Map<string, Member[]>();
  for (const m of members) {
    const sig = [...new Set(m.reads)].sort().join(',');
    bySignature.set(sig, [...(bySignature.get(sig) ?? []), m]);
  }
  return [...bySignature.values()].map((rules) => {
    const reads = rules[0]?.reads ?? [];
    const slots = ALL_SLOTS.filter((s) => reads.includes(s)).map((s) => SLOT_INDEX[s]);
    const level = reads.includes('level');
    const nudged = reads.includes('nudged');
    const strides = [0, 0, 0, 0];
    let size = 1;
    for (const s of slots) {
      strides[s] = size;
      size *= sizes[s] ?? 1;
    }
    const levelStride = size;
    if (level) size *= 9;
    const nudgedStride = size;
    if (nudged) size *= 97;
    const tabled = size <= TABLE_MAX;
    return {
      slots,
      level,
      nudged,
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

/** The running total for one outfit. */
interface Acc {
  score: number;
  held: number;
}

function evaluateGroup(g: Group, o: ResolvedOutfit): [value: number, held: number] {
  if (g.gates.some((r) => r.value(o) !== 0)) return [-Infinity, 0];
  let value = 0;
  for (const r of g.terms) value += r.value(o);
  let held = 0;
  for (const r of g.parts) held += r.value(o);
  return [value, held];
}

/** Adds the group's share for the outfit at these indices; false when one of its gates fails. */
function addGroup(
  g: Group,
  idx: Int32Array,
  levels: OutfitLevels,
  o: ResolvedOutfit,
  acc: Acc,
): boolean {
  let key =
    (idx[0] ?? 0) * g.s0 + (idx[1] ?? 0) * g.s1 + (idx[2] ?? 0) * g.s2 + (idx[3] ?? 0) * g.s3;
  if (g.level) key += levelIndex(levels.base) * g.levelStride;
  if (g.nudged) key += nudgedIndex(levels.nudged) * g.nudgedStride;
  let value: number;
  let held: number;
  if (g.values && g.helds) {
    value = g.values[key] ?? NaN;
    if (Number.isNaN(value)) {
      [value, held] = evaluateGroup(g, o);
      g.values[key] = value;
      g.helds[key] = held;
    } else {
      held = g.helds[key] ?? 0;
    }
  } else {
    if (key !== g.lastKey) {
      g.lastKey = key;
      [g.lastValue, g.lastHeld] = evaluateGroup(g, o);
    }
    value = g.lastValue;
    held = g.lastHeld;
  }
  if (value === -Infinity) return false;
  acc.score += value;
  acc.held += held;
  return true;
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

  // 2. Pair tables: compat[a][b][i * sizes[b] + j] is 1 when every pairwise gate passes.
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
  const ok = (a: number, b: number, i: number, j: number): boolean =>
    compat[a]?.[b]?.[i * (sizes[b] ?? 0) + j] === 1;

  // 3. "All of these garments" rules (vetoes, the high-low canon) as bitmasks: a bit per ref,
  // a mask per candidate of the refs it matches; a list holds when its bits are all present.
  let bits = 0;
  const refLists = (lists: readonly (readonly string[])[]) =>
    lists.map((list) => list.map((ref) => ({ ref, bit: 1 << bits++ })));
  const vetoLists = GATES.filter((g) => g.allOf).flatMap((g) => refLists(g.allOf ?? []));
  const canon = SCORE_TERMS.find((t) => t.counts)?.counts;
  const canonLists = (canon?.parts ?? [])
    .filter((p) => p.allOf)
    .map((p) => refLists(p.allOf ?? []));
  if (bits > 31) throw new Error('Too many garment refs for one bitmask.');
  const allRefs = [...vetoLists.flat(), ...canonLists.flat(2)];
  const refMask = cands.map((list, s) =>
    Int32Array.from(list, (c) =>
      c.piece && inScope('garments', s, c)
        ? allRefs.reduce((m, r) => (c.piece && matches(r.ref, [c.piece]) ? m | r.bit : m), 0)
        : 0,
    ),
  );
  const maskOf = (list: readonly { bit: number }[]): number => list.reduce((m, r) => m | r.bit, 0);
  const vetoMasks = vetoLists.map(maskOf);
  const canonMasks = canonLists.map((lists) => lists.map(maskOf));
  const vetoed = (m: number): boolean => vetoMasks.some((v) => (m & v) === v);
  const canonByMask = (m: number): number =>
    canonMasks.filter((lists) => lists.some((v) => (m & v) === v)).length;

  // Every other rule, grouped by what it reads.
  const members: Member[] = [
    ...GATES.filter((g) => !g.perPair && !g.perPiece && !g.allOf).map((g): Member => ({
      reads: g.reads,
      kind: 'gate',
      value: (o) => Number(!g.evaluate(o, ctx).pass),
    })),
    ...SCORE_TERMS.filter((t) => !t.perPiece && !t.counts).map((t): Member => ({
      reads: t.reads,
      kind: 'score',
      value: (o) => (t.scoreOf ? t.scoreOf(o, ctx) : t.evaluate(o, ctx).score),
    })),
    ...(canon?.parts ?? [])
      .filter((p) => !p.allOf)
      .map((p): Member => ({
        reads: p.reads,
        kind: 'canon',
        value: (o) => Number(p.holds(o, ctx)),
      })),
  ];
  // Groups that read neither the shoes nor a level are the same for every shoe: they are taken
  // once per layer, top and bottom, and their gates can drop that partial outfit early.
  const groups = makeGroups(members, sizes);
  const outer = (g: Group): boolean => !g.slots.includes(F) && !g.level && !g.nudged;
  const outerGroups = groups.filter(outer);
  const innerGroups = groups.filter((g) => !outer(g));

  // 4. Formality levels, memoised by each counted piece's range and colour bias.
  const classIds = new Map<string, number>();
  const levelClass = cands.map((list) =>
    Int32Array.from(list, (c) => {
      if (!c.piece || c.suitBottom) return 0;
      const { min, max } = pieceRange(c.piece);
      const sig = [min, max, c.piece.color.formalityBias].join(',');
      if (!classIds.has(sig)) classIds.set(sig, classIds.size + 1);
      return classIds.get(sig) ?? 0;
    }),
  );
  const levelMemo = new Map<number, OutfitLevels>();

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

  let n = 0;
  let packed = new Uint32Array(1024);
  let scores = new Float64Array(1024);
  let tonal = new Uint8Array(1024);
  const idx = new Int32Array(4);
  const classKey = (): number =>
    (((levelClass[L]?.[idx[L] ?? 0] ?? 0) * 512 + (levelClass[T]?.[idx[T] ?? 0] ?? 0)) * 512 +
      (levelClass[B]?.[idx[B] ?? 0] ?? 0)) *
      512 +
    (levelClass[F]?.[idx[F] ?? 0] ?? 0);

  const tops = cands[T] ?? [];
  const shoes = cands[F] ?? [];
  const acc: Acc = { score: 0, held: 0 };

  for (let li = 0; li < layers.length; li++) {
    idx[L] = li;
    scratch.layer = layers[li]?.piece ?? null;
    const suitBottom = suitBottomOf[li] ?? -1;
    const bottomChoices = suitBottom >= 0 ? [suitBottom] : plainBottoms;
    for (let ti = 0; ti < tops.length; ti++) {
      if (!ok(L, T, li, ti)) continue;
      idx[T] = ti;
      scratch.top = tops[ti]?.piece ?? scratch.top;
      for (const bi of bottomChoices) {
        if (!ok(L, B, li, bi) || !ok(T, B, ti, bi)) continue;
        idx[B] = bi;
        scratch.bottom = bottoms[bi]?.piece ?? scratch.bottom;
        // The shoe-independent part, taken at the first shoe that fits (there may be none).
        const clothingMask =
          (refMask[L]?.[li] ?? 0) | (refMask[T]?.[ti] ?? 0) | (refMask[B]?.[bi] ?? 0);
        if (vetoed(clothingMask)) continue;
        let clothingDone = false;
        const clothing: Acc = { score: 0, held: 0 };
        let clothingTonal = 0;

        for (let fi = 0; fi < shoes.length; fi++) {
          if (!ok(L, F, li, fi) || !ok(T, F, ti, fi) || !ok(B, F, bi, fi)) continue;
          const mask = clothingMask | (refMask[F]?.[fi] ?? 0);
          if (vetoed(mask)) continue;
          idx[F] = fi;
          scratch.footwear = shoes[fi]?.piece ?? scratch.footwear;

          const key = classKey();
          let levels = levelMemo.get(key);
          if (!levels) {
            delete scratch.levels;
            const { base, nudged } = outfitLevel(scratch, ctx.occasion);
            levels = { occasion: ctx.occasion, base, nudged };
            levelMemo.set(key, levels);
          }
          scratch.levels = levels;

          if (!clothingDone) {
            clothingDone = true;
            clothing.score = (unary[L]?.[li] ?? 0) + (unary[T]?.[ti] ?? 0) + (unary[B]?.[bi] ?? 0);
            if (!outerGroups.every((g) => addGroup(g, idx, levels, scratch, clothing))) break;
            clothingTonal = Number(isTonal(scratch));
          }

          acc.score = clothing.score + (unary[F]?.[fi] ?? 0);
          acc.held = clothing.held + canonByMask(mask);
          if (!innerGroups.every((g) => addGroup(g, idx, levels, scratch, acc))) continue;
          const score = canon && acc.held ? acc.score + canon.score(acc.held) : acc.score;

          if (n === packed.length) {
            packed = grow(packed);
            scores = grow(scores);
            tonal = grow(tonal);
          }
          packed[n] = (li | (ti << 8) | (bi << 16) | (fi << 24)) >>> 0;
          scores[n] = score;
          tonal[n] = clothingTonal;
          n++;
        }
      }
    }
  }

  // Sort: score, then the tie-break of rank.ts (non-tonal, darker shoe, fewer rare colours,
  // library order), packed into two exact integer keys per outfit so comparisons stay cheap.
  const part = (p: number, s: number): number => (p >>> (8 * s)) & 255;
  const lightnesses = [...new Set(shoeL)].sort((a, b) => a - b);
  const shoeRank = Int32Array.from(shoeL, (l) => lightnesses.indexOf(l));
  const G = GARMENTS.length + 1;
  const C = COLORS.length + 1;
  const tieHi = new Float64Array(n);
  const tieLo = new Float64Array(n);
  for (let i = 0; i < n; i++) {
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
    tieHi[i] = (((tonal[i] ?? 0) * lightnesses.length + shoe) * 5 + rare) * G ** 4 + garments;
    tieLo[i] = colors;
  }
  const order = Uint32Array.from({ length: n }, (_, i) => i);
  order.sort((a, b) => {
    const d = (scores[b] ?? 0) - (scores[a] ?? 0);
    if (Math.abs(d) > SCORE_EPSILON) return d;
    return (tieHi[a] ?? 0) - (tieHi[b] ?? 0) || (tieLo[a] ?? 0) - (tieLo[b] ?? 0);
  });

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

  return {
    size: n,
    score: (rank) => scores[order[rank] ?? 0] ?? 0,
    at(rank) {
      const i = order[rank];
      if (i === undefined || rank < 0) throw new RangeError(`No outfit at rank ${String(rank)}.`);
      return { ...scoreOutfit(resolve(idsOf(packed[i] ?? 0)), ctx), rank };
    },
  };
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
    at: () => {
      throw new RangeError('The list is empty.');
    },
  };
}

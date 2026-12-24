/**
 * The outfit card (CLAUDE.md §8.5) as a draw list: rectangles, text runs and where the photo
 * figure goes, at a fixed 1080 × 1512. Pure, so it is tested without a canvas; `draw.ts` paints
 * it. Text is measured by a function the caller passes (the canvas's measureText in the app), and
 * any run that doesn't fit its box is set smaller until it does.
 *
 * The look is the approved card (canvas board OC11): the name large on the left with the brand
 * above it and the event and level below, the figure standing centred in the left column, and one
 * colour block per piece down the right, sized by the area the piece covers. Two things changed
 * since (D78, D86): the ground is the app's backdrop colour, and the site's address stands where the
 * link was.
 */
import { contrastRatio } from '../color/contrast';
import { hexToSrgb, srgbToOklch, type Oklch } from '../color/convert';
import { SLOTS, coveredSlots } from '../data/garments';
import { EVENT_BY_ID, OCCASIONS } from '../data/occasions';
import type { Piece, ResolvedOutfit } from '../engine/resolve';
import { capital, type SlotRead } from '../engine/rules';
import { lowerName, STAMP_WORDS, type StampId } from '../data/wording';

export const CARD = { width: 1080, height: 1512 } as const;

export interface TextStyle {
  font: 'display' | 'body';
  size: number;
  weight: number;
  /** Letter spacing in em. */
  tracking: number;
}

/** The width of a run of text in a style, in pixels. */
export type Measure = (text: string, style: TextStyle) => number;

/** A turn about a centre point, in degrees (the stamp is set at a slight angle). */
export interface Turn {
  deg: number;
  cx: number;
  cy: number;
}

export type Draw =
  | {
      kind: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      fill: Oklch;
      radius?: number;
      shadow?: boolean;
      rotate?: Turn;
    }
  | {
      kind: 'text';
      /** Left edge, and the baseline. */
      x: number;
      y: number;
      text: string;
      style: TextStyle;
      fill: Oklch;
      /** The run is sized to fit this width. */
      maxWidth: number;
      rotate?: Turn;
    }
  /** Where the composed photo figure is drawn, at its 332:880 shape. */
  | { kind: 'figure'; x: number; y: number; w: number; h: number };

export interface CardInput {
  outfit: ResolvedOutfit;
  /** The strategy's name ("Balanced Neutrals") and what the outfit does ("Easy contrast"). */
  name: string;
  effect: string;
  /** An event id (src/data/occasions.ts); 'none' leaves the event out. */
  event: string;
  /** The outfit's formality level (explain's tags). */
  level: number;
  stamp: StampId | null;
  /** What the figure stands on: the outfit's backdrop in light mode (D67), whatever the mode. */
  ground: Oklch;
}

export interface CardLayout {
  width: number;
  height: number;
  draws: Draw[];
  /** The card in words, for the accessible text beside the image (§9). */
  alt: string;
}

const oklchOf = (hex: string): Oklch => srgbToOklch(hexToSrgb(hex));
const INK = oklchOf('#17181a');
const MUTED = oklchOf('#3d3f38');
const PAPER = oklchOf('#f7f6f1');
const BLACK: Oklch = [0, 0, 0];
const WHITE: Oklch = [1, 0, 0];
const STAMP_FILL = oklchOf('#f2e7cc');
const STAMP_INK = oklchOf('#5e430f');

/** The left column, the right column of colour blocks, and the figure. */
const LEFT = { x: 56, right: 24, width: CARD.width - 320 } as const;
const BLOCKS = { x: CARD.width - 320, w: 320, padX: 30, padBottom: 26 } as const;
const FIGURE = { h: 1070, bottom: 44, ratio: 332 / 880 } as const;
const HEAD_TOP = 46;
/** The site's address, beside the brand, so a card that travels says where it came from (D86). */
const ADDRESS = 'suittheday.com';

const STYLE = {
  brand: { font: 'display', size: 30, weight: 800, tracking: -0.02 },
  address: { font: 'body', size: 22, weight: 400, tracking: 0 },
  title: { font: 'display', size: 108, weight: 800, tracking: -0.045 },
  event: { font: 'body', size: 27, weight: 700, tracking: 0 },
  sub: { font: 'body', size: 22, weight: 400, tracking: 0 },
  stamp: { font: 'display', size: 42, weight: 800, tracking: -0.02 },
  colour: { font: 'body', size: 36, weight: 700, tracking: -0.01 },
  garment: { font: 'body', size: 21, weight: 600, tracking: 0 },
} as const satisfies Record<string, TextStyle>;

/** The smallest each run may be set before it stops shrinking. */
const MIN_SIZE = { title: 56, event: 18, sub: 16, colour: 22, garment: 15 } as const;

/** The style at the largest size, down to `min`, at which every run fits `width`. */
function fitted(
  m: Measure,
  runs: readonly string[],
  style: TextStyle,
  width: number,
  min: number,
): TextStyle {
  let size = style.size;
  const fits = (s: number) => runs.every((r) => m(r, { ...style, size: s }) <= width);
  while (size > min && !fits(size)) size -= 1;
  return { ...style, size };
}

/** The name on one or two lines: the split whose longer line is shortest. */
function titleLines(m: Measure, name: string): string[] {
  const words = name.split(' ');
  if (words.length < 2) return [name];
  let best: string[] = [name];
  let bestWidth = Infinity;
  for (let k = 1; k < words.length; k++) {
    const lines = [words.slice(0, k).join(' '), words.slice(k).join(' ')];
    const width = Math.max(...lines.map((l) => m(l, STYLE.title)));
    if (width < bestWidth) {
      best = lines;
      bestWidth = width;
    }
  }
  return best;
}

/** Ink or paper on a block, whichever reads better; pure black or white if neither reaches 4.5:1. */
function textOn(fill: Oklch): Oklch {
  const best = contrastRatio(INK, fill) >= contrastRatio(PAPER, fill) ? INK : PAPER;
  if (contrastRatio(best, fill) >= 4.5) return best;
  return contrastRatio(BLACK, fill) >= contrastRatio(WHITE, fill) ? BLACK : WHITE;
}

interface Block {
  slot: SlotRead;
  piece: Piece;
  weight: number;
  fill: Oklch;
  colour: string;
  garment: string;
  words: string;
}

/** One block per piece, outside in; a suit is one block covering its jacket and trousers. */
function blocksOf({ outfit }: CardInput): Block[] {
  const suit = !!outfit.layer && coveredSlots(outfit.layer.garment).includes('bottom');
  const area = (slot: SlotRead) => SLOTS.find((s) => s.id === slot)?.areaWeight ?? 0;
  const out: Block[] = [];
  for (const slot of ['layer', 'top', 'bottom', 'footwear'] as const) {
    const piece = outfit[slot];
    if (!piece || (suit && slot === 'bottom')) continue;
    const colour = piece.color.name;
    const plural = slot === 'footwear';
    out.push({
      slot,
      piece,
      weight: area(slot) + (suit && slot === 'layer' ? area('bottom') : 0),
      fill: piece.color.oklch,
      colour,
      garment: plural ? capital(piece.garment.plural) : piece.garment.name,
      words: `${colour.toLowerCase()} ${plural ? piece.garment.plural : lowerName(piece.garment)}`,
    });
  }
  return out;
}

const levelName = (level: number): string =>
  Object.values(OCCASIONS).find((o) => o.target === Math.round(level))?.name ?? '';

export function layoutCard(input: CardInput, m: Measure): CardLayout {
  const draws: Draw[] = [];
  draws.push({ kind: 'rect', x: 0, y: 0, w: CARD.width, h: CARD.height, fill: input.ground });

  // The left column: the brand, the name, the event and level.
  const textWidth = LEFT.width - LEFT.x - LEFT.right;
  const brandBase = HEAD_TOP + STYLE.brand.size * 0.9;
  draws.push({
    kind: 'text',
    x: LEFT.x,
    y: brandBase,
    text: 'SuitTheDay',
    style: STYLE.brand,
    fill: INK,
    maxWidth: textWidth,
  });
  const addressX = LEFT.x + m('SuitTheDay', STYLE.brand) + 14;
  draws.push({
    kind: 'text',
    x: addressX,
    y: brandBase,
    text: ADDRESS,
    style: STYLE.address,
    fill: MUTED,
    maxWidth: LEFT.width - LEFT.right - addressX,
  });

  const lines = titleLines(m, input.name);
  const title = fitted(m, lines, STYLE.title, textWidth, MIN_SIZE.title);
  const lineHeight = 0.84 * title.size;
  const titleTop = HEAD_TOP + STYLE.brand.size * 1.2 + 10 + 16;
  lines.forEach((text, i) => {
    const y = titleTop + (i + 1) * lineHeight - 0.1 * title.size;
    draws.push({ kind: 'text', x: LEFT.x, y, text, style: title, fill: INK, maxWidth: textWidth });
  });

  let y = titleTop + lines.length * lineHeight + 16;
  const phrase = EVENT_BY_ID.get(input.event)?.phrase ?? null;
  if (phrase) {
    const text = capital(phrase);
    const style = fitted(m, [text], STYLE.event, textWidth, MIN_SIZE.event);
    draws.push({
      kind: 'text',
      x: LEFT.x,
      y: y + style.size,
      text,
      style,
      fill: INK,
      maxWidth: textWidth,
    });
    y += style.size * 1.3 + 4;
  }
  const sub = [input.effect, levelName(input.level)].filter(Boolean).join(' · ');
  const subStyle = fitted(m, [sub], STYLE.sub, textWidth, MIN_SIZE.sub);
  draws.push({
    kind: 'text',
    x: LEFT.x,
    y: y + subStyle.size,
    text: sub,
    style: subStyle,
    fill: MUTED,
    maxWidth: textWidth,
  });

  // The figure, centred in the left column, standing 44 px off the bottom.
  const figW = FIGURE.h * FIGURE.ratio;
  const figY = CARD.height - FIGURE.bottom - FIGURE.h;
  draws.push({ kind: 'figure', x: (LEFT.width - figW) / 2, y: figY, w: figW, h: FIGURE.h });

  // The colour blocks, by area, each named at its foot.
  const blocks = blocksOf(input);
  const total = blocks.reduce((s, b) => s + b.weight, 0);
  const maxWidth = BLOCKS.w - 2 * BLOCKS.padX;
  let top = 0;
  for (const b of blocks) {
    const h = (b.weight / total) * CARD.height;
    const ink = textOn(b.fill);
    draws.push({ kind: 'rect', x: BLOCKS.x, y: top, w: BLOCKS.w, h, fill: b.fill });
    const garment = fitted(m, [b.garment], STYLE.garment, maxWidth, MIN_SIZE.garment);
    const colour = fitted(m, [b.colour], STYLE.colour, maxWidth, MIN_SIZE.colour);
    const garmentBase = top + h - BLOCKS.padBottom - 0.25 * garment.size;
    const colourBase = garmentBase - 1.2 * garment.size - 4;
    const x = BLOCKS.x + BLOCKS.padX;
    draws.push({
      kind: 'text',
      x,
      y: colourBase,
      text: b.colour,
      style: colour,
      fill: ink,
      maxWidth,
    });
    draws.push({
      kind: 'text',
      x,
      y: garmentBase,
      text: b.garment,
      style: garment,
      fill: ink,
      maxWidth,
    });
    top += h;
  }

  // The stamp, a little turned, beside the figure's shoulder and clear of the blocks.
  if (input.stamp) {
    const word = STAMP_WORDS[input.stamp];
    const textWidth = m(word, STYLE.stamp);
    const w = textWidth + 52;
    const h = STYLE.stamp.size * 1.2 + 28;
    const x = BLOCKS.x - 16 - w;
    const sy = figY + 95;
    const rotate: Turn = { deg: -4, cx: x + w / 2, cy: sy + h / 2 };
    draws.push({
      kind: 'rect',
      x,
      y: sy,
      w,
      h,
      fill: STAMP_FILL,
      radius: 18,
      shadow: true,
      rotate,
    });
    draws.push({
      kind: 'text',
      x: x + 26,
      y: sy + h / 2 + 0.35 * STYLE.stamp.size,
      text: word,
      style: STYLE.stamp,
      fill: STAMP_INK,
      maxWidth: textWidth,
      rotate,
    });
  }

  const alt = `${input.name}${phrase ? `, ${phrase}` : ''}: ${blocks.map((b) => b.words).join(', ')}.`;
  return { width: CARD.width, height: CARD.height, draws, alt };
}

/**
 * Paints the outfit card's draw list (layout.ts) on a canvas. Every colour is brought into sRGB
 * first, since a PNG that leaves the app is seen on any screen.
 */
import { oklchToHex } from '../color/css';
import type { CardLayout, Draw, Measure, TextStyle } from './layout';

/** The part of a 2D canvas context the card needs. */
export type CardContext = Pick<
  CanvasRenderingContext2D,
  | 'fillStyle'
  | 'font'
  | 'shadowColor'
  | 'shadowBlur'
  | 'shadowOffsetY'
  | 'imageSmoothingQuality'
  | 'measureText'
  | 'save'
  | 'restore'
  | 'translate'
  | 'rotate'
  | 'beginPath'
  | 'roundRect'
  | 'fill'
  | 'fillRect'
  | 'fillText'
  | 'drawImage'
>;

const FACES: Record<TextStyle['font'], string> = {
  display: "'Bricolage Grotesque Variable'",
  body: "'DM Sans Variable'",
};

export const fontOf = ({ font, size, weight }: TextStyle): string =>
  `${String(weight)} ${String(size)}px ${FACES[font]}`;

/**
 * Where each letter starts, then where the run ends. A canvas's own letterSpacing isn't in every
 * browser, so the letters are placed one by one: each after the width of everything before it,
 * which keeps the font's kerning.
 */
function letters(ctx: CardContext, text: string, style: TextStyle): number[] {
  ctx.font = fontOf(style);
  const width = (s: string) => ctx.measureText(s).width;
  const space = style.tracking * style.size;
  const starts = Array.from(text).map(
    (letter, i, all) => width(all.slice(0, i + 1).join('')) - width(letter) + i * space,
  );
  return [...starts, width(text) + Math.max(0, starts.length - 1) * space];
}

export const measureWith =
  (ctx: CardContext): Measure =>
  (text, style) =>
    letters(ctx, text, style).at(-1) ?? 0;

/** The figure is the composed picture of the same outfit. */
export function drawCard(ctx: CardContext, card: CardLayout, figure: CanvasImageSource): void {
  ctx.imageSmoothingQuality = 'high';
  for (const draw of card.draws) {
    if (draw.kind === 'figure') ctx.drawImage(figure, draw.x, draw.y, draw.w, draw.h);
    else turned(ctx, draw);
  }
}

function turned(ctx: CardContext, draw: Exclude<Draw, { kind: 'figure' }>): void {
  const { rotate } = draw;
  if (rotate) {
    ctx.save();
    ctx.translate(rotate.cx, rotate.cy);
    ctx.rotate((rotate.deg * Math.PI) / 180);
    ctx.translate(-rotate.cx, -rotate.cy);
  }
  ctx.fillStyle = oklchToHex(draw.fill);
  if (draw.kind === 'text') drawText(ctx, draw);
  else drawRect(ctx, draw);
  if (rotate) ctx.restore();
}

function drawText(ctx: CardContext, { x, y, text, style }: Extract<Draw, { kind: 'text' }>): void {
  const at = letters(ctx, text, style);
  Array.from(text).forEach((letter, i) => {
    ctx.fillText(letter, x + (at[i] ?? 0), y);
  });
}

function drawRect(ctx: CardContext, draw: Extract<Draw, { kind: 'rect' }>): void {
  const { x, y, w, h, radius, shadow } = draw;
  if (!radius && !shadow) {
    ctx.fillRect(x, y, w, h);
    return;
  }
  ctx.save();
  if (shadow) {
    ctx.shadowColor = 'rgb(0 0 0 / 12%)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
  }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius ?? 0);
  ctx.fill();
  ctx.restore();
}

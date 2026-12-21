import { drawCard, fontOf, measureWith } from '../../card/draw.ts';
import { CARD, layoutCard, type CardInput } from '../../card/layout.ts';
import { figureClient } from '../figures.ts';
import { figureAsk } from '../OutfitView/figure.ts';

/** Every weight on the card. The page may not have used one yet, and a canvas doesn't wait. */
const FONTS = [
  fontOf({ font: 'display', size: 100, weight: 800, tracking: 0 }),
  ...[400, 600, 700].map((weight) => fontOf({ font: 'body', size: 30, weight, tracking: 0 })),
];

/**
 * Paints the outfit card on a canvas (CLAUDE.md §8.5), once its fonts and figure are here. Gives the
 * card in words, or null when `wanted` says it's no longer needed.
 */
export async function paintCard(
  canvas: HTMLCanvasElement,
  input: CardInput,
  wanted: () => boolean = () => true,
): Promise<string | null> {
  const [figure] = await Promise.all([
    figureClient().draw(figureAsk(input.outfit, {})),
    ...FONTS.map((font) => document.fonts.load(font)),
  ]);
  if (!wanted()) return null;
  canvas.width = CARD.width;
  canvas.height = CARD.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas to draw the card on.');
  const card = layoutCard(input, measureWith(ctx));
  drawCard(ctx, card, figure);
  return card.alt;
}

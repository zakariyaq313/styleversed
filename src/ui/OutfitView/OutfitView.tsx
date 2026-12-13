import type { CSSProperties } from 'react';
import { parseOklch } from '../../color/css.ts';
import type { ResolvedOutfit } from '../../engine/resolve.ts';
import { useToken } from '../useToken.ts';
import { FIGURE_HEIGHT, FIGURE_WIDTH, figureLabel, figureRects, type OwnColors } from './figure.ts';
import styles from './OutfitView.module.css';

export interface OutfitViewProps {
  outfit: ResolvedOutfit;
  /** Your own colours, shown exactly (D32). */
  own?: OwnColors;
  /** The figure's height in pixels; the width follows at 240:400. */
  height: number;
  /** Inside a control already named by its pieces: hidden from assistive technology. */
  decorative?: boolean;
}

/** The outline sits 1.5 px outside its block. */
const GUARD = 1.5;

/**
 * The outfit as a colour-block figure (CLAUDE.md §8.3): flat colour in a fixed-ratio box, the layer
 * told apart by its shape, a suit in one colour. Every outfit on screen renders through this one
 * component, so garment photos can replace it in one place.
 */
export function OutfitView({ outfit, own = {}, height, decorative = false }: OutfitViewProps) {
  const panel = parseOklch(useToken('panel'));
  const k = height / FIGURE_HEIGHT;
  const box = (x: number, y: number, w: number, h: number, pad = 0): CSSProperties => ({
    left: x * k - pad,
    top: y * k - pad,
    width: w * k + 2 * pad,
    height: h * k + 2 * pad,
  });
  const rects = figureRects(outfit, own, panel);
  return (
    <div
      className={styles.figure}
      style={{ width: Math.round(FIGURE_WIDTH * k), height }}
      {...(decorative
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': figureLabel(outfit, own) })}
    >
      {rects.map((r, i) => {
        const shape: CSSProperties = { borderRadius: r.radius, clipPath: r.clip };
        return [
          r.guard ? (
            <span
              key={`g${String(i)}`}
              className={styles.shape}
              style={{ ...shape, ...box(r.x, r.y, r.w, r.h, GUARD), background: r.guard }}
            />
          ) : null,
          <span
            key={String(i)}
            className={styles.shape}
            style={{ ...shape, ...box(r.x, r.y, r.w, r.h), background: r.fill }}
          />,
        ];
      })}
    </div>
  );
}

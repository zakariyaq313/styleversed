import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { parseOklch } from '../../color/css.ts';
import type { ResolvedOutfit } from '../../engine/resolve.ts';
import { FIGURE_H, FIGURE_W } from '../../figure/assets.ts';
import { figureKey, type FigureAsk } from '../../figure/service.ts';
import { figureClient } from '../figures.ts';
import { useToken } from '../useToken.ts';
import { crossfade } from './crossfade.ts';
import {
  FIGURE_HEIGHT,
  FIGURE_WIDTH,
  figureAsk,
  figureLabel,
  figureRects,
  type OwnColors,
} from './figure.ts';
import styles from './OutfitView.module.css';

export interface OutfitViewProps {
  outfit: ResolvedOutfit;
  /** Your own colours, shown exactly (D32). */
  own?: OwnColors;
  /** The figure's height in pixels; the width follows the photos' 332:880. */
  height: number;
  /** Inside a control already named by its pieces: hidden from assistive technology. */
  decorative?: boolean;
  /** The accessible name, when it isn't simply the outfit's pieces. */
  label?: string | undefined;
  /**
   * What's behind it, for the stand-in blocks' outlines: the inverted `panel` of the first app, or the
   * redesign's `stage` (D54). The photo figure itself is transparent around the outfit.
   */
  ground?: 'panel' | 'stage';
}

/**
 * The outfit as the photo figure (CLAUDE.md §8.3): garment photos recoloured to each piece's exact
 * colour, composed in the figure worker and painted here, fading from the outfit before. The page's colour
 * shows around it, so a change of theme redraws nothing. Every outfit on screen renders through this
 * one component. Until the picture arrives the panel stays empty, at its final size, so nothing moves;
 * if the photos can't load, the colour-block figure stands in.
 */
export function OutfitView({
  outfit,
  own = {},
  height,
  decorative = false,
  label,
  ground = 'panel',
}: OutfitViewProps) {
  const width = Math.round((height * FIGURE_W) / FIGURE_H);
  const canvas = useRef<HTMLCanvasElement>(null);
  const key = figureKey(figureAsk(outfit, own));
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    let stop: (() => void) | undefined;
    // The last picture stays up until the next one paints; data-drawn says which is showing.
    canvas.current?.removeAttribute('data-drawn');
    const ask = JSON.parse(key) as FigureAsk;
    figureClient()
      .draw(ask)
      .then((bitmap) => {
        const el = canvas.current;
        if (!live || !el) return;
        const scale = window.devicePixelRatio || 1;
        const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
        stop = crossfade(el, bitmap, w, h, () => {
          el.setAttribute('data-drawn', '');
        });
      })
      .catch(() => {
        if (live) setFailed(key);
      });
    return () => {
      live = false;
      stop?.();
    };
  }, [key, width, height]);

  const name = decorative
    ? { 'aria-hidden': true as const }
    : { role: 'img', 'aria-label': label ?? figureLabel(outfit, own) };
  if (failed === key) {
    return <BlockFigure outfit={outfit} own={own} height={height} ground={ground} name={name} />;
  }
  return <canvas ref={canvas} className={styles.figure} style={{ width, height }} {...name} />;
}

/** The colour-block figure from the first design: flat shapes on a 240 × 400 grid. */
function BlockFigure({
  outfit,
  own,
  height,
  ground,
  name,
}: {
  outfit: ResolvedOutfit;
  own: OwnColors;
  height: number;
  ground: 'panel' | 'stage';
  name: Record<string, unknown>;
}) {
  const panel = parseOklch(useToken(ground));
  // The blocks keep their 240:400 shape inside the photo figure's narrower box, centred.
  const width = Math.round((height * FIGURE_W) / FIGURE_H);
  const k = Math.min(height / FIGURE_HEIGHT, width / FIGURE_WIDTH);
  const box = (x: number, y: number, w: number, h: number, pad = 0): CSSProperties => ({
    left: x * k - pad,
    top: y * k - pad,
    width: w * k + 2 * pad,
    height: h * k + 2 * pad,
  });
  const rects = figureRects(outfit, own, panel);
  return (
    <div className={styles.figure} style={{ width, height }} {...name}>
      <div className={styles.blocks} style={{ width: FIGURE_WIDTH * k, height: FIGURE_HEIGHT * k }}>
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
    </div>
  );
}

/** The outline sits 1.5 px outside its block. */
const GUARD = 1.5;

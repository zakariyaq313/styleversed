import { useEffect, useRef, useState } from 'react';
import type { ResolvedOutfit } from '../../engine/resolve.ts';
import { FIGURE_H, FIGURE_W } from '../../figure/assets.ts';
import { figureKey, type FigureAsk } from '../../figure/service.ts';
import { figureClient } from '../figures.ts';
import { useLinger } from '../motion.ts';
import { crossfade } from './crossfade.ts';
import { figureAsk, figureLabel, type OwnColors } from './figure.ts';
import styles from './OutfitView.module.css';
import { Skeleton } from './Skeleton.tsx';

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
}

/** When to ask again for photos that didn't load, in milliseconds after each failure. */
const RETRIES = [1500, 4000, 10_000];

/**
 * The outfit as the photo figure (CLAUDE.md §8.3): garment photos recoloured to each piece's exact
 * colour, composed in the figure worker and painted here, fading from the outfit before. The page's
 * colour shows around it, so a change of theme redraws nothing. Every outfit on screen renders
 * through this one component. Until there is a picture, a silver skeleton stands in its place at the
 * same size. Photos that don't load are asked for again a few times; after that the skeleton stays,
 * without the passing light.
 */
export function OutfitView({
  outfit,
  own = {},
  height,
  decorative = false,
  label,
}: OutfitViewProps) {
  const width = Math.round((height * FIGURE_W) / FIGURE_H);
  const canvas = useRef<HTMLCanvasElement>(null);
  const key = figureKey(figureAsk(outfit, own));
  /** Nothing to show yet; `stopped` once we've given up asking. */
  const [missing, setMissing] = useState<'loading' | 'stopped' | null>('loading');
  const skeleton = useLinger(missing);

  useEffect(() => {
    let live = true;
    let stop: (() => void) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The last picture stays up until the next one paints; data-drawn says which is showing.
    canvas.current?.removeAttribute('data-drawn');
    const ask = JSON.parse(key) as FigureAsk;
    const draw = (failures: number) => {
      figureClient()
        .draw(ask)
        .then((bitmap) => {
          const el = canvas.current;
          if (!live || !el) return;
          setMissing(null);
          const scale = window.devicePixelRatio || 1;
          const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
          stop = crossfade(el, bitmap, w, h, () => {
            el.setAttribute('data-drawn', '');
          });
        })
        .catch(() => {
          if (!live) return;
          // The outfit before mustn't stand under this one's name.
          wipe(canvas.current);
          const wait = RETRIES[failures];
          setMissing(wait === undefined ? 'stopped' : 'loading');
          if (wait === undefined) return;
          timer = setTimeout(() => {
            draw(failures + 1);
          }, wait);
        });
    };
    draw(0);
    return () => {
      live = false;
      clearTimeout(timer);
      stop?.();
    };
  }, [key, width, height]);

  const name = decorative
    ? { 'aria-hidden': true as const }
    : { role: 'img', 'aria-label': label ?? figureLabel(outfit, own) };
  return (
    <span className={styles.figure} style={{ width, height }}>
      {skeleton.shown ? (
        <Skeleton height={height} leaving={skeleton.leaving} still={skeleton.shown === 'stopped'} />
      ) : null}
      <canvas ref={canvas} style={{ width, height }} {...name} />
    </span>
  );
}

function wipe(canvas: HTMLCanvasElement | null) {
  canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
}

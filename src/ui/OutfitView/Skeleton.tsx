import { useId, useState } from 'react';
import { FIGURE_H, FIGURE_W } from '../../figure/assets.ts';
import { OUTLINE } from './outline.ts';
import styles from './Skeleton.module.css';

export interface SkeletonProps {
  /** In pixels, as the figure's. */
  height: number;
  /** The figure is fading in over it. */
  leaving?: boolean;
  /** Nothing more is on its way, so the light stops. */
  still?: boolean;
  /** The wait has been long enough already, so it shows at once. */
  waited?: boolean;
}

/**
 * An outfit in silver, with light passing over it, where a figure is still to come. Decorative: what
 * it stands in for says what's happening.
 */
export function Skeleton({
  height,
  leaving = false,
  still = false,
  waited = false,
}: SkeletonProps) {
  const id = useId();
  const [{ since, appears, light }] = useState(() => timing(waited));
  return (
    <svg
      viewBox={`0 0 ${String(FIGURE_W)} ${String(FIGURE_H)}`}
      width={Math.round((height * FIGURE_W) / FIGURE_H)}
      height={height}
      className={styles.skeleton}
      style={{ animationDelay: ms(appears) }}
      data-skeleton={since}
      data-leaving={leaving || undefined}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${id}-shape`}>
          {Object.values(OUTLINE).map((d) => (
            <path key={d} d={d} />
          ))}
        </clipPath>
        <linearGradient id={`${id}-light`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.65" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className={styles.shape}>
        {Object.values(OUTLINE).map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {still ? null : (
        <g clipPath={`url(#${id}-shape)`}>
          <rect
            className={styles.light}
            style={{ animationDelay: ms(light), animationDuration: ms(SWEEP_MS) }}
            width={FIGURE_W}
            height={FIGURE_H}
            fill={`url(#${id}-light)`}
          />
        </g>
      )}
    </svg>
  );
}

/** Photos that are already here take less than this to colour, and then no skeleton shows at all. */
export const WAIT_MS = 300;
/** One pass of the light. */
const SWEEP_MS = 1900;

const ms = (n: number): string => `${String(Math.round(n))}ms`;

/**
 * When a new skeleton fades in, and where its light is. One often takes over from another (ranking,
 * then drawing), so it carries on from when the first began, and the light keeps the page's time.
 */
function timing(waited: boolean) {
  const now = performance.now();
  const before = document
    .querySelector<SVGElement>('[data-skeleton]')
    ?.getAttribute('data-skeleton');
  const since = before ? Number(before) : waited ? now - WAIT_MS : now;
  return { since, appears: since + WAIT_MS - now, light: -(now % SWEEP_MS) };
}

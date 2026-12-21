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
}

/**
 * An outfit in silver, with light passing over it, where a figure is still to come. Decorative: what
 * it stands in for says what's happening.
 */
export function Skeleton({ height, leaving = false, still = false }: SkeletonProps) {
  const id = useId();
  // One skeleton often takes over from another (ranking, then drawing): it's there at once then.
  const [follows] = useState(() => document.querySelector('[data-skeleton]') !== null);
  // Every skeleton keeps the same time, so the light carries on across from one to the next.
  const [delay] = useState(() => `${String(-Math.round(performance.now() % SWEEP_MS))}ms`);
  return (
    <svg
      viewBox={`0 0 ${String(FIGURE_W)} ${String(FIGURE_H)}`}
      width={Math.round((height * FIGURE_W) / FIGURE_H)}
      height={height}
      className={styles.skeleton}
      data-skeleton
      data-follows={follows || undefined}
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
            style={{ animationDelay: delay, animationDuration: `${String(SWEEP_MS)}ms` }}
            width={FIGURE_W}
            height={FIGURE_H}
            fill={`url(#${id}-light)`}
          />
        </g>
      )}
    </svg>
  );
}

/** One pass of the light. */
const SWEEP_MS = 1900;

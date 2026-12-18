import type { ReactNode } from 'react';
import { cssColor } from '../../color/css.ts';
import { COLOR_BY_ID, type ColorId } from '../../data/colors.ts';

/** A library colour as CSS, for stories. */
export function swatch(id: ColorId): string {
  const color = COLOR_BY_ID.get(id);
  if (!color) throw new Error(`No colour ${id}`);
  return cssColor([...color.oklch]);
}

/** A labelled row of states, as the canvas's FD3 sheet lays them out. */
export function States({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 32,
        alignItems: 'flex-start',
        padding: 32,
      }}
    >
      {children}
    </div>
  );
}

export function State({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
      <span
        style={{
          font: 'var(--type-caps)',
          letterSpacing: 'var(--tracking-group)',
          textTransform: 'uppercase',
          color: 'var(--ink-muted)',
        }}
      >
        {name}
      </span>
      {children}
    </div>
  );
}

/** Focuses the first element matching the selector, as a keyboard user would land on it. */
export function focusFirst(selector: string) {
  return ({ canvasElement }: { canvasElement: HTMLElement }) => {
    canvasElement.querySelector<HTMLElement>(selector)?.focus();
    return Promise.resolve();
  };
}
